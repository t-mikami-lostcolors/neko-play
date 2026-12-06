// オフライン用サービスワーカー（テスト版 neko-play 専用）
// __VER__ と {"bgm/boss-2.mp3": "2177cc9a544b", "bgm/boss.mp3": "81b73d0df630", "bgm/clear.mp3": "cbfe736eaae4", "bgm/home-2.mp3": "fa75bb5eeb4d", "bgm/home.mp3": "f324ba0d56bf", "bgm/over.mp3": "ac67e73a1643", "bgm/stage1.mp3": "4229c641ecc9", "bgm/stage2-2.mp3": "0f7b1965cc41", "bgm/stage2.mp3": "348ce22e9195", "bgm/stage3-2.mp3": "0e424ce511b1", "bgm/stage3.mp3": "0f137e964162", "bgm/stage4-2.mp3": "da23aaa13fa0", "bgm/stage4.mp3": "c10196a1ebba", "bgm/stage5.mp3": "f72b2d49667a", "bgm/title.mp3": "e791fde15993", "sfx/beam.mp3": "672b4a0b87fd", "sfx/boom.mp3": "8535e7e1c91a", "sfx/crate.mp3": "e57905ffac19", "sfx/dull.mp3": "7be51f36cb44", "sfx/fire.mp3": "0249a801fa4b", "sfx/gem.mp3": "1d21d3f6c279", "sfx/heal.mp3": "cf2a29cb10a8", "sfx/hit.mp3": "97cbd6d6b94b", "sfx/hurt.mp3": "10267be430a9", "sfx/ice.mp3": "c05bd42275ff", "sfx/job.mp3": "5ba086562282", "sfx/kill.mp3": "7817cc60dad7", "sfx/knife.mp3": "14d9d6bed1b6", "sfx/levelup.mp3": "91dfaac87d3f", "sfx/orb.mp3": "f9f19db62e1f", "sfx/shield.mp3": "093e73298545", "sfx/slash.mp3": "60ec979e7910", "sfx/throw.mp3": "63f73634efe3", "sfx/thunder.mp3": "70c71ab233de", "sfx/ui_buy.mp3": "22e7b7e9e1a0", "sfx/ui_ng.mp3": "3fd29c9f5402", "sfx/ui_ok.mp3": "96eafb3daa90", "sfx/ui_tap.mp3": "5179f36d8a46", "sfx/weak.mp3": "cd374bd47670", "sfx/whoosh.mp3": "bda62591de5a"} は tools/update_play.sh が書き換える
const VER = 'b540381c2cd2';
const MEDIA = {"bgm/boss-2.mp3": "2177cc9a544b", "bgm/boss.mp3": "81b73d0df630", "bgm/clear.mp3": "cbfe736eaae4", "bgm/home-2.mp3": "fa75bb5eeb4d", "bgm/home.mp3": "f324ba0d56bf", "bgm/over.mp3": "ac67e73a1643", "bgm/stage1.mp3": "4229c641ecc9", "bgm/stage2-2.mp3": "0f7b1965cc41", "bgm/stage2.mp3": "348ce22e9195", "bgm/stage3-2.mp3": "0e424ce511b1", "bgm/stage3.mp3": "0f137e964162", "bgm/stage4-2.mp3": "da23aaa13fa0", "bgm/stage4.mp3": "c10196a1ebba", "bgm/stage5.mp3": "f72b2d49667a", "bgm/title.mp3": "e791fde15993", "sfx/beam.mp3": "672b4a0b87fd", "sfx/boom.mp3": "8535e7e1c91a", "sfx/crate.mp3": "e57905ffac19", "sfx/dull.mp3": "7be51f36cb44", "sfx/fire.mp3": "0249a801fa4b", "sfx/gem.mp3": "1d21d3f6c279", "sfx/heal.mp3": "cf2a29cb10a8", "sfx/hit.mp3": "97cbd6d6b94b", "sfx/hurt.mp3": "10267be430a9", "sfx/ice.mp3": "c05bd42275ff", "sfx/job.mp3": "5ba086562282", "sfx/kill.mp3": "7817cc60dad7", "sfx/knife.mp3": "14d9d6bed1b6", "sfx/levelup.mp3": "91dfaac87d3f", "sfx/orb.mp3": "f9f19db62e1f", "sfx/shield.mp3": "093e73298545", "sfx/slash.mp3": "60ec979e7910", "sfx/throw.mp3": "63f73634efe3", "sfx/thunder.mp3": "70c71ab233de", "sfx/ui_buy.mp3": "22e7b7e9e1a0", "sfx/ui_ng.mp3": "3fd29c9f5402", "sfx/ui_ok.mp3": "96eafb3daa90", "sfx/ui_tap.mp3": "5179f36d8a46", "sfx/weak.mp3": "cd374bd47670", "sfx/whoosh.mp3": "bda62591de5a"}; // { 'bgm/x.mp3': 'ハッシュ' }
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon192.png', 'icon512.png'];
const CORE_CACHE = 'neko-core-' + VER, MEDIA_CACHE = 'neko-media';
const mkey = p => new URL(p + '?h=' + MEDIA[p], self.registration.scope).href;

async function tell(msg) {
  for (const c of await self.clients.matchAll({ includeUncontrolled: true })) c.postMessage(msg);
}

self.addEventListener('install', e => e.waitUntil((async () => {
  const core = await caches.open(CORE_CACHE);
  await core.addAll(CORE.map(p => new Request(p, { cache: 'reload' })));
  const media = await caches.open(MEDIA_CACHE), list = Object.keys(MEDIA);
  let done = 0;
  for (const p of list) {
    if (!(await media.match(mkey(p)))) {
      const r = await fetch(new Request(p, { cache: 'reload' }));
      if (!r.ok) throw new Error('fetch ' + p);
      await media.put(mkey(p), r);
    }
    done++; tell({ type: 'neko-sw', done, total: list.length });
  }
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('neko-core-') && k !== CORE_CACHE) await caches.delete(k);
  const media = await caches.open(MEDIA_CACHE), keep = new Set(Object.keys(MEDIA).map(mkey));
  for (const r of await media.keys()) if (!keep.has(r.url)) await media.delete(r);
  await self.clients.claim();
  tell({ type: 'neko-sw', ready: true });
})()));

// 音声は Range 要求が来るので、キャッシュから切り出して 206 で返す
async function rangeResp(resp, range) {
  const buf = await resp.arrayBuffer(), m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const size = buf.byteLength;
  let s = m[1] ? +m[1] : 0, en = m[2] ? +m[2] : size - 1;
  if (!m[1] && m[2]) { s = size - +m[2]; en = size - 1; }
  en = Math.min(en, size - 1);
  return new Response(buf.slice(s, en + 1), { status: 206, headers: {
    'Content-Type': resp.headers.get('Content-Type') || 'audio/mpeg',
    'Content-Range': `bytes ${s}-${en}/${size}`, 'Content-Length': String(en - s + 1), 'Accept-Ranges': 'bytes' } });
}

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const scope = new URL(self.registration.scope);
  const p = decodeURIComponent(u.pathname.slice(scope.pathname.length));
  if (MEDIA[p]) {
    e.respondWith((async () => {
      const hit = await caches.match(mkey(p), { cacheName: MEDIA_CACHE });
      if (!hit) return fetch(e.request);
      const range = e.request.headers.get('range');
      return range ? rangeResp(hit, range) : hit;
    })());
    return;
  }
  e.respondWith((async () => {
    const core = await caches.open(CORE_CACHE);
    const hit = await core.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await core.match('index.html'));
    return hit || fetch(e.request);
  })());
});
