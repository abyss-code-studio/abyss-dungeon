import fs from "fs";

// 日本時間（JST）で MMDD.HHMM を生成（例: 1225.1110）
const now = new Date(Date.now() + 9 * 60 * 60 * 1000);
const pad = (n) => String(n).padStart(2, "0");
const stamp = `${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}.${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}`;

// 1. js/config.js の version にビルド日時を自動付与
const configPath = "./js/config.js";
if (fs.existsSync(configPath)) {
  let cfg = fs.readFileSync(configPath, "utf8");
  cfg = cfg.replace(
    /(version\s*:\s*["'])Ver\.\s*([0-9]+\.[0-9]+\.[0-9]+)[^"']*(["'])/,
    `$1Ver. $2 (${stamp})$3`
  );
  fs.writeFileSync(configPath, cfg, "utf8");
}

// 2. sw.js のキャッシュ名も自動更新（スマホの古いキャッシュを自動破棄）
const swPath = "./sw.js";
if (fs.existsSync(swPath)) {
  let sw = fs.readFileSync(swPath, "utf8");
  sw = sw.replace(
    /(const\s+CACHE_NAME\s*=\s*["']abyss-dungeon-cache-v[0-9]+\.[0-9]+\.[0-9]+)[^"']*(["'])/,
    `$1-${stamp}$2`
  );
  fs.writeFileSync(swPath, sw, "utf8");
}

console.log(`[build] Version stamp applied: ${stamp}`);
