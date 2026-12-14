/* 미역 상영관 v2 — 데이터: 구글 시트(③ 자료목록, ⑥ 홈피 글) */
(function () {
  'use strict';
  const SHEET = '1sFcZqqg6MU2UVX556COuwA7XD_Rk-pNk6hIWBiTCaxc';
  const GID_ITEMS = '1599847378', GID_TEXT = '1552714921';
  const csvUrl = gid => `https://docs.google.com/spreadsheets/d/${SHEET}/gviz/tq?tqx=out:csv&gid=${gid}&t=${Date.now()}`;

  const CATS = [
    { id: 1, key: '1 영화·예능', name: '영화·예능', en: 'FILM & TV', peek: 'covers/movie-korea.webp' },
    { id: 2, key: '2 독서활동', name: '독서활동', en: 'READING', peek: 'covers/josaengtam.jpg' },
    { id: 3, key: '3 교과서 연계', name: '교과서 연계', en: 'TEXTBOOK', peek: 'covers/mirae-east.webp' },
    { id: 4, key: '4 史AI연구소', name: '史AI연구소', en: 'AI LAB', peek: 'sai-lab-preview.webp' },
    { id: 5, key: '5 자료집·교육자료', name: '자료집·교육자료', en: 'ARCHIVE', peek: 'covers/ticket-world.webp' },
  ];
  const CHIPS = ['1987', '병인양요', '홀로코스트', '런닝맨', '이슬람', '꼬꼬무', '뮤지컬', '조생탐', '세계 대전', '5·18'];
  const SPINE = ['#1f3b2e', '#2b4a30', '#18352c', '#33503a', '#25452f'];

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = window.gsap, ST = window.ScrollTrigger;
  const anim = !!(G && ST) && !reduce;
  if (G && ST) G.registerPlugin(ST);

  let ITEMS = [], TXT = {}, lenis = null;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $('#app');

  /* ---------------- data ---------------- */
  function parseCSV(t) {
    const rows = []; let row = [], f = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',') { row.push(f); f = ''; }
      else if (ch === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
      else if (ch !== '\r') f += ch;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  const toItems = rows => rows.slice(1).map(r => ({
    no: (r[0] || '').trim(), cat: (r[1] || '').trim(), sub: (r[2] || '').trim(), title: (r[3] || '').trim(),
    desc: (r[4] || '').trim(), target: (r[5] || '').trim(), unit: (r[6] || '').trim(), type: (r[7] || '').trim(),
    link: (r[8] || '').trim(), link2: (r[9] || '').trim(), pub: (r[11] || '').trim().toUpperCase(),
    note: (r[12] || '').trim(), img: (r[13] || '').trim(), date: (r[14] || '').trim(),
  })).filter(x => x.title && x.pub === 'Y' && CATS.some(c => c.key === x.cat));
  const toText = rows => { const o = {}; rows.slice(1).forEach(r => { if (r[0]) o[r[0].trim()] = (r[1] || '').trim(); }); return o; };
  async function getCSV(gid) {
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 7000);
    try { const r = await fetch(csvUrl(gid), { signal: ctl.signal }); const t = await r.text(); if (!r.ok || t.trim().startsWith('<')) throw 0; return parseCSV(t); }
    finally { clearTimeout(tm); }
  }
  async function load() {
    try { const [a, b] = await Promise.all([getCSV(GID_ITEMS), getCSV(GID_TEXT)]); ITEMS = toItems(a); TXT = toText(b); if (!ITEMS.length) throw 0; }
    catch (e) { const F = window.FALLBACK || { items: [], text: [] }; ITEMS = toItems(F.items); TXT = toText(F.text); }
  }

  /* ---------------- helpers ---------------- */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const catOf = it => CATS.find(c => c.key === it.cat) || CATS[0];
  const tx = (k, d = '') => { const v = TXT[k]; return v ? v.replace(/^\(초안[^)]*\)\s*/, '') : d; };
  const src = p => !p ? '' : /^https?:/.test(p) ? p : '/' + p.replace(/^\//, '');
  const hashNum = s => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const norm = s => s.toLowerCase().replace(/[\s·.,()\-_:'"“”‘’]/g, '');
  const match = (it, q) => !q || norm([it.title, it.desc, it.sub, it.type, it.cat, it.unit].join(' ')).includes(norm(q));
  const tgtOk = (it, t) => !t || (t === '교사용' ? it.target.includes('교사') : it.target.includes(t));
  const pad = (n, l = 3) => String(n).padStart(l, '0');
  const STORE = /yes24|aladin|kyobo/;
  function label(u, second, first = '') {
    if (STORE.test(u)) return second && STORE.test(first) ? '다른 서점' : '책 구입';
    if (/padlet\.com/.test(u)) return '자료 보기';
    if (/drive\.google|docs\.google/.test(u)) return second ? '더 보기' : '자료 열기';
    if (/github\.io|pages\.dev|workers\.dev/.test(u)) return '바로 가기';
    return second ? '링크 2' : '열기';
  }
  const ext = u => `href="${esc(u)}" target="_blank" rel="noopener"`;
  const acts = it => (it.link ? `<a class="go" ${ext(it.link)} data-cursor="열기">${label(it.link)} ↗</a>` : '') +
    (it.link2 ? `<a class="go ghost" ${ext(it.link2)} data-cursor="열기">${label(it.link2, true, it.link)}</a>` : '');
  const tags = it => [it.target, it.type].filter(Boolean).map(t => `<span>${esc(t)}</span>`).join('');
  const charsHTML = s => [...s].map(c => c === ' ' ? ' ' : `<span class="ch"><span>${esc(c)}</span></span>`).join('');
  const wordsHTML = s => s.split(' ').map(w => `<span class="w"><span>${esc(w)}</span></span>`).join(' ');

  function people() {
    const set = new Set(['송치중', '정수훈', '김보은', '이재영', '차경호', '김수정', '한슬기', '김용천']);
    const bad = new Set(['미래엔', '조생탐', '일생탐', '동아출판', '한국사', '세계사', '사회', '강화도', '김성태']);
    const add = n => { n = n.replace(/\s*(쌤|선생님|외|모임|엮음|제작).*$/, '').trim(); if (/^[가-힣]{3}$/.test(n) && !bad.has(n)) set.add(n); };
    ITEMS.forEach(i => {
      [i.title, i.desc].forEach(s => {
        (s.match(/\(([^)]*)\)/g) || []).forEach(p => p.slice(1, -1).split(/[·,&]/).forEach(add));
        (s.match(/((?:[가-힣]{3}[·,]\s?)+[가-힣]{3})\s*선생님/g) || []).forEach(p => p.replace(/선생님/, '').split(/[·,]/).forEach(add));
      });
    });
    return [...set].sort((a, b) => a.localeCompare(b, 'ko'));
  }

  /* ---------------- motion infra ---------------- */
  function initLenis() {
    if (!anim || !window.Lenis) return;
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ST.update);
    G.ticker.add(t => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
  }
  let ctx = null;

  function darkWatch() {
    let raf = 0;
    const check = () => { raf = 0; const el = document.elementFromPoint(innerWidth / 2, innerHeight / 2); const d = el && el.closest('[data-dark]'); document.body.classList.toggle('on-dark', !!d); };
    const on = () => { if (!raf) raf = requestAnimationFrame(check); };
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); on();
    return on;
  }
  let refreshDark = () => {};

  function cursor() {
    const c = $('#cursor'), lab = c.querySelector('span'), pk = $('#peek'), pimg = pk.querySelector('img');
    if (matchMedia('(pointer:coarse)').matches) return;
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, px = x, py = y;
    addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; }, { passive: true });
    const loop = () => {
      cx += (x - cx) * 0.22; cy += (y - cy) * 0.22; px += (x - px) * 0.12; py += (y - py) * 0.12;
      c.style.transform = `translate(${cx}px,${cy}px)`; pk.style.left = px + 'px'; pk.style.top = py + 'px';
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener('mouseover', e => {
      const t = e.target.closest('[data-cursor],a,button,.row,.prow');
      if (t) { lab.textContent = t.dataset.cursor || (t.closest('.row') ? '열기' : t.closest('.prow') ? '입장' : '보기'); c.classList.add('big'); }
      const p = e.target.closest('[data-peek]');
      if (p && p.dataset.peek) { pimg.src = src(p.dataset.peek); pk.classList.add('on'); }
    });
    document.addEventListener('mouseout', e => {
      const t = e.target.closest('[data-cursor],a,button,.row,.prow');
      if (t && !t.contains(e.relatedTarget)) c.classList.remove('big');
      const p = e.target.closest('[data-peek]');
      if (p && !p.contains(e.relatedTarget)) pk.classList.remove('on');
    });
  }

  /* ---------------- chrome: nav, menu, search ---------------- */
  function chrome() {
    $('#hdnav').innerHTML = CATS.map(c => `<a href="#/c/${c.id}" data-nav="c${c.id}">${esc(tx('메뉴' + c.id + ' 이름', c.name))}</a>`).join('');
    $('#menuList').innerHTML = CATS.map(c => `<li><a href="#/c/${c.id}" ${c.peek ? `data-peek="${c.peek}"` : ''}><span class="n">0${c.id}</span><span class="t">${esc(tx('메뉴' + c.id + ' 이름', c.name))}</span><span class="c">${ITEMS.filter(i => i.cat === c.key).length} FILMS</span></a></li>`).join('');
    $('#menuCount').textContent = `ARCHIVE · ${ITEMS.length} FILMS`;
    $('#chips').innerHTML = CHIPS.map(k => `<button type="button" data-q="${esc(k)}">${esc(k)}</button>`).join('');

    const menu = $('#menu');
    let menuOpen = false;
    const setMenu = open => {
      menuOpen = open; document.body.classList.toggle('menu-open', open); menu.setAttribute('aria-hidden', !open);
      if (!G || reduce) { menu.style.visibility = open ? 'visible' : 'hidden'; menu.style.clipPath = open ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)'; return; }
      if (open) {
        G.set(menu, { visibility: 'visible' });
        G.to(menu, { clipPath: 'inset(0 0 0% 0)', duration: .8, ease: 'expo.inOut' });
        G.fromTo('.menu-list .t', { yPercent: 110 }, { yPercent: 0, duration: .9, stagger: .06, ease: 'expo.out', delay: .3 });
        lenis && lenis.stop();
      } else {
        G.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: .7, ease: 'expo.inOut', onComplete: () => G.set(menu, { visibility: 'hidden' }) });
        lenis && lenis.start();
      }
    };
    $('#openMenu').addEventListener('click', () => setMenu(!menuOpen));
    menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

    const sb = $('#search'), q = $('#q');
    const draw = () => {
      const v = q.value.trim();
      const list = v ? ITEMS.filter(i => match(i, v)) : [];
      $('#qcount').textContent = v ? `“${v}” — ${list.length} FILMS` : `${ITEMS.length} FILMS IN THE ARCHIVE`;
      $('#qres').innerHTML = list.slice(0, 80).map((it, i) => rowHTML(it, i + 1, true)).join('');
      if (anim && list.length) G.fromTo('#qres .row', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .02, ease: 'power3.out' });
    };
    let open = false;
    window.__openSearch = (val = '') => {
      open = true; q.value = val; draw(); sb.setAttribute('aria-hidden', 'false');
      if (!G || reduce) { sb.style.visibility = 'visible'; sb.style.clipPath = 'none'; }
      else { G.set(sb, { visibility: 'visible' }); G.to(sb, { clipPath: 'circle(150% at calc(100% - 120px) 40px)', duration: .9, ease: 'expo.inOut' }); }
      lenis && lenis.stop(); setTimeout(() => q.focus(), 300);
    };
    const close = () => {
      if (!open) return; open = false; sb.setAttribute('aria-hidden', 'true'); lenis && lenis.start();
      if (!G || reduce) { sb.style.visibility = 'hidden'; return; }
      G.to(sb, { clipPath: 'circle(0% at calc(100% - 120px) 40px)', duration: .7, ease: 'expo.inOut', onComplete: () => G.set(sb, { visibility: 'hidden' }) });
    };
    $('#openSearch').addEventListener('click', () => window.__openSearch());
    $('#closeSearch').addEventListener('click', close);
    q.addEventListener('input', draw);
    $('#chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { q.value = b.dataset.q; draw(); } });
    addEventListener('keydown', e => { if (e.key === 'Escape') { close(); if (menuOpen) setMenu(false); } if (e.key === '/' && !open && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); window.__openSearch(); } });
    sb.addEventListener('click', e => { if (e.target.closest('.row a')) close(); });
  }

  /* ---------------- row / ticket markup ---------------- */
  function rowHTML(it, n, showCat) {
    const c = catOf(it);
    const lead = it.img || c.id === 2 ? `<div class="row-lead"><span class="row-n">${pad(n)}</span><div class="row-cv" style="background:${SPINE[hashNum(it.title) % SPINE.length]}">${it.img ? `<img src="${esc(src(it.img))}" alt="" loading="lazy">` : ''}</div></div>`
      : `<span class="row-n">${c.id === 1 ? 'ADMIT ' : '№ '}${pad(n)}</span>`;
    return `<div class="row" ${it.img ? `data-peek="${esc(it.img)}"` : ''}>
      ${lead}
      <div><h3 class="row-t">${esc(it.title)}</h3>${it.desc ? `<p class="row-d">${esc(it.desc)}</p>` : ''}</div>
      <div class="row-m">${showCat ? `<span>${esc(c.name)}</span>` : ''}<span>${esc(it.sub)}</span>${it.target ? `<span>${esc(it.target)}</span>` : ''}${it.type ? `<span>${esc(it.type)}</span>` : ''}</div>
      <div class="row-a">${acts(it)}</div></div>`;
  }
  // Keep modified clicks native. Only the resource tickets tear, not the entrance pass.
  document.addEventListener('click', e => {
    const a = e.target.closest('.tk .row-a a.go[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const card = a.closest('.tk'); e.preventDefault();
    if (card.classList.contains('is-tearing')) return;
    const url = a.href; card.classList.add('is-tearing');
    const done = () => {
      // A blocked new tab must not swallow the resource link.
      let tab = null; try { tab = window.open('about:blank', '_blank'); } catch (_) {}
      if (tab) { tab.opener = null; tab.location.replace(url); } else { window.location.assign(url); }
      setTimeout(() => card.classList.remove('is-tearing'), 250);
    };
    setTimeout(done, 660);
  });

  function ticketHTML(it, n) {
    return `<article class="tk"><div class="tk-stub"><span>ADMIT ONE · ${pad(n)}</span></div>
      <div class="tk-body"><div class="tk-k"><span>${esc(it.sub)}</span><span>${esc(catOf(it).en)}</span></div>
      <h3>${esc(it.title)}</h3>${it.desc ? `<p>${esc(it.desc)}</p>` : ''}
      <div class="tk-foot"><div class="tags">${tags(it)}</div><div class="row-a">${acts(it)}</div></div></div></article>`;
  }

  /* ---------------- 史AI연구소: 시트의 중분류별로 방(ROOM)을 나눔. 한 편뿐인 방은 큰 간판 카드 ---------------- */
  function labHTML(lab) {
    const rooms = [...new Set(lab.map(i => i.sub || '기타'))].map(s => [s, lab.filter(i => (i.sub || '기타') === s)]);
    let k = 0;
    const card = (it, solo) => {
      const vid = /영상/.test(it.type), go = vid ? '보러 가기' : '입장하기';
      return `<a class="lab-card" ${ext(it.link)} data-cursor="${vid ? '재생' : '입장'}">
        <span class="lab-shot">${it.img ? `<img src="${esc(src(it.img))}" alt="${esc(it.title)} 화면" loading="lazy">` : `<span class="lab-ph">${esc(it.title)}</span>`}${solo ? '' : `<span class="lab-tag mono">${esc(it.type || 'LAB')}</span>`}</span>
        <span class="lab-meta"><span class="n mono">${solo ? 'NOW PLAYING' : 'NO. ' + pad(++k, 2)}</span><b>${esc(it.title)}</b><small>${esc(it.desc)}</small><span class="lab-go">${go} ↗</span></span></a>`;
    };
    return `<div class="lab-rooms">${rooms.map(([s, g], r) => `<div class="lab-room${g.length === 1 ? ' solo' : ''}">
      <div class="lab-rh"><span class="mono">ROOM ${pad(r + 1, 2)}</span><h3>${esc(s)}</h3><i></i><span class="mono">${g.length === 1 ? 'OPEN' : g.length + ' TITLES'}</span></div>
      ${g.length === 1 ? `<div class="lab-marquee">${card(g[0], true)}</div>` : `<div class="lab-cards">${g.map(it => card(it, false)).join('')}</div>`}
    </div>`).join('')}</div>`;
  }

  /* ---------------- HOME ---------------- */
  function home() {
    const n = ITEMS.length, crew = people();
    const books = ITEMS.filter(i => /^도서|도서$|도서·/.test(i.type) && i.type !== '도서 목록' || (i.img && /교과서/.test(i.cat)));
    const share = ITEMS.filter(i => /분과/.test(i.sub));
    const day = new Date().toISOString().slice(0, 10);
    const pick = share.map(i => [hashNum(i.title + day), i]).sort((a, b) => a[0] - b[0]).slice(0, 6).map(x => x[1]);
    const fresh = ITEMS.filter(i => /^자동 추가/.test(i.note)).sort((a, b) => (b.date + pad(b.no, 5)).localeCompare(a.date + pad(a.no, 5))).slice(0, 6);
    const lab = ITEMS.filter(i => catOf(i).id === 4);
    const s1 = ITEMS.map(i => i.title).filter((t, k) => k % 2 === 0).slice(0, 16), s2 = ITEMS.map(i => i.title).filter((t, k) => k % 2 === 1).slice(10, 26);
    const frames = (arr, off) => arr.map((t, k) => `<div class="frame"><small>${pad(k + off, 3)}</small>${esc(t)}</div>`).join('');
    const stmtRaw = '교과서 밖의 이야기를 *스크린으로* 꺼내는 선생님들. 영화, 예능, 뮤지컬, 게임, 사진, 독서로 만든 수업을 여기서 *모두* *상영합니다.*';
    const stmt = stmtRaw.split(' ').map(w => w.startsWith('*') ? `<span class="sw r">${esc(w.replace(/\*/g, ''))}</span>` : `<span class="sw">${esc(w)}</span>`).join(' ');
    const yr = new Date().getFullYear();
    const H = { n, crew, yr, tx, esc, CATS, ITEMS, pad, wordsHTML, charsHTML };

    app.innerHTML = `
    ${MY.heroHTML(H)}

    <section class="statement wrap sec" data-dark><p class="k">PROLOGUE</p><p class="stmt">${stmt}</p></section>

    <div class="strip" data-dark><div class="strip-row" id="sr1">${frames(s1, 1)}${frames(s1, 1)}</div><div class="strip-row alt" id="sr2">${frames(s2, 17)}${frames(s2, 17)}</div></div>

    <section class="wrap sec">
      <p class="k">BY THE NUMBERS</p>
      <div class="nums">
        <div class="num"><b data-count="${n}">0</b><span>편의 수업 자료</span><small>FILMS IN THE ARCHIVE</small></div>
        <div class="num"><b data-count="6">0</b><span>개의 분과</span><small>독서 · 영화 · 예능 · 뮤지컬 · 게임 · 사진</small></div>
        <div class="num"><b data-count="${crew.length}">0</b><span>명의 선생님</span><small>CAST & CREW</small></div>
      </div>
      <p class="k" style="margin-top:110px">PROGRAM — 상영관 안내</p>
      <h2 class="h2"><span class="line-mask"><span>오늘 어느 상영관에 들어가 볼까요<span class="r">?</span></span></span></h2>
      ${MY.progHTML(H)}
    </section>

    ${MY.lobbyHTML(H)}

    ${books.length ? `<section class="books" data-dark><div class="books-pin">
      <div class="wrap"><p class="k">SHELF — 미역이 쓰고 만든 책</p><h2 class="h2"><span class="line-mask"><span>책장에서 꺼낸 <span class="r">수업</span>들</span></span></h2></div>
      <div class="books-track">${books.map((b, k) => `<a class="bk" ${b.link ? ext(b.link) : ''} data-cursor="펼치기"><div class="bk-tilt"><div class="bk-3d"><div class="bk-face" style="background:${SPINE[k % SPINE.length]}">${b.img ? `<img src="${esc(src(b.img))}" alt="${esc(b.title)} 표지" loading="lazy">` : `<span>${esc(b.title)}</span>`}</div><div class="bk-spine"></div></div></div><span class="bk-n">VOL. ${pad(k + 1, 2)}</span><b>${esc(b.title.replace(/\s*\((책|책·영상 클립)\)\s*$/, ''))}</b><small>${esc(b.desc)}</small></a>`).join('')}</div>
    </div></section>` : ''}

    ${fresh.length ? `<section class="wrap sec"><p class="k">NEW RELEASE — 새로 들어온 자료</p><h2 class="h2"><span class="line-mask"><span>방금 <span class="r">개봉</span>했습니다</span></span></h2><div class="tix">${fresh.map((it, k) => ticketHTML(it, k + 1)).join('')}</div></section>` : ''}

    <section class="wrap sec" style="padding-top:${fresh.length ? 0 : 120}px">
      <p class="k">TODAY'S SCREENING — 오늘의 상영작</p>
      <h2 class="h2"><span class="line-mask"><span>분과 선생님들의 <span class="r">수업 나눔</span></span></span></h2>
      <div class="tix" id="today">${pick.map((it, k) => ticketHTML(it, k + 1)).join('')}</div>
    </section>

    ${lab.length ? `<section class="lab wrap sec" data-dark><div class="lab-grid"></div>
      <p class="k" style="position:relative">LAB — 04</p>
      <h2 class="h2"><span class="typed" data-type="${esc(tx('메뉴4 이름', '史AI연구소'))}">${esc(tx('메뉴4 이름', '史AI연구소'))}</span></h2>
      <p style="position:relative;color:var(--mute);font-size:18px;margin:18px 0 0">${esc(tx('메뉴4 소개', ''))}</p>
      ${labHTML(lab)}
    </section>` : ''}

    ${creditsHTML(crew, n)}`;

    if (!anim) { $$('.stmt .sw').forEach(w => w.style.opacity = 1); $$('[data-count]').forEach(b => b.textContent = b.dataset.count); return; }

    // hero scroll-out
    MY.homeMotion(G, ST);
    // statement word light
    G.to('.stmt .sw', { opacity: 1, stagger: .12, ease: 'none', scrollTrigger: { trigger: '.statement', start: 'top 75%', end: 'bottom 55%', scrub: true } });
    // marquee
    const m1 = G.to('#sr1', { xPercent: -50, duration: 70, ease: 'none', repeat: -1 });
    const m2 = G.fromTo('#sr2', { xPercent: -50 }, { xPercent: 0, duration: 80, ease: 'none', repeat: -1 });
    ST.create({ trigger: '.strip', start: 'top bottom', end: 'bottom top', onUpdate: s => { const v = Math.min(Math.abs(s.getVelocity()) / 250, 8); G.to([m1, m2], { timeScale: 1 + v, duration: .3, overwrite: true }); G.to([m1, m2], { timeScale: 1, duration: 1.2, delay: .3 }); } });
    // counters
    $$('[data-count]').forEach(b => { const o = { v: 0 }; G.to(o, { v: +b.dataset.count, duration: 2, ease: 'power3.out', onUpdate: () => b.textContent = Math.round(o.v), scrollTrigger: { trigger: b, start: 'top 85%' } }); });
    // line masks
    $$('.line-mask>span').forEach(s => G.from(s, { yPercent: 105, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: s.parentElement, start: 'top 88%' } }));
    // books horizontal
    const mm = G.matchMedia();
    mm.add('(min-width: 761px)', () => {
      const track = $('.books-track'); if (!track) return;
      const dist = () => track.scrollWidth - innerWidth + 40;
      G.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.books', start: 'top top', end: () => '+=' + dist(), pin: '.books-pin', scrub: 1, invalidateOnRefresh: true } });
      G.fromTo('.bk-tilt', { rotateY: -38, z: -80 }, { rotateY: 8, z: 0, ease: 'none', stagger: .05, scrollTrigger: { trigger: '.books', start: 'top top', end: () => '+=' + dist(), scrub: 1 } });
    });
    // Resource tickets stay level and readable throughout.
    // lab typing
    const ty = $('.typed');
    if (ty) { const full = ty.dataset.type; ty.textContent = ''; ST.create({ trigger: ty, start: 'top 85%', once: true, onEnter: () => { let i = 0; const iv = setInterval(() => { ty.textContent = full.slice(0, ++i); if (i >= full.length) clearInterval(iv); }, 110); } }); }
    $$('.lab-rh').forEach(h => G.from(h.children, { y: 24, opacity: 0, duration: .9, stagger: .06, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } }));
    // 연구소 카드는 기울이지 않고 아래에서 곧게 올라옵니다. 끝 값을 직접 적어 두어야 화면 크기가 바뀔 때도 삐뚤어진 채 멈추지 않습니다.
    $$('.lab-cards').forEach(c => G.fromTo(c.children, { y: 60, rotation: 0, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 1.1, stagger: .1, ease: 'expo.out', clearProps: 'transform', scrollTrigger: { trigger: c, start: 'top 85%' } }));
    $$('.lab-marquee').forEach(m => G.from(m, { y: 80, scale: .96, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: m, start: 'top 85%' } }));
    credits();
  }

  function heroIntro() {
    if (!anim || !$('.hero')) return;
    const tl = G.timeline();
    tl.from('.hero-word .ch>span', { yPercent: 110, duration: 1.4, stagger: .12, ease: 'expo.out' })
      .from('.hero-top span', { y: -20, opacity: 0, duration: .8, stagger: .08, ease: 'power3.out' }, '-=1.1')
      .from('.hero-sub .w>span', { yPercent: 110, duration: 1, stagger: .035, ease: 'expo.out' }, '-=1')
      .from('.badge', { scale: 0, rotate: -180, duration: 1.2, ease: 'expo.out' }, '-=1')
      .from('.scroll-hint', { opacity: 0, duration: .6 }, '-=.6');
    const waves = ['M0 200 C 240 260 480 140 720 200 S 1200 260 1440 200','M0 240 C 260 290 500 190 760 236 S 1220 290 1440 238','M0 160 C 220 210 470 110 700 160 S 1180 210 1440 158'];
    ['.kelp .k1','.kelp .k2','.kelp .k3'].forEach((s, i) => { const el = document.querySelector(s); if (el) G.to(el, { attr: { d: waves[i] }, duration: 3.2 + i * .9, ease: 'sine.inOut', yoyo: true, repeat: -1 }); });
  }

  /* ---------------- credits ---------------- */
  function creditsHTML(crew, n) {
    return `<section class="credits wrap" data-dark>
      <div class="credits-win"><div class="credits-roll" id="roll">
        <div class="cr-block"><div class="role">A MIYEOK PRODUCTION</div><div class="names">미디어와 역사수업실천모임 제작</div></div>
        <div class="cr-block"><div class="role">기획 · 자료</div><div class="names">송치중</div></div>
        <div class="cr-block"><div class="role">홈페이지</div><div class="names">이재영 · 정수훈 · 김보은</div></div>
        <div class="cr-block"><div class="role">출연 (가나다순)</div><div class="names">${crew.map(esc).join('<br>')}</div></div>
        <div class="cr-block"><div class="role">상영작</div><div class="names">${n}편의 수업 자료</div></div>
        <div class="cr-block"><div class="cr-title">미역</div><div class="role" style="margin-top:20px">THE END · 그리고 다음 수업으로</div></div>
      </div></div>
      <footer class="ft"><div><b style="color:var(--paper)">미역</b> · ${esc(tx('사이트 부제', ''))}<br>수업에 자유롭게 쓰시고, 출처를 남겨 주세요.</div>
        <div class="ft-links"><a href="#/about">모임 소개</a>${tx('패들렛 주소') ? `<a ${ext(tx('패들렛 주소'))}>연수 후기 남기기</a>` : ''}${tx('자료 올리기 주소') ? `<a ${ext(tx('자료 올리기 주소'))}>자료 올리기</a>` : tx('연락처') ? `<a href="mailto:${esc(tx('연락처'))}?subject=${encodeURIComponent('[미역 홈피] 자료 보내기')}">자료 보내기</a>` : ''}</div></footer>
    </section>`;
  }
  function credits() {
    const roll = $('#roll'); if (!roll) return;
    const win = roll.parentElement;
    if (!anim) { roll.style.position = 'static'; win.style.height = 'auto'; return; }
    const total = () => roll.offsetHeight + win.offsetHeight;
    const start = () => -win.offsetHeight * 0.62;
    const tw = G.fromTo(roll, { y: start }, { y: () => -total(), duration: () => (total() + start()) / 60, ease: 'none', repeat: -1, paused: true });
    ST.create({ trigger: win, start: 'top bottom', end: 'bottom top', onToggle: s => s.isActive ? tw.play() : tw.pause() });
  }

  /* ---------------- CATEGORY ---------------- */
  const state = { cat: 0, sub: '', q: '', tgt: '', type: '' };
  function category(id) {
    const c = CATS.find(x => x.id === id); if (!c) return home();
    if (window.ROOMS && MY.D === 'd') return ROOMS.hall(app, id);
    const all = ITEMS.filter(i => i.cat === c.key);
    const subs = [...new Set(all.map(i => i.sub || '기타'))];
    const types = [...new Set(all.map(i => i.type).filter(Boolean))];
    if (state.cat !== id) Object.assign(state, { cat: id, sub: '', q: '', tgt: '', type: '' });
    const nm = tx('메뉴' + id + ' 이름', c.name);
    app.innerHTML = `
      <section class="cat-hd wrap">
        <div class="no mono"><b>상영관 0${id}</b><span>${c.en}</span><span>${all.length} FILMS</span></div>
        <h1 class="cat-title" aria-label="${esc(nm)}">${charsHTML(nm)}</h1>
        <p class="cat-intro">${esc(tx('메뉴' + id + ' 소개', ''))}</p>
      </section>
      <div class="cat-bar wrap">
        <div class="tabs" id="tabs"></div>
        <div class="filters">
          <input id="lq" type="search" value="${esc(state.q)}" placeholder="이 상영관에서 찾기" aria-label="이 상영관에서 찾기">
          <select id="ltgt" aria-label="대상"><option value="">대상 전체</option><option value="중">중학교</option><option value="고">고등학교</option><option value="교사용">교사용</option></select>
          ${types.length > 1 ? `<select id="ltype" aria-label="자료 형태"><option value="">형태 전체</option>${types.map(t => `<option>${esc(t)}</option>`).join('')}</select>` : ''}
          <span class="cnt" id="cnt"></span>
        </div>
      </div>
      <section class="wrap" id="list" style="padding-bottom:120px"></section>
      ${creditsHTML(people(), ITEMS.length)}`;

    const tabs = $('#tabs');
    const tabList = [['', '전체', all.length], ...subs.map(s => [s, s, all.filter(i => (i.sub || '기타') === s).length])];
    tabs.innerHTML = `<i class="tab-ink"></i>` + tabList.map(([v, l, k]) => `<button type="button" data-sub="${esc(v)}">${esc(l)}<small>${k}</small></button>`).join('');
    const ink = $('.tab-ink', tabs);
    const moveInk = () => { const b = $$('button', tabs).find(x => x.dataset.sub === state.sub); $$('button', tabs).forEach(x => x.classList.toggle('on', x === b)); if (b) { ink.style.width = b.offsetWidth + 'px'; ink.style.transform = `translateX(${b.offsetLeft}px)`; } };

    let num = new Map(); all.forEach((it, k) => num.set(it, k + 1));
    const draw = (first) => {
      moveInk();
      const list = all.filter(i => (!state.sub || (i.sub || '기타') === state.sub) && match(i, state.q) && tgtOk(i, state.tgt) && (!state.type || i.type === state.type));
      $('#cnt').textContent = `${list.length} FILMS`;
      const el = $('#list');
      if (!list.length) { el.innerHTML = `<div class="empty">조건에 맞는 상영작이 없어요.</div>`; return; }
      const groups = state.sub || state.q || state.tgt || state.type ? [['', list]] : subs.map(s => [s, list.filter(i => (i.sub || '기타') === s)]).filter(g => g[1].length);
      el.innerHTML = groups.map(([s, g]) => `<div class="grp">${s ? `<div class="grp-h"><b>${esc(s)}</b><span>${g.length} FILMS</span></div>` : ''}<div class="rows">${g.map(it => rowHTML(it, num.get(it))).join('')}</div></div>`).join('');
      if (!anim) return;
      if (first) {
        ST.batch('#list .row', { start: 'top 92%', onEnter: b => G.fromTo(b, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .9, stagger: .05, ease: 'expo.out', overwrite: true }) });
        $$('#list .row').forEach(r => { if (r.getBoundingClientRect().top > innerHeight) G.set(r, { opacity: 0 }); });
        $$('.grp-h').forEach(h => G.from(h, { x: -30, opacity: 0, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 90%' } }));
      } else {
        G.fromTo($$('#list .row').slice(0, 30), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .02, ease: 'power3.out' });
        ST.refresh();
      }
    };
    tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; state.sub = b.dataset.sub; draw(); lenis ? lenis.scrollTo('#list', { offset: -160 }) : 0; });
    const lq = $('#lq'); lq.addEventListener('input', () => { state.q = lq.value; draw(); });
    const lt = $('#ltgt'); lt.value = state.tgt; lt.addEventListener('change', () => { state.tgt = lt.value; draw(); });
    const ly = $('#ltype'); if (ly) { ly.value = state.type; ly.addEventListener('change', () => { state.type = ly.value; draw(); }); }
    draw(true);
    addEventListener('resize', moveInk);
    if (anim) {
      G.from('.cat-title .ch>span', { yPercent: 110, duration: 1.3, stagger: .05, ease: 'expo.out', delay: .15 });
      G.from('.cat-hd .no span, .cat-hd .no b, .cat-intro', { y: 20, opacity: 0, duration: .9, stagger: .06, ease: 'power3.out', delay: .4 });
      G.to('.cat-title', { xPercent: -6, ease: 'none', scrollTrigger: { trigger: '.cat-hd', start: 'top top', end: 'bottom top', scrub: true } });
      credits();
    } else credits();
  }

  /* ---------------- ABOUT ---------------- */
  function about() {
    const divs = [['01', '독서'], ['02', '영화'], ['03', '예능'], ['04', '뮤지컬'], ['05', '게임'], ['06', '사진']];
    app.innerHTML = `<section class="wrap about-hd sec">
      <p class="k">ABOUT — 모임 소개</p>
      <h1 class="cat-title" aria-label="${esc(tx('사이트 부제', '미디어와 역사수업실천모임'))}" style="font-size:clamp(48px,8vw,130px)">${charsHTML('미디어와')}<br>${charsHTML('역사수업실천모임')}</h1>
      <p class="about-p">${esc(tx('모임 소개', ''))}</p>
      <p class="k" style="margin-top:90px">SIX STUDIOS — 분과</p>
      <div class="div-list">${divs.map(([a, b]) => `<div><span class="mono">${a}</span><b>${b} 분과</b></div>`).join('')}</div>
      <p class="k" style="margin-top:90px">CONTACT</p>
      <p class="about-p" style="margin-top:0">${tx('연락처') ? `<a href="mailto:${esc(tx('연락처'))}" style="text-decoration:underline;text-underline-offset:6px">${esc(tx('연락처'))}</a>` : ''}</p>
      ${tx('패들렛 주소') ? `<p style="margin-top:24px"><a class="go" ${ext(tx('패들렛 주소'))}>미역 패들렛 · 연수 후기 ↗</a></p>` : ''}
    </section>${creditsHTML(people(), ITEMS.length)}`;
    if (anim) {
      G.from('.cat-title .ch>span', { yPercent: 110, duration: 1.2, stagger: .03, ease: 'expo.out' });
      G.from('.div-list>div', { y: 40, opacity: 0, duration: .9, stagger: .07, ease: 'expo.out', scrollTrigger: { trigger: '.div-list', start: 'top 85%' } });
      credits();
    } else credits();
  }

  /* ---------------- router + shutter ---------------- */
  function routeOf() { return decodeURIComponent(location.hash.replace(/^#/, '')) || '/'; }
  function labelOf(h) {
    const m = h.match(/^\/c\/(\d)/);
    if (m) { const c = CATS.find(x => x.id === +m[1]); return c ? `<em>제${c.id}관 · ${c.en}</em>${esc(tx('메뉴' + c.id + ' 이름', c.name))}` : ''; }
    if (h.startsWith('/about')) return '<em>ABOUT</em>미역';
    if (h.startsWith('/lobby')) return '<em>LOBBY</em>상영관 로비';
    return '<em>MIYEOK CINEMATHEQUE</em>미역';
  }
  function render(h) {
    if (ctx) { ctx.revert(); ctx = null; }
    let m;
    $$('.hd-nav a').forEach(a => a.classList.toggle('on', h.startsWith('/c/' + (a.dataset.nav || '').slice(1))));
    let page;
    if ((m = h.match(/^\/c\/(\d)/))) { const id = +m[1]; page = () => category(id); }
    else if (h.startsWith('/lobby') && window.ROOMS && MY.D === 'd') page = () => { app.innerHTML = ROOMS.lobbyHTML(); };
    else if (h.startsWith('/about')) page = about;
    else { page = home; if ((m = h.match(/^\/s\/(.*)$/))) { const qv = m[1]; setTimeout(() => window.__openSearch(qv), 400); } }
    document.body.classList.toggle('in-room', !!window.ROOMS && MY.D === 'd' && /^\/c\/\d/.test(h));
    document.body.classList.toggle('in-lobby', !!window.ROOMS && MY.D === 'd' && h.startsWith('/lobby'));
    if (G) ctx = G.context(page); else page();
    if (lenis) lenis.scrollTo(0, { immediate: true }); else scrollTo(0, 0);
    if (window.ROOMS) {  ROOMS.mountLobby(); if (h.startsWith('/lobby')) [900, 1900].forEach(t => setTimeout(() => refreshDark(), t)); }
    if (ST) requestAnimationFrame(() => ST.refresh());
    refreshDark();
  }
  let busy = false, firstRoute = true;
  function route() {
    const h = routeOf();
    if (firstRoute || !anim) { render(h); if (firstRoute) { firstRoute = false; } return; }
    if (busy) return; busy = true;
    if (window.ROOMS && MY.D === 'd' && /^\/c\/\d/.test(h)) { ROOMS.transition(() => render(h), () => { busy = false; }); return; }
    if (MY.transition) { MY.transition(G, labelOf(h), () => { render(h); if (h === '/' || h.startsWith('/s/')) ctx && ctx.add(() => MY.heroIntro(G)); }, () => { busy = false; }); return; }
    const sh = $('#shutter'); sh.querySelector('.shutter-label').innerHTML = labelOf(h);
    G.timeline({ onComplete: () => { busy = false; } })
      .fromTo(sh, { yPercent: 100 }, { yPercent: 0, duration: .65, ease: 'expo.inOut' })
      .from('.shutter-label', { yPercent: 40, opacity: 0, duration: .5, ease: 'power3.out' }, '-=.25')
      .add(() => { render(h); if (h === '/' || h.startsWith('/s/')) ctx && ctx.add(() => MY.heroIntro(G)); }, '+=.15')
      .to(sh, { yPercent: -100, duration: .75, ease: 'expo.inOut' })
      .set(sh, { yPercent: 100 });
  }

  /* ---------------- boot ---------------- */
  function leader() {
    const L = $('#leader');
    if (!anim || sessionStorage.getItem('miyeok-leader')) { document.body.classList.remove('is-loading'); return Promise.resolve(); }
    sessionStorage.setItem('miyeok-leader', '1');
    return new Promise(res => {
      const num = $('.leader-num', L), sw = $('.leader-sweep', L);
      const tl = G.timeline({ onComplete: res });
      ['3', '2', '1'].forEach(n => {
        tl.add(() => { num.textContent = n; })
          .fromTo(sw, { '--a': '0deg' }, { '--a': '360deg', duration: .5, ease: 'none' })
          .fromTo(num, { scale: 1.15, opacity: .4 }, { scale: 1, opacity: 1, duration: .5, ease: 'power2.out' }, '<');
      });
      tl.to(L, { yPercent: -100, duration: .9, ease: 'expo.inOut' })
        .add(() => document.body.classList.remove('is-loading'), '-=.5');
    });
  }

  (async function boot() {
    const lead = MY.intro(G, anim);
    await load();
    initLenis();
    if (window.ROOMS) ROOMS.init({ items: ITEMS, cats: CATS, name: c => tx('메뉴' + c.id + ' 이름', c.name) });
    chrome();
    cursor();
    refreshDark = darkWatch();
    addEventListener('hashchange', route);
    await lead;
    route();
    if ((routeOf() === '/' || routeOf().startsWith('/s/')) && ctx) ctx.add(() => MY.heroIntro(G));
    document.body.classList.remove('is-loading');
  })();
})();
