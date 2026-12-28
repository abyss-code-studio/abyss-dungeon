import fs from "fs";
import path from "path";
import sharp from "sharp";

const INBOX_DIR = path.resolve("assets/img_inbox");
const OUT_DIR = path.resolve("assets/img");
const SKIP_FILES = new Set(["icon-192.png", "icon-512.png"]);

if (!fs.existsSync(INBOX_DIR)) {
  fs.mkdirSync(INBOX_DIR, { recursive: true });
  console.log("assets/img_inbox フォルダを作成しました。変換したいPNGを入れて再実行してください。");
  process.exit(0);
}

const files = fs.readdirSync(INBOX_DIR).filter((f) => f.toLowerCase().endsWith(".png"));

if (files.length === 0) {
  console.log("assets/img_inbox に変換対象のPNGがありません。");
  process.exit(0);
}

console.log(`変換開始: ${files.length} 件`);

for (const file of files) {
  if (SKIP_FILES.has(file)) {
    console.log(`[SKIP] ${file} (PWA用PNGのため除外)`);
    continue;
  }

  const inputPath = path.join(INBOX_DIR, file);
  const outName = file.replace(/\.png$/i, ".webp");
  const outputPath = path.join(OUT_DIR, outName);

  try {
    await sharp(inputPath)
      .webp({ quality: 82, alphaQuality: 100 })
      .toFile(outputPath);
    console.log(`[OK] ${file} -> assets/img/${outName}`);
  } catch (err) {
    console.error(`[ERROR] ${file}:`, err.message);
  }
}

console.log("完了！確認後、img_inbox 内の元PNGを手動で img_raw へ退避してください。");
