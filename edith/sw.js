// 이디스: 설치 가능 조건용 최소 서비스워커(캐시 없음, 항상 최신 파일)
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
// v261210a
