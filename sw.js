/* =========================================================
   abyss -深淵のダンジョン- Service Worker (PWAオフライン＆キャッシュ管理)
========================================================= */
const CACHE_NAME = "abyss-dungeon-cache-v3.0.0";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/style.css",
  "./js/lib/pixi.min.js",
  "./js/config.js",
  "./js/core/storage.js",
  "./js/core/transfer.js",
  "./js/core/vfx.js",
  "./js/core/skill_fx.js",
  "./js/data.js",
  "./js/data_jobs.js",
  "./js/data_spirits.js",
  "./js/data_enemies.js",
  "./js/sound.js",
  "./js/state.js",
  "./js/forge_gacha.js",
  "./js/dungeon_combat.js",
  "./js/dungeon_render.js",
  "./js/dungeon_ui.js",
  "./js/dungeon.js",
  "./js/admin/admin_panel.js",
  "./js/ui_core.js",
  "./js/ui_party.js",
  "./js/ui_forge_shop.js",
  "./js/ui_gacha_book.js",
  "./js/main.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((oldKey) => caches.delete(oldKey))
        )
      )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // 引継ぎAPIなどPOST通信・外部URL・動画ファイル（OP/ガチャMP4）はキャッシュせずストリーミング通信
  if (
    req.method !== "GET" ||
    url.pathname.startsWith("/api/") ||
    url.pathname.includes("/assets/video/") ||
    url.pathname.endsWith(".mp4")
  ) {
    return;
  }

  // ネットワーク優先（オンライン時は最新を取得しキャッシュ更新、オフライン時はキャッシュから返す）
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
