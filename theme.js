/* 미역 극장 — 시안 4종 (A 막이 오르는 극장 / B 매표소 / C 네온 간판 / D 미역 벨벳 극장 = A+B) */
(function () {
  'use strict';
  const D = document.documentElement.dataset.d || 'd';
  try { localStorage.setItem('miyeok-design2', D); } catch (e) {}
  const NAMES = { a: '막이 오르는 극장', b: '매표소', c: '네온 간판', d: '벨벳 극장' };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* 시안 고르기 막대 */
  const bar = document.createElement('div');
  bar.className = 'pick';
  bar.innerHTML = `<span class="pick-k">시안 고르기</span>` + ['a', 'b', 'c', 'd'].map(k => `<a href="?d=${k}" data-k="${k}" class="${k === D ? 'on' : ''}"><b>${k.toUpperCase()}</b><span>${NAMES[k]}</span></a>`).join('');
  document.body.appendChild(bar);
  bar.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return; e.preventDefault();
    const k = a.dataset.k; if (k === D) return;
    try { localStorage.setItem('miyeok-design2', k); sessionStorage.removeItem('miyeok-intro-' + k); } catch (err) {}
    location.href = location.pathname + '?d=' + k + location.hash;
  });

  /* 시안 D: 세리프 글꼴 + 조명 스위치(낮/밤). 밤에는 밝은 구간이 어두워지고 네온이 켜집니다. */
  if (D === 'd') {
    const fl = document.createElement('link');
    fl.rel = 'stylesheet';
    fl.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@500;700;900&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&display=swap';
    document.head.appendChild(fl);
    const setMode = m => { document.documentElement.dataset.mode = m; try { localStorage.setItem('miyeok-mode', m); } catch (e) {} const b = $('#lamp'); if (b) { b.setAttribute('aria-pressed', m === 'night'); b.querySelector('b').textContent = m === 'night' ? '네온' : '조명'; } };
    const act = $('.hd-act');
    if (act) {
      const b = document.createElement('button');
      b.className = 'hd-btn lamp'; b.id = 'lamp'; b.type = 'button'; b.dataset.cursor = '조명';
      b.setAttribute('aria-label', '낮·밤 조명 바꾸기');
      b.innerHTML = '<i class="lamp-ico" aria-hidden="true"></i><b></b>';
      act.prepend(b);
      b.addEventListener('click', () => setMode(document.documentElement.dataset.mode === 'night' ? 'day' : 'night'));
      setMode(document.documentElement.dataset.mode === 'night' ? 'night' : 'day');
    }
  }

  /* ---------- 첫 화면 ---------- */
  function bulbs(nx, ny) {
    let h = '', i = 0;
    const add = (l, t) => { h += `<i style="left:${l.toFixed(2)}%;top:${t.toFixed(2)}%;animation-delay:${(i * 0.07).toFixed(2)}s;--k:${i++}"></i>`; };
    for (let k = 0; k < nx; k++) add(k / nx * 100, 0);
    for (let k = 0; k < ny; k++) add(100, k / ny * 100);
    for (let k = 0; k < nx; k++) add(100 - k / nx * 100, 100);
    for (let k = 0; k < ny; k++) add(0, 100 - k / ny * 100);
    return `<div class="bulbs" aria-hidden="true">${h}</div>`;
  }
  const POSTERS = ['p1.jpg', 'p2.png', 'p3.jpg', 'p4.jpg', 'p5.jpg', 'p6.png'];
  const REEL = ['/posters/p1.jpg', '/covers/movie-korea.webp', '/posters/p3.jpg', '/covers/josaengtam.jpg', '/posters/p5.jpg', '/covers/movie-world.webp'];

  /* 모임이 실제로 연 연수 포스터 */
  function lobbyHTML(H) {
    const { tx, esc } = H;
    const pad = tx('패들렛 주소');
    const k = D === 'a' ? '로비에 걸린 포스터' : D === 'b' ? '매표소 게시판' : D === 'd' ? 'LOBBY GALLERY — 로비 갤러리' : '극장 앞 진열창';
    return `<section class="lobby wrap sec" ${D === 'b' || D === 'd' ? '' : 'data-dark'}>
      <p class="k">${k}</p>
      <h2 class="h2"><span class="line-mask"><span>미역이 실제로 열어 온</span></span><span class="line-mask"><span><span class="r">연수</span>들</span></span></h2>
      <div class="lobby-row">${POSTERS.map(p => `<figure class="lp"><img src="/posters/${p}" alt="미역 연수 안내 포스터" loading="lazy"></figure>`).join('')}</div>
      ${pad ? `<p class="lobby-f"><a class="go ghost" href="${esc(pad)}" target="_blank" rel="noopener">연수 후기 보기 ↗</a></p>` : ''}
    </section>`;
  }

  const letters = (s, esc) => [...s].map(c => c === ' ' ? '<i class="sp"></i>' : `<i>${esc(c)}</i>`).join('');

  function heroHTML(H) {
    const { n, tx, esc, charsHTML, pad } = H;
    const line1 = tx('홈 첫 문장', '영화, 예능, 뮤지컬, 게임, 사진, 독서로 배우는 역사 수업');
    const line2 = tx('홈 둘째 문장', '');
    const sub = tx('사이트 부제', '미디어와 역사수업실천모임');
    const now = new Date();
    const date = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;

    if (D === 'b') return `
    <section class="hero heroB">
      <div class="hb-top mono"><span>BOX OFFICE · 매표소</span><span>${esc(sub)}</span><span>${date} 상영</span></div>
      <div class="hb-stage"><div class="bigtk">
        <div class="bigtk-main">
          <div class="bigtk-k mono"><span>ADMIT ONE</span><span>입 장 권</span><span>MIYEOK CINEMA</span></div>
          <h1 class="bigtk-t" aria-label="미역 극장">${charsHTML('미역 극장')}</h1>
          <p class="bigtk-s">${esc(line1)}</p>
          <div class="bigtk-covers" aria-hidden="true"><img src="/covers/movie-korea.webp" alt=""><img src="/covers/josaengtam.jpg" alt=""><img src="/covers/movie-world.webp" alt=""></div>
          <div class="bigtk-meta"><div><small>상영작</small><b>${n}편</b></div><div><small>상영관</small><b>5관</b></div><div><small>좌석</small><b>자유석</b></div><div><small>관람료</small><b>무료</b></div></div>
        </div>
        <div class="bigtk-stub"><span class="mono">No. ${now.getFullYear()}-${pad(n)}</span><div class="barcode"></div><b>입 장</b><span class="mono">ADMIT ONE</span></div>
      </div></div>
      <div class="hb-bot"><p>${esc(line2)}</p><div class="scroll-hint mono"><i></i>SCROLL</div></div>
    </section>`;

    if (D === 'c') return `
    <section class="hero heroC" data-dark>
      <div class="brick"></div>
      <div class="hc-top mono"><span>MIYEOK CINEMA</span><span>${esc(sub)}</span><span>OPEN 24H</span></div>
      <div class="neon-box">
        <span class="neon-open mono">● OPEN</span>
        <h1 class="neon" aria-label="미역 극장"><span class="n1">미역</span><span class="n2">극장</span></h1>
        <span class="neon-arrow mono">NOW SHOWING ➜</span>
      </div>
      <div class="lboard" aria-label="오늘의 상영">
        <div class="lb-row">${letters('TODAY · NOW SHOWING', esc)}</div>
        <div class="lb-row big">${letters('영화 예능 뮤지컬 게임 사진 독서', esc)}</div>
        <div class="lb-row">${letters(`${n}편 절찬 상영 중 · 전석 무료`, esc)}</div>
      </div>
      <div class="scroll-hint mono"><i></i>SCROLL</div>
    </section>`;

    return `
    <section class="hero heroA${D === 'd' ? ' heroD' : ''}" data-dark>${D === 'd' ? '<div class="dneon" aria-hidden="true"><span class="dn-dot"></span><span class="dn-t">NOW SHOWING</span><span class="dn-k">상영 중</span></div>' : ''}
      <div class="sbeam sb-l"></div><div class="sbeam sb-r"></div><div class="spot"></div>
      <div class="drape drape-l"></div><div class="drape drape-r"></div><div class="pelmet"></div>
      <div class="msign"><div class="reel" aria-hidden="true">${REEL.map((u, i) => `<img src="${u}" alt="" style="animation-delay:${i * 5}s">`).join('')}</div>${bulbs(22, 9)}
        <p class="ms-k mono">MIYEOK CINEMA PRESENTS</p>
        <h1 class="ms-t" aria-label="미역 극장">${charsHTML('미역 극장')}</h1>
        <p class="ms-s">${esc(line1)}</p>
        <div class="ms-now"><span class="mono">NOW SHOWING</span><b>${n}</b><span>편 절찬 상영 중</span></div>
      </div>
      <div class="floor"></div>
      <div class="scroll-hint mono"><i></i>SCROLL</div>${D === 'd' ? '<button class="d-replay" type="button" data-cursor="다시"><i aria-hidden="true"></i>인트로 다시 보기</button>' : ''}
    </section>`;
  }

  /* ---------- 상영관 안내 ---------- */
  function progHTML(H) {
    const { tx, esc, CATS, ITEMS, crew, pad } = H;
    const cnt = c => ITEMS.filter(i => i.cat === c.key).length;
    const nm = c => tx('메뉴' + c.id + ' 이름', c.name);
    const intro = c => tx('메뉴' + c.id + ' 소개', '');

    if (D === 'b') {
      const flaps = s => [...s].map(ch => `<i class="flap" data-ch="${esc(ch)}">${esc(ch)}</i>`).join('');
      const w = Math.max(...CATS.map(c => [...nm(c)].length));
      return `<div class="board"><div class="board-h mono"><span>관</span><span>상영 프로그램</span><span>편수</span><span>상태</span></div>
        ${CATS.map(c => `<a class="brow" href="#/c/${c.id}" aria-label="${esc(nm(c))} ${cnt(c)}편"><span class="flap-g">${flaps('0' + c.id)}</span><span class="flap-g">${flaps([...nm(c)].concat(Array(w).fill(' ')).slice(0, w).join(''))}</span><span class="flap-g">${flaps(pad(cnt(c)))}</span><span class="b-st"><i></i>상영 중</span></a>`).join('')}
        <p class="board-f mono">줄을 누르면 상영관으로 입장합니다</p></div>`;
    }
    if (D === 'c') {
      return `<div class="posters">${CATS.map((c, k) => `<a class="poster" href="#/c/${c.id}" ${c.peek ? `style="--img:url(/${c.peek})"` : ''} data-cursor="입장">
        <span class="po-top mono"><span>제${c.id}관</span><span>${c.en}</span></span>
        <span class="po-t">${esc(nm(c))}</span>
        <span class="po-d">${esc(intro(c))}</span>
        <span class="po-credit">${esc((crew || []).slice(k * 8, k * 8 + 8).join('  '))}</span>
        <span class="po-b mono"><b>${cnt(c)}편</b> 절찬 상영 중</span></a>`).join('')}</div>`;
    }
    return `<div class="prog">${CATS.map(c => `<a class="prow" href="#/c/${c.id}" ${c.peek ? `data-peek="${c.peek}"` : ''}><span class="pn">제${c.id}관 / ${c.en}</span><span class="pt">${esc(nm(c))}</span><span class="pd">${esc(intro(c))}<span class="pc">${cnt(c)}편 상영 중</span></span><span class="pa">→</span></a>`).join('')}</div>`;
  }

  /* ---------- 움직임 ---------- */
  function flapRun() {
    const pool = '가나다라마바사아자차카타파하영화예능독서0123456789';
    $$('.board .flap').forEach((el, i) => {
      const fin = el.dataset.ch; if (fin === ' ') return;
      let t = 0; const total = 7 + (i % 13);
      const iv = setInterval(() => { t++; el.textContent = t >= total ? fin : pool[Math.floor(Math.random() * pool.length)]; if (t >= total) clearInterval(iv); }, 55);
    });
  }

  function homeMotion(G, ST) {
    const sc = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
    if (document.querySelector('.lobby-row')) G.from('.lp', { y: 70, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.lobby-row', start: 'top 86%' } });
    if (D === 'a' || D === 'd') {
      const hero = $('.heroA');
      hero.addEventListener('mousemove', e => { const r = hero.getBoundingClientRect(); hero.style.setProperty('--mx', (e.clientX - r.left) + 'px'); hero.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
      G.to('.msign', { scale: .86, yPercent: -8, opacity: .25, ease: 'none', scrollTrigger: sc });
      G.to('.drape-l', { xPercent: -45, ease: 'none', scrollTrigger: sc });
      G.to('.drape-r', { xPercent: 45, ease: 'none', scrollTrigger: sc });
      G.from('.prow', { y: 60, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.prog', start: 'top 80%' } });
    } else if (D === 'b') {
      G.to('.bigtk', { rotate: -7, yPercent: -14, scale: .92, ease: 'none', scrollTrigger: sc });
      G.to('.bigtk-stub', { x: 46, rotate: 5, ease: 'none', scrollTrigger: sc });
      G.from('.brow', { y: 30, opacity: 0, duration: .7, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: '.board', start: 'top 82%' } });
      ST.create({ trigger: '.board', start: 'top 80%', once: true, onEnter: flapRun });
    } else {
      G.to('.neon-box', { yPercent: -18, scale: .9, opacity: .3, ease: 'none', scrollTrigger: sc });
      G.to('.lboard', { yPercent: -40, ease: 'none', scrollTrigger: sc });
      G.set('.poster', { transition: 'none' });
      G.from('.poster', { y: 140, rotate: i => (i % 2 ? 5 : -5), opacity: 0, duration: 1.1, stagger: .09, ease: 'expo.out', scrollTrigger: { trigger: '.posters', start: 'top 85%' }, onComplete: () => G.set('.poster', { clearProps: 'transform,opacity,transition' }) });
    }
  }

  /* 시안 D: 첫 화면에 3D 벨벳 커튼·밸런스·금색 끈을 늘 걸어 둠 (인트로를 이미 본 뒤에도) */
  function mountD(G) {
    if (D !== 'd' || !G || matchMedia('(prefers-reduced-motion: reduce)').matches || document.getElementById('dstage') || !document.querySelector('.heroD')) return;
    import('/stage-d.js').then(m => m.run(G, () => {}, { mounted: true })).catch(err => console.warn('커튼을 걸지 못했습니다', err));
  }

  /* 인트로 다시 보기: 걸려 있던 커튼을 내리고 입장권부터 다시 */
  function replayD(G) {
    const old = document.getElementById('dstage'); if (old) old.remove();
    if (window.lenis && window.lenis.scrollTo) window.lenis.scrollTo(0, { immediate: true }); else scrollTo(0, 0);
    import('/stage-d.js').then(m => m.run(G, () => {})).catch(err => console.warn('인트로를 다시 열지 못했습니다', err));
  }

  /* 시안 D 간판 제목: 그라데이션을 단어 전체에 잇고, 테두리를 도는 전구 불빛 반대쪽으로 그림자가 움직임 */
  let lightRAF = 0;
  function titleLight() {
    const title = $('.heroD .ms-t'); if (!title) return;
    const fit = () => {
      const tr = title.getBoundingClientRect();
      title.querySelectorAll('.ch>span').forEach(s => { const r = s.getBoundingClientRect(); s.style.setProperty('--gw', tr.width + 'px'); s.style.setProperty('--gx', -(r.left - tr.left) + 'px'); });
    };
    fit(); setTimeout(fit, 1600); if (document.fonts) document.fonts.ready.then(fit);
    addEventListener('resize', fit);
    /* 그림자 없음: 글자 위로 천천히 지나가는 빛 반사만(CSS dSheen) */
  }

  function heroIntro(G) {
    mountD(G);
    if (D === 'd') titleLight();
    const rb = $('.d-replay');
    if (rb && !rb.dataset.on) { rb.dataset.on = '1'; rb.addEventListener('click', () => replayD(G)); }
    if (D === 'a' || D === 'd') {
      G.timeline()
        .from('.msign', { scale: .88, opacity: 0, duration: 1.2, ease: 'expo.out' })
        .from('.ms-t .ch>span', { yPercent: 110, duration: 1.2, stagger: .08, ease: 'expo.out' }, '-=.9')
        .from('.ms-k,.ms-s,.ms-now', { y: 22, opacity: 0, duration: .8, stagger: .1, ease: 'power3.out' }, '-=.8')
        .from('.sbeam', { opacity: 0, duration: 1.4 }, '-=1.2');
    } else if (D === 'b') {
      G.timeline()
        .from('.bigtk', { yPercent: -140, rotate: -9, duration: 1.4, ease: 'expo.out' })
        .from('.bigtk-t .ch>span', { yPercent: 110, duration: 1, stagger: .06, ease: 'expo.out' }, '-=.8')
        .from('.bigtk-meta>div', { y: 16, opacity: 0, duration: .6, stagger: .07 }, '-=.6')
        .from('.bigtk-stub', { x: 60, rotate: 8, opacity: 0, duration: .9, ease: 'expo.out' }, '-=.9')
        .from('.hb-top span,.hb-bot>*', { opacity: 0, y: 10, duration: .6, stagger: .06 }, '-=.6');
    } else {
      G.timeline()
        .fromTo('.neon-box', { opacity: 0 }, { opacity: 1, duration: .07, repeat: 7, yoyo: true, ease: 'steps(1)' })
        .set('.neon-box', { opacity: 1 })
        .from('.lboard', { y: 40, opacity: 0, duration: .8, ease: 'expo.out' }, '-=.1')
        .from('.lboard i:not(.sp)', { rotateX: -90, opacity: 0, duration: .45, stagger: .012, ease: 'power2.out' }, '-=.5')
        .from('.hc-top span', { opacity: 0, y: -10, duration: .6, stagger: .08 }, '-=.8');
    }
  }

  /* 처음 들어올 때 */
  function intro(G, anim) {
    const cur = $('#curtain'), lead = $('#leader');
    const done = () => document.body.classList.remove('is-loading');
    const hide = () => { if (cur) cur.style.display = 'none'; if (lead) lead.classList.add('gone'); };
    const key = 'miyeok-intro-' + D;
    let seen = false; try { seen = !!sessionStorage.getItem(key); sessionStorage.setItem(key, '1'); } catch (e) {}
    if (!anim || seen || D === 'b') { hide(); done(); return Promise.resolve(); }
    /* 시안 D: 입장권을 찢으면 3D 벨벳 커튼이 열리고 스포트라이트가 켜짐 (stage-d.js, 처음 한 번만 불러옴) */
    if (D === 'd') {
      hide();
      return import('/stage-d.js').then(m => m.run(G, done)).catch(err => { console.warn('시안 D 인트로를 건너뜁니다', err); const s = document.getElementById('dstage'); if (s) s.remove(); done(); });
    }
    if (D === 'a') return new Promise(res => {
      lead.classList.add('gone');
      G.timeline({ onComplete: () => { cur.style.display = 'none'; } })
        .from('#curSign', { scale: .82, opacity: 0, duration: .9, ease: 'expo.out' })
        .to('#curSign', { opacity: 0, duration: .35 }, '+=.8')
        .add(() => { done(); res(); })
        .to('.cur-l', { xPercent: -102, duration: 1.7, ease: 'power3.inOut' }, '+=.15')
        .to('.cur-r', { xPercent: 102, duration: 1.7, ease: 'power3.inOut' }, '<')
        .to('.valance', { yPercent: -110, duration: 1, ease: 'power3.in' }, '<+.3');
    });
    return new Promise(res => {
      cur.style.display = 'none';
      const num = $('.leader-num', lead), sw = $('.leader-sweep', lead);
      const tl = G.timeline({ onComplete: () => { lead.classList.add('gone'); done(); } });
      ['3', '2', '1'].forEach(n => {
        tl.add(() => { num.textContent = n; })
          .fromTo(sw, { '--a': '0deg' }, { '--a': '360deg', duration: .45, ease: 'none' })
          .fromTo(num, { scale: 1.15, opacity: .4 }, { scale: 1, opacity: 1, duration: .45, ease: 'power2.out' }, '<');
      });
      tl.add(() => res()).to(lead, { yPercent: -100, duration: .9, ease: 'expo.inOut' }, '+=.1');
    });
  }

  /* 화면 사이: 시안 A는 막이 닫혔다 열림 */
  function transitionA(G, labelHTML, mid, end) {
    const cur = $('#curtain'), sign = $('#curSign');
    cur.style.display = 'block';
    $('.cur-t', sign).innerHTML = labelHTML; $('.cur-s', sign).textContent = ''; $('.cur-k', sign).textContent = '';
    G.timeline({ onComplete: () => { cur.style.display = 'none'; end(); } })
      .set('.valance', { yPercent: -110 }).set(sign, { opacity: 0 })
      .fromTo('.cur-l', { xPercent: -102 }, { xPercent: 0, duration: .75, ease: 'power3.inOut' })
      .fromTo('.cur-r', { xPercent: 102 }, { xPercent: 0, duration: .75, ease: 'power3.inOut' }, '<')
      .fromTo(sign, { opacity: 0, scale: .92 }, { opacity: 1, scale: 1, duration: .35, ease: 'power3.out' }, '-=.15')
      .add(mid, '+=.3')
      .to(sign, { opacity: 0, duration: .25 }, '+=.2')
      .to('.cur-l', { xPercent: -102, duration: 1, ease: 'power3.inOut' })
      .to('.cur-r', { xPercent: 102, duration: 1, ease: 'power3.inOut' }, '<');
  }

  /* D: 오프닝과 똑같은 3D 벨벳 커튼으로 넘김. WebGL이 안 되면 기존 커튼 */
  function transitionD(G, labelHTML, mid, end) {
    import('/stage-d.js').then(m => m.curtainTransition(G, labelHTML, mid, end)).catch(() => transitionA(G, labelHTML, mid, end));
  }

  window.MY = { D, heroHTML, progHTML, lobbyHTML, homeMotion, heroIntro, intro, transition: D === 'd' ? transitionD : D === 'a' ? transitionA : null };
})();
