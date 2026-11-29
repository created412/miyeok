/* 미역 홈피: GitHub 저장소(created412/miyeok, main)의 파일을 그대로 보여 줍니다.
   저장소에 올리면(push) 1~2분 안에 miyeok.pages.dev 에 반영됩니다.
   GitHub에서 못 읽으면, 마지막으로 배포해 둔 파일을 대신 보여 줍니다. */
const REPO = 'created412/miyeok';
const RAW = 'https://raw.githubusercontent.com/' + REPO + '/';

/* main의 최신 올림 번호(커밋)를 45초마다 확인합니다. 번호로 읽어야 GitHub의 5분 지연 없이 바로 바뀝니다. */
let head = { sha: '', t: 0 };
async function headSha() {
  const now = Date.now();
  if (head.sha && now - head.t < 45000) return head.sha;
  try {
    const r = await fetch('https://github.com/' + REPO + '.git/info/refs?service=git-upload-pack', { headers: { 'user-agent': 'git/2.45' }, cf: { cacheTtl: 30, cacheEverything: true } });
    if (r.ok) { const m = (await r.text()).match(/([0-9a-f]{40}) HEAD/); if (m) { head = { sha: m[1], t: now }; return m[1]; } }
  } catch (e) { /* 아래에서 예전 번호나 main으로 대신함 */ }
  return head.sha || 'main';
}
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

    const isCode = /^(html|css|js|json)$/.test(ext);
    try {
      const sha = await headSha();
      const r = await fetch(RAW + sha + encodeURI(p), { cf: { cacheTtl: sha === 'main' ? 60 : 86400, cacheEverything: true } });
      if (r.ok) {
        return new Response(req.method === 'HEAD' ? null : r.body, {
          headers: { 'content-type': TYPES[ext], 'cache-control': isCode ? 'public, max-age=60' : 'public, max-age=3600', 'x-miyeok-source': 'github', 'x-miyeok-commit': sha.slice(0, 7) },
        });
      }
    } catch (e) { /* 아래에서 배포본으로 대신함 */ }
    return env.ASSETS.fetch(req);
  },
};
