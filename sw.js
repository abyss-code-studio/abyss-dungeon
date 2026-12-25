/* =========================================================
   abyss -深淵のダンジョン- Service Worker (PWAオフライン＆キャッシュ管理)
========================================================= */
const CACHE_NAME = "abyss-dungeon-cache-v1.0.0";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/style.css",
  "./js/config.js",
  "./js/core/storage.js",
  "./js/core/transfer.js",
  "./js/data.js",
  "./js/sound.js",
  "./js/state.js",
  "./js/forge_gacha.js",
  "./js/dungeon.js",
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

  // 引継ぎAPIなどPOST通信や外部URLはキャッシュせずそのまま通信
  if (req.method !== "GET" || url.pathname.startsWith("/api/")) {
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
