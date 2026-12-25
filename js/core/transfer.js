/* =========================================================
   abyss -深淵のダンジョン- クラウド引継ぎ通信クライアント
========================================================= */
(function () {
  const CFG = window.ABYSS_CONFIG || {};

  async function postJson(path, bodyObj) {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      return {
        ok: false,
        errorCode: "ERR_OFFLINE",
        message:
          "通信できませんでした。電波状況を確認してもう一度お試しください。"
      };
    }
    try {
      const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyObj)
      });
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        return {
          ok: false,
          errorCode: "ERR_LOCAL_ENV",
          message: "本番URL（Cloudflare）でのみクラウド引継ぎを利用できます。"
        };
      }
      return await res.json();
    } catch (e) {
      return {
        ok: false,
        errorCode: "ERR_OFFLINE",
        message: "通信に失敗しました。しばらくしてからもう一度お試しください。"
      };
    }
  }

  async function issueTransferCode(payload) {
    const schemaVersion = (CFG.db && CFG.db.schemaVersion) || 1;
    return postJson("/api/transfer/issue", { schemaVersion, payload });
  }

  async function restoreTransferCode(code) {
    const clean = String(code || "")
      .trim()
      .toUpperCase();
    if (!/^ABYSS-[A-Z0-9]{5}-[A-Z0-9]{5}$/.test(clean)) {
      return {
        ok: false,
        errorCode: "ERR_INVALID_CODE",
        message: "コードの形式が正しくありません。もう一度ご確認ください。"
      };
    }
    return postJson("/api/transfer/restore", { code: clean });
  }

  window.ABYSS_TRANSFER = {
    issueTransferCode,
    restoreTransferCode
  };
})();
