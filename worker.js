/* =========================================================
   abyss -深淵のダンジョン- Cloudflare Workers クラウド引継ぎAPI
========================================================= */
const TTL_90_DAYS = 7776000;
const ISSUE_LIMIT_PER_HOUR = 10;
const RESTORE_LIMIT_PER_15M = 15;
const MAX_PAYLOAD_BYTES = 512000;

function jsonRes(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });
}

async function sha256Hex(text) {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text)
  );
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function signPayload(secret, payloadStr) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payloadStr)
  );
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function generateCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const pick = (len) => {
    const arr = new Uint8Array(len);
    crypto.getRandomValues(arr);
    return Array.from(arr, (v) => chars[v % chars.length]).join("");
  };
  return `ABYSS-${pick(5)}-${pick(5)}`;
}

async function checkRateLimit(kv, key, limit, ttlSec) {
  const cur = Number((await kv.get(key)) || 0);
  if (cur >= limit) return false;
  await kv.put(key, String(cur + 1), { expirationTtl: ttlSec });
  return true;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/transfer/")) {
      return env.ASSETS.fetch(request);
    }
    if (request.method !== "POST") {
      return jsonRes(
        {
          ok: false,
          errorCode: "ERR_METHOD",
          message: "許可されていない操作です。"
        },
        405
      );
    }
    if (!env.ABYSS_TRANSFER_KV || !env.SIGNING_SECRET) {
      return jsonRes(
        {
          ok: false,
          errorCode: "ERR_INTERNAL",
          message: "サーバー設定が完了していません。"
        },
        500
      );
    }

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const ipHash = (await sha256Hex(ip)).slice(0, 16);

    try {
      if (url.pathname === "/api/transfer/issue") {
        const allowed = await checkRateLimit(
          env.ABYSS_TRANSFER_KV,
          `ratelimit:issue:${ipHash}`,
          ISSUE_LIMIT_PER_HOUR,
          3600
        );
        if (!allowed) {
          return jsonRes(
            {
              ok: false,
              errorCode: "ERR_RATE_LIMITED",
              message: "しばらく時間を置いてから、もう一度お試しください。"
            },
            429
          );
        }
        const body = await request.json();
        const payloadStr = JSON.stringify(body.payload || {});
        if (payloadStr.length > MAX_PAYLOAD_BYTES) {
          return jsonRes(
            {
              ok: false,
              errorCode: "ERR_TOO_LARGE",
              message: "データサイズが大きすぎます。"
            },
            400
          );
        }
        const code = generateCode();
        const sig = await signPayload(env.SIGNING_SECRET, payloadStr);
        const now = Date.now();
        const expiresAt = new Date(now + TTL_90_DAYS * 1000).toISOString();
        await env.ABYSS_TRANSFER_KV.put(
          `transfer:${code}`,
          JSON.stringify({
            schemaVersion: Number(body.schemaVersion) || 1,
            payloadStr,
            sig,
            createdAt: new Date(now).toISOString()
          }),
          { expirationTtl: TTL_90_DAYS }
        );
        return jsonRes({ ok: true, data: { code, expiresAt } });
      }

      if (url.pathname === "/api/transfer/restore") {
        const allowed = await checkRateLimit(
          env.ABYSS_TRANSFER_KV,
          `ratelimit:restore:${ipHash}`,
          RESTORE_LIMIT_PER_15M,
          900
        );
        if (!allowed) {
          return jsonRes(
            {
              ok: false,
              errorCode: "ERR_RATE_LIMITED",
              message: "しばらく時間を置いてから、もう一度お試しください。"
            },
            429
          );
        }
        const body = await request.json();
        const code = String(body.code || "")
          .trim()
          .toUpperCase();
        if (!/^ABYSS-[A-Z0-9]{5}-[A-Z0-9]{5}$/.test(code)) {
          return jsonRes(
            {
              ok: false,
              errorCode: "ERR_INVALID_CODE",
              message:
                "コードの形式が正しくありません。もう一度ご確認ください。"
            },
            400
          );
        }
        const raw = await env.ABYSS_TRANSFER_KV.get(`transfer:${code}`);
        if (!raw) {
          return jsonRes(
            {
              ok: false,
              errorCode: "ERR_CODE_NOT_FOUND",
              message:
                "データが見つかりませんでした。コードや有効期限（90日）をご確認ください。"
            },
            404
          );
        }
        const rec = JSON.parse(raw);
        const expectedSig = await signPayload(
          env.SIGNING_SECRET,
          rec.payloadStr
        );
        if (rec.sig !== expectedSig) {
          return jsonRes(
            {
              ok: false,
              errorCode: "ERR_TAMPER_DETECTED",
              message: "データの整合性を確認できませんでした。"
            },
            403
          );
        }
        return jsonRes({
          ok: true,
          data: {
            payload: JSON.parse(rec.payloadStr),
            schemaVersion: rec.schemaVersion
          }
        });
      }
      return jsonRes(
        {
          ok: false,
          errorCode: "ERR_NOT_FOUND",
          message: "不明なリクエストです。"
        },
        404
      );
    } catch (e) {
      return jsonRes(
        {
          ok: false,
          errorCode: "ERR_INTERNAL",
          message: "予期せぬエラーが発生しました。"
        },
        500
      );
    }
  }
};
