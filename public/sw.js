// 홈 화면 앱용 서비스 워커: 한 번 연 화면·파일을 저장해 두고, 인터넷이 없어도 열리게 한다.
// 지도 타일·구글 같은 다른 사이트 요청은 건드리지 않는다. 여행 데이터는 원래 기기(IndexedDB)에 있다.
const CACHE = 'trip-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || !url.pathname.startsWith('/trip/')) return;
  // 화면(html)은 새 버전 먼저, 안 되면 저장본
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((r) => {
          const c = r.clone();
          caches.open(CACHE).then((ca) => ca.put('/trip/', c));
          return r;
        })
        .catch(() => caches.match('/trip/')),
    );
    return;
  }
  // 이름에 해시가 붙은 파일은 저장본 먼저, 나머지는 저장본 보여 주고 뒤에서 새로 받기
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((r) => {
          if (r.ok) {
            const c = r.clone();
            caches.open(CACHE).then((ca) => ca.put(req, c));
          }
          return r;
        })
        .catch(() => hit);
      return url.pathname.startsWith('/trip/assets/') && hit ? hit : hit || net;
    }),
  );
});
