// 식당 촬영 가이드 앱 v4 — 완전 오프라인 캐시(캐시 우선). 한 번 열어 두면 네트워크 없이 실행된다.
const CACHE = "shoot-guide-v4";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./steps.json", "./icons/icon-192.png", "./icons/icon-512.png"
  ].concat([1,2,3,4,5,6,7,8,9].map(n=>"./thumbs/scene_0"+n+".jpg"));
self.addEventListener("install", (e)=>{
  e.waitUntil(caches.open(CACHE).then((c)=>c.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener("activate", (e)=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch", (e)=>{
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, {ignoreSearch:true}).then(hit => hit || fetch(e.request).catch(()=>caches.match("./index.html"))));
});
