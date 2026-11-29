/* 미역 홈피: GitHub 저장소(created412/miyeok, main)의 파일을 그대로 보여 줍니다.
   저장소에 올리면(push) 1~2분 안에 miyeok.pages.dev 에 반영됩니다.
   GitHub에서 못 읽으면, 마지막으로 배포해 둔 파일을 대신 보여 줍니다. */
const RAW = 'https://raw.githubusercontent.com/created412/miyeok/main';
const TYPES = {
  html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8',
  json: 'application/json; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
  webp: 'image/webp', gif: 'image/gif', ico: 'image/x-icon', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8',
};
const HIDE = /^\/(_worker\.js|_headers|README\.md|AGENTS\.md|\.git)/;

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (req.method !== 'GET' && req.method !== 'HEAD') return env.ASSETS.fetch(req);
    let p = decodeURIComponent(url.pathname);
    if (p.endsWith('/')) p += 'index.html';
    const ext = (p.split('.').pop() || '').toLowerCase();
    if (HIDE.test(p) || !TYPES[ext] || p.includes('..')) return env.ASSETS.fetch(req);

    const minute = Math.floor(Date.now() / 60000);
    const isCode = /^(html|css|js|json)$/.test(ext);
    try {
      const r = await fetch(`${RAW}${encodeURI(p)}?m=${isCode ? minute : Math.floor(minute / 30)}`, { cf: { cacheTtl: isCode ? 60 : 1800, cacheEverything: true } });
      if (r.ok) {
        return new Response(req.method === 'HEAD' ? null : r.body, {
          headers: { 'content-type': TYPES[ext], 'cache-control': isCode ? 'public, max-age=60' : 'public, max-age=1800', 'x-miyeok-source': 'github' },
        });
      }
    } catch (e) { /* 아래에서 배포본으로 대신함 */ }
    return env.ASSETS.fetch(req);
  },
};
