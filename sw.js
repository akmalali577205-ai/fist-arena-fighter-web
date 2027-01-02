// Offline-first service worker with automatic updates.
// The build injects the version and precache list below.
const BUILD_ID = "35f4c9484573";
const PRECACHE = ["./assets/ArcadeRun-D8Irp2QM.js","./assets/index-BAyqnGDg.js","./assets/index-Ck3YVcJ9.css","./assets/saira-0-52KPIsOu.woff2","./assets/saira-1-CqU2kHDy.woff2","./assets/saira-2-wJlFlYW8.woff2","./assets/saira-3-X2eA-qfZ.woff2","./assets/saira-4-Dabr_kLY.woff2","./assets/saira-5-3Ba4ICIc.woff2","./assets/VersusCard-_S8OyArv.js","./assets/VersusRun-B6hYOTBm.js","./audio/beats/azhdar.mp3","./audio/beats/dandara.mp3","./audio/beats/duke.mp3","./audio/beats/kaido.mp3","./audio/beats/lin.mp3","./audio/beats/rustam.mp3","./audio/beats/sora.mp3","./favicon.svg","./icons/icon-128.png","./icons/icon-192.png","./icons/icon-512.png","./images/fighters/azhdar.jpg","./images/fighters/dandara.jpg","./images/fighters/duke.jpg","./images/fighters/kaido.jpg","./images/fighters/lin.jpg","./images/fighters/rustam.jpg","./images/fighters/sheru.jpg","./images/fighters/sora.jpg","./images/hero.jpg","./index.html","./manifest.webmanifest","./models/azhdar.bin","./models/dandara.bin","./models/kaido.bin","./models/lin.bin","./models/rustam.bin","./models/sora.bin","./sounds/hits.mp3","./sounds/swing-0.wav","./sounds/swing-1.wav","./sounds/swing-2.wav","./sounds/swing-3.wav","./sounds/swing-4.wav","./sounds/swing-5.wav","./sounds/swing-6.wav","./voices/azhdar-atk0.wav","./voices/azhdar-atk1.wav","./voices/azhdar-atk2.wav","./voices/azhdar-hurt0.wav","./voices/azhdar-hurt1.wav","./voices/azhdar-hurt2.wav","./voices/azhdar-secret.wav","./voices/azhdar-super.wav","./voices/azhdar-win.wav","./voices/dandara-atk0.wav","./voices/dandara-atk1.wav","./voices/dandara-atk2.wav","./voices/dandara-hurt0.wav","./voices/dandara-hurt1.wav","./voices/dandara-hurt2.wav","./voices/dandara-secret.wav","./voices/dandara-super.wav","./voices/dandara-win.wav","./voices/duke-atk0.wav","./voices/duke-atk1.wav","./voices/duke-atk2.wav","./voices/duke-hurt0.wav","./voices/duke-hurt1.wav","./voices/duke-hurt2.wav","./voices/duke-secret.wav","./voices/duke-super.wav","./voices/duke-win.wav","./voices/lin-atk0.wav","./voices/lin-atk1.wav","./voices/lin-atk2.wav","./voices/lin-hurt0.wav","./voices/lin-hurt1.wav","./voices/lin-hurt2.wav","./voices/lin-secret.wav","./voices/lin-super.wav","./voices/lin-win.wav","./voices/male-a.mp3","./voices/rustam-atk0.wav","./voices/rustam-atk1.wav","./voices/rustam-atk2.wav","./voices/rustam-hurt0.wav","./voices/rustam-hurt1.wav","./voices/rustam-hurt2.wav","./voices/rustam-secret.wav","./voices/rustam-super.wav","./voices/rustam-win.wav","./voices/say-combo.ogg","./voices/say-fight.ogg","./voices/say-final_round.ogg","./voices/say-flawless_victory.ogg","./voices/say-its_a_tie.ogg","./voices/say-multi_kill.ogg","./voices/say-prepare_yourself.ogg","./voices/say-round_1.ogg","./voices/say-round_2.ogg","./voices/say-time.ogg","./voices/say-winner.ogg","./voices/say-you_lose.ogg","./voices/say-you_win.ogg","./voices/sheru-beat.wav","./voices/sheru-chant.mp3","./voices/sora-atk0.wav","./voices/sora-atk1.wav","./voices/sora-atk2.wav","./voices/sora-hurt0.wav","./voices/sora-hurt1.wav","./voices/sora-hurt2.wav","./voices/sora-secret.wav","./voices/sora-super.wav","./voices/sora-win.wav"];
const CACHE = `fist-arena-fighter-${BUILD_ID}`;
const CACHE_PREFIX = "fist-arena-fighter-";

async function precacheAll(cache) {
  const scope = self.registration.scope;
  const queue = PRECACHE.map((path) => new URL(path, scope).href);
  const workers = Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const url = queue.shift();
      if (!url) break;
      try {
        const response = await fetch(new Request(url, { cache: "reload" }));
        if (response && response.ok) await cache.put(url, response);
      } catch (error) {
        // One unavailable asset must not block the rest of the update.
      }
    }
  });
  await Promise.all(workers);
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await precacheAll(cache);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(CACHE_PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("/sw.js")) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const indexUrl = new URL("./index.html", self.registration.scope).href;

    // Navigations always use the precached app shell, so the game opens offline.
    if (request.mode === "navigate") {
      const cachedIndex = await cache.match(indexUrl);
      if (cachedIndex) return cachedIndex;
    }

    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;

    try {
      const response = await fetch(request);
      if (response && response.ok && response.type === "basic") {
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    } catch (error) {
      if (request.mode === "navigate") {
        const fallback = await cache.match(indexUrl);
        if (fallback) return fallback;
      }
      return new Response("Offline", {
        status: 503,
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }
  })());
});
