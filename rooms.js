/* 미역 상영관 — 로비(극장 안내도) + 관 안 화면 (시안 G).
   자료는 app.js가 구글 시트에서 읽은 ITEMS를 그대로 받아 씁니다. 빌드 없음. */
(function () {
  'use strict';
  const SCREEN = [['korea', 'world', 'modern'], ['josaeng', 'matsu'], ['mid', 'east'], ['sailab'], ['p3', 'p4']];
  /* 표지가 반듯하게 따진 책 (시트의 img 경로 → rooms/cut/ 의 앞표지) */
  const CUT = { 'covers/movie-korea.webp': 'korea', 'covers/movie-world.webp': 'world', 'covers/movie-modern.jpg': 'modern', 'covers/josaengtam.jpg': 'josaeng', 'covers/matsu.webp': 'matsu', 'covers/mirae-mid.webp': 'mid', 'covers/mirae-east.webp': 'east' };
  const SPINE = { korea: '#3a4a46', world: '#5b3d33', modern: '#2f5a3a', josaeng: '#3b6f78', matsu: '#7a3b2e', mid: '#7a4a37', east: '#14315e' };
  const cutSrc = f => f === 'sailab' ? '/sai-lab-preview.webp' : '/rooms/cut/' + f + '.jpg';
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const url = u => /^https?:\/\//.test(u || '') ? esc(u) : '#';
  const reduce = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cutOf = i => CUT[(i.img || '').replace(/^\//, '')];
  let C = null; /* { items, cats, name(cat) } */
  const of = n => C.items.filter(i => i.cat === C.cats[n - 1].key);
  const nameOf = n => C.name(C.cats[n - 1]);
  const subsOf = n => [...new Set(of(n).map(i => i.sub || '기타'))];

  /* ---------- 암전 → 서서히 켜짐 ---------- */
  let blk = null;
  function getBlk() { if (!blk) { blk = document.createElement('div'); blk.id = 'rmBlk'; blk.setAttribute('aria-hidden', 'true'); document.body.appendChild(blk); } return blk; }
  function transition(render, end) {
    const b = getBlk();
    const run = () => { render(); b.classList.remove('dim'); void b.offsetWidth; b.classList.add('on'); setTimeout(() => { b.classList.remove('on'); end && end(); }, 1850); };
    if (b.classList.contains('dim')) run(); else { b.classList.add('dim'); setTimeout(run, 420); }
  }

  /* ---------- 로비: 극장 안내도 ---------- */
  const MAPS = {
    wide: { img: 'wide', w: 1200, h: 688, c: [96.2, 60.8, 1.0127], font: 21, rooms: [
      { p: [262, 86, 592, 86, 586, 598, 285, 598, 120, 540], s: [328, 113, 550, 205], d: [343, 455, 428, 517] },
      { p: [701, 93, 893, 93, 912, 318, 699, 318], s: [733, 106, 857, 159], d: [776, 261, 842, 314] },
      { p: [897, 93, 1082, 93, 1128, 235, 1115, 318, 915, 318], s: [923, 106, 1048, 157], d: [981, 261, 1047, 314] },
      { p: [702, 330, 927, 330, 950, 600, 702, 600], s: [742, 345, 890, 398], d: [797, 548, 869, 600] },
      { p: [938, 330, 1155, 330, 1214, 520, 1100, 600, 952, 600], s: [968, 345, 1118, 398], d: [996, 548, 1071, 600] }] },
    tall: { img: 'tall', w: 640, h: 1102, c: [27.2, 77.2, .9078], font: 24, rooms: [
      { p: [106, 118, 374, 112, 643, 115, 651, 245, 636, 398, 566, 433, 555, 484, 501, 496, 440, 499, 378, 496, 322, 484, 290, 441, 195, 416, 127, 405, 111, 261], s: [234, 134, 533, 242], d: [354, 452, 412, 501] },
      { p: [105, 497, 342, 497, 342, 826, 163, 826, 160, 722, 100, 722], s: [143, 512, 310, 579], d: [200, 752, 256, 801] },
      { p: [423, 497, 662, 497, 668, 722, 605, 722, 603, 826, 423, 826], s: [455, 512, 623, 579], d: [509, 752, 565, 801] },
      { p: [93, 830, 340, 830, 340, 1190, 155, 1190, 152, 1072, 85, 1072], s: [131, 846, 306, 911], d: [194, 1100, 251, 1149] },
      { p: [432, 830, 675, 830, 684, 1072, 612, 1072, 610, 1190, 425, 1190], s: [461, 846, 635, 911], d: [514, 1100, 571, 1149] }] } };
  /* 꼭짓점을 둥글게 깎은 윤곽선 (사각형으로 안 보이게) */
  function roundPath(f, r) {
    const P = []; for (let i = 0; i < f.length; i += 2) P.push([f[i], f[i + 1]]);
    const n = P.length, pt = (a, b, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; };
    return P.map((c, i) => { const p = P[(i + n - 1) % n], q = P[(i + 1) % n], d = Math.min(r, Math.hypot(c[0] - p[0], c[1] - p[1]) / 2, Math.hypot(c[0] - q[0], c[1] - q[1]) / 2), a = pt(c, p, d), b = pt(c, q, d); return (i ? 'L' : 'M') + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'Q' + c[0].toFixed(1) + ' ' + c[1].toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1); }).join('') + 'Z';
  }
  const portrait = matchMedia('(orientation:portrait)');
  function mapHTML() {
    const M = portrait.matches ? MAPS.tall : MAPS.wide, [cx, cy, z] = M.c;
    const X = v => v * z - cx, Y = v => v * z - cy, box = ([a, b, c, d]) => [X(a), Y(b), X(c) - X(a), Y(d) - Y(b)];
    const rooms = M.rooms.map((r, k) => {
      const [sx, sy, sw, sh] = box(r.s), list = SCREEN[k], logo = list[0] === 'sailab';
      const ih = sh * .92, iw = logo ? ih : ih * .75, gap = iw * .18, left = sx + (sw - list.length * iw - (list.length - 1) * gap) / 2;
      const books = list.map((f, i) => '<image href="' + cutSrc(f) + '" x="' + (left + i * (iw + gap)) + '" y="' + (sy + (sh - ih) / 2) + '" width="' + iw + '" height="' + ih + '" preserveAspectRatio="' + (logo ? 'xMidYMid slice' : 'none') + '"' + (logo ? ' style="clip-path:circle(50%)"' : '') + '/>').join('');
      const [x, y, w, h] = box(r.d), mid = x + w / 2, f = M.font, t = esc(nameOf(k + 1));
      const sw2 = Math.max([...t].reduce((a, c) => a + (c.charCodeAt(0) > 0x2e80 ? 1 : .6), 0) * f + 22, w + 14), top = y - f * 2.15;
      return '<a href="#/c/' + (k + 1) + '" data-n="' + (k + 1) + '" aria-label="' + (k + 1) + '관 ' + t + ' ' + of(k + 1).length + '편 입장">'
        + '<path class="room" d="' + roundPath(r.p.map((v, i) => i % 2 ? Y(v) : X(v)), 18) + '"/>'
        + '<rect class="glow" x="' + sx + '" y="' + sy + '" width="' + sw + '" height="' + sh + '" rx="3"/><polygon class="rmbeam" points="' + [sx + sw * .4, sy - sh * .8, sx + sw * .6, sy - sh * .8, sx + sw, sy + sh, sx, sy + sh].join(' ') + '"/>' + books
        + '<g class="door"><polygon class="spill" fill="url(#rmspill)" points="' + [x, y + h, x + w, y + h, x + w * 1.35, y + h * 1.6, x - w * .35, y + h * 1.6].join(' ') + '"/><rect class="light" fill="url(#rmlight)" x="' + (x + w * .08) + '" y="' + (y + h * .06) + '" width="' + w * .84 + '" height="' + h * .94 + '"/><rect class="lf" x="' + (x + w * .08) + '" y="' + (y + h * .06) + '" width="' + w * .42 + '" height="' + h * .94 + '"/><rect class="rt" x="' + (x + w * .5) + '" y="' + (y + h * .06) + '" width="' + w * .42 + '" height="' + h * .94 + '"/></g>'
        + '<g class="sign"><rect x="' + (mid - sw2 / 2) + '" y="' + top + '" width="' + sw2 + '" height="' + f * 2.2 + '" rx="5"/><text class="rmno" x="' + mid + '" y="' + (top + f * .8) + '" font-size="' + f * .62 + '">' + (k + 1) + '관</text><text x="' + mid + '" y="' + (top + f * 1.82) + '" font-size="' + f + '">' + t + '</text></g></a>';
    }).join('');
    return '<svg class="rmfloor" viewBox="0 0 ' + M.w + ' ' + M.h + '" aria-label="상영관 안내도"><defs><radialGradient id="rmlight" cy="75%" r="75%"><stop offset="0" stop-color="#fff6d8"/><stop offset=".6" stop-color="#ffcf7a"/><stop offset="1" stop-color="#b9771f"/></radialGradient><radialGradient id="rmlightdim" cy="75%" r="85%"><stop offset="0" stop-color="#e2b86a"/><stop offset=".6" stop-color="#a8742a"/><stop offset="1" stop-color="#5e3d12"/></radialGradient><linearGradient id="rmbeam" x2="0" y2="1"><stop offset="0" stop-color="#fff1bd" stop-opacity="0"/><stop offset=".55" stop-color="#fff1bd" stop-opacity=".1"/><stop offset="1" stop-color="#fff1bd" stop-opacity=".5"/></linearGradient><linearGradient id="rmspill" x2="0" y2="1"><stop offset="0" stop-color="#ffdb96" stop-opacity=".75"/><stop offset="1" stop-color="#ffdb96" stop-opacity="0"/></linearGradient></defs>'
      + '<mask id="rmfade"><rect x="14" y="14" width="' + (M.w - 28) + '" height="' + (M.h - 28) + '" fill="#fff" style="filter:blur(9px)"/></mask><image href="/rooms/' + M.img + '.jpg" width="' + M.w + '" height="' + M.h + '" mask="url(#rmfade)"/>' + rooms + '</svg><aside class="rmpeek" hidden></aside>';
  }
  function lobbyInner() {
    return '<h2 class="title">어느 상영관으로 모실까요?<small>가고 싶은 상영관을 골라 눌러 주세요</small></h2>' + mapHTML();
  }
  function lobbyHTML() { return '<section class="rm mapmode" id="rmLobby" data-dark aria-label="상영관 선택">' + lobbyInner() + '</section>'; }

  let peeked = 0;
  function mountLobby() {
    const el = document.getElementById('rmLobby'); if (!el) return;
    const peek = e => {
      const card = el.querySelector('.rmpeek'); if (!card) return;
      const a = e.target.closest && e.target.closest('[data-n]'), n = a ? +a.dataset.n : 0;
      el.querySelectorAll('[data-n]').forEach(x => x.classList.toggle('on', +x.dataset.n === n));
      if (n === peeked) return;
      peeked = n; card.hidden = !n; if (!n) return;
      card.style.left = n === 1 ? 'auto' : '3%'; card.style.right = n === 1 ? '3%' : 'auto';
      card.innerHTML = '<em>' + n + '관 · ' + of(n).length + '편 상영 중</em><h2>' + esc(nameOf(n)) + '</h2><div class="covers">' + SCREEN[n - 1].map(f => '<img' + (f === 'sailab' ? ' class="rmlogo"' : '') + ' src="' + cutSrc(f) + '" alt="">').join('') + '</div><p>' + esc(subsOf(n).join(' · ')) + '</p><strong>눌러서 입장하기 →</strong>';
    };
    peeked = 0;
    el.onmouseover = el.onfocusin = peek;
    /* 누르면 문이 열리고 → 화면이 그 문으로 빨려 들어가고 → 암전 → 관 안 */
    el.addEventListener('click', e => {
      const a = e.target.closest('.rmfloor a'); if (!a || reduce()) return;
      e.preventDefault();
      const f = el.querySelector('.rmfloor').getBoundingClientRect(), d = a.querySelector('.light').getBoundingClientRect();
      el.style.setProperty('--ox', d.left + d.width / 2 - f.left + 'px'); el.style.setProperty('--oy', d.top + d.height / 2 - f.top + 'px');
      el.classList.add('leaving'); a.classList.add('on', 'enter');
      setTimeout(() => getBlk().classList.add('dim'), 1000);
      setTimeout(() => { location.hash = a.getAttribute('href'); }, 1400);
    });
  }
  portrait.addEventListener('change', () => { const el = document.getElementById('rmLobby'); if (el) { el.innerHTML = lobbyInner(); mountLobby(); } });

  /* ---------- 관 안 ---------- */
  const book = r => { const o = r.u ? 'a href="' + url(r.u) + '" target="_blank" rel="noopener"' : 'div'; return '<' + o + ' class="book" style="--sp:' + (r.rmsp || '#2c351c') + '"><span class="b3"><span class="obj"><i class="fr"><img src="' + r.s + '" alt="' + esc(r.t) + '" draggable="false"></i><i class="rmsp"></i><i class="pg"></i></span></span><b>' + esc(r.t) + '</b>' + (r.y ? '<small>' + esc(r.y) + '</small>' : '') + '</' + o.split(' ')[0] + '>'; };
  const navBtns = '<div class="snav"><button type="button" data-d="-1" aria-label="이전">‹</button><button type="button" data-d="1" aria-label="다음">›</button></div>';
  function listHTML(n) {
    const all = of(n), rest = all.filter(i => !cutOf(i)).length;
    return '<div class="shelves">' + (rest ? '<p class="sechead" id="rest">상영표 ' + rest + '편</p>' : '') + subsOf(n).map(s => {
      const l = all.filter(i => (i.sub || '기타') === s && !cutOf(i));
      return l.length ? '<section class="shelf-sec tg"><button class="tgh" aria-expanded="false"><h2>' + esc(s) + '<small>' + l.length + '편</small></h2><span class="tgs">상영표 보기</span><i class="chev"></i></button><div class="tgb"><div class="tgi">' + l.map((i, k) => '<a class="trow" style="--i:' + k + '" href="' + url(i.link) + '" target="_blank" rel="noopener"><em>' + String(k + 1).padStart(2, '0') + '</em><b>' + esc(i.title) + '</b><small>' + esc(i.type) + '</small><span>↗</span></a>').join('') + '</div></div></section>' : '';
    }).join('') + '</div>';
  }
  const dragScroll = t => { let x0 = 0, l0 = 0, down = 0, moved = 0;
    t.onpointerdown = e => { if (e.pointerType === 'mouse') { down = 1; moved = 0; x0 = e.clientX; l0 = t.scrollLeft; } };
    t.onpointermove = e => { if (down && (moved || Math.abs(e.clientX - x0) > 5)) { moved = 1; t.style.scrollSnapType = 'none'; t.scrollLeft = l0 - (e.clientX - x0); } };
    t.onpointerup = t.onpointerleave = () => { if (down) { down = 0; t.style.scrollSnapType = ''; } };
    t.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true); };
  function hall(app, n) {
    const all = of(n), subs = subsOf(n), first = all.find(i => i.img) || all[0];
    const covered = all.filter(cutOf).map(i => ({ s: cutSrc(cutOf(i)), sp: SPINE[cutOf(i)], t: i.title, u: i.link, y: i.type }));
    app.innerHTML = '<div class="rm roommode" id="rmHall" data-tg="netflix"><nav class="ab" aria-label="상영관"><a class="back" href="#/lobby">‹ 로비</a><span class="seg">' + C.cats.map((c, k) => '<a href="#/c/' + (k + 1) + '" ' + (k + 1 === n ? 'aria-current="page"' : '') + '>' + (k + 1) + '관</a>').join('') + '</span><i></i></nav>'
      + '<header class="ahead"><p class="kick">' + n + '관 · ' + all.length + '편 상영 중</p><h1>' + esc(nameOf(n)) + '</h1><p class="sub">' + esc(subs.slice(0, 3).join(' · ')) + '</p>' + (first && first.link ? '<a class="lnk" href="' + url(first.link) + '" target="_blank" rel="noopener">대표작 보기 ›</a>' : '') + '</header>'
      + (covered.length ? '<section class="shelf-sec rmbk" aria-label="표지가 있는 자료"><div class="shead"><h2>표지로 만나는 책<small>' + covered.length + '편</small></h2>' + navBtns + '</div><div class="shelf bshelf">' + covered.map(book).join('') + '</div></section>' : '')
      + '<div id="list">' + listHTML(n) + '</div></div>';
    const view = document.getElementById('rmHall');
    view.querySelectorAll('.shelf').forEach(t => { dragScroll(t); const b = [...t.closest('.shelf-sec').querySelectorAll('.snav button')];
      const upd = () => { b[0].disabled = t.scrollLeft < 4; b[1].disabled = t.scrollLeft + t.clientWidth >= t.scrollWidth - 4; }; t.addEventListener('scroll', () => requestAnimationFrame(upd)); upd(); });
    if ('IntersectionObserver' in window) {
      view.classList.add('js');
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -4% 0px' });
      view.querySelectorAll('.shelf').forEach(s => [...s.children].forEach((t, i) => { t.style.setProperty('--d', Math.min(i, 7) * 45 + 'ms'); io.observe(t); }));
    }
    view.addEventListener('click', e => {
      const t = e.target.closest('.tgh');
      if (t) { const o = t.getAttribute('aria-expanded') !== 'true'; t.setAttribute('aria-expanded', o); t.nextElementSibling.classList.toggle('open', o); t.querySelector('.tgs').textContent = o ? '접기' : '상영표 보기'; return; }
      const d = e.target.closest('.snav [data-d]');
      if (d) { const s = d.closest('.shelf-sec').querySelector('.shelf'); s.scrollBy({ left: d.dataset.d * s.clientWidth * .8, behavior: 'smooth' }); }
    });
  }

  window.ROOMS = {
    init(ctx) { C = ctx; },
    lobbyHTML, mountLobby, hall, transition,
  };
})();
