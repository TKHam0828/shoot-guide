// 식당 촬영 가이드 앱 v3.20 — 완전 오프라인 캐시(캐시 우선). 한 번 열어 두면 네트워크 없이 실행된다.
// 새 판을 낼 때마다 CACHE 이름을 올린다(옛 캐시는 activate 때 지운다). IndexedDB(촬영본)는 건드리지 않는다.
const CACHE = "shoot-guide-v3-20-r26";
const NUMS = [1,2,3,4,5,6,7,8,9]; const P2 = (n)=>String(n).padStart(2,"0");
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./steps.json", "./icons/icon-192.png", "./icons/icon-512.png"]
  .concat(NUMS.map(n=>"./thumbs/scene_"+P2(n)+".jpg"))
  .concat(NUMS.map(n=>"./videos/step_"+P2(n)+".mp4"))
  .concat(NUMS.map(n=>"./anim/step_"+P2(n)+".webp"));
self.addEventListener("install", (e)=>{
  // cache:"reload" — 브라우저 HTTP 캐시의 옛 파일이 아니라 서버의 새 파일을 받는다
  e.waitUntil(caches.open(CACHE).then((c)=>Promise.all(SHELL.map(u=>c.add(new Request(u, {cache:"reload"}))))));
  self.skipWaiting();
});
self.addEventListener("activate", (e)=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
async function rangeResponse(req, hit){
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range") || "");
  if (!m) return hit;
  const buf = await hit.arrayBuffer();
  const size = buf.byteLength;
  let start = m[1] ? parseInt(m[1], 10) : 0;
  let end = m[2] ? parseInt(m[2], 10) : size - 1;
  if (!m[1] && m[2]){ start = size - parseInt(m[2], 10); end = size - 1; }
  end = Math.min(end, size - 1);
  return new Response(buf.slice(start, end + 1), {status:206, statusText:"Partial Content",
    headers:{"Content-Type": hit.headers.get("Content-Type") || "video/mp4", "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1), "Accept-Ranges":"bytes"}});
}
self.addEventListener("fetch", (e)=>{
  if (e.request.method !== "GET") return;
  e.respondWith((async ()=>{
    const hit = await caches.match(e.request, {ignoreSearch:true});
    if (hit) return e.request.headers.has("range") ? rangeResponse(e.request, hit) : hit;
    try{ return await fetch(e.request); }catch(err){ return (await caches.match("./index.html")) || Response.error(); }
  })());
});
