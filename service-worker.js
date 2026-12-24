/* ============================================================
   星穹铁道图鉴 · Service Worker（参考光遇站）
   - 页面壳（HTML/CSS/JS/data.js/图标）一次性预缓存
   - 导航请求：网络优先，断网回退缓存里的 index.html
   - dist/assets 下的游戏图标：缓存优先，用到才缓存（首次访问后离线可看）
   - 其他同源静态资源：先用缓存，后台顺手更新
   改了壳文件后，把 CACHE_VERSION 加 1（例如 v3.1.0 → v3.1.1）
   ============================================================ */
const CACHE_VERSION = "v3.7.0";
const CACHE_NAME = "starrail-box-" + CACHE_VERSION;

const SHELL_ASSETS = [
  "./",
  "index.html",
  "manifest.json",
  "font.css",
  "css/tokens.css",
  "css/app.css",
  "js/changelog.js",
  "js/router.js",
  "js/theme.js",
  "js/app.js",
  "js/ui.js",
  "js/glass-controls.js",
  "js/motion.js",
  "data.js",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png",
  "icons/favicon-32.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith("starrail-box-") && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 页面导航：网络优先，断网回退缓存的页面壳
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put("index.html", copy));
          return res;
        })
        .catch(() => caches.match("index.html"))
    );
    return;
  }

  // 游戏图标等大体积静态资源：缓存优先，用到才缓存
  if (url.pathname.indexOf("/assets/") !== -1) {
    event.respondWith(
      caches.match(req).then((hit) => {
        if (hit) return hit;
        return fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // 其余同源资源：先用缓存，后台更新（stale-while-revalidate）
  event.respondWith(
    caches.match(req).then((hit) => {
      const network = fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => hit);
      return hit || network;
    })
  );
});