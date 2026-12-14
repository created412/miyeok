/* 시안 D 인트로 — 입장권을 찢으면 → 미역색 3D 벨벳 커튼(Three.js)이 사선으로 걷히고 → 스포트라이트가 "촥" 켜집니다.
   theme.js의 intro()가 처음 들어올 때 한 번만 불러옵니다(같은 창에서 다시 들어오면 건너뜀).
   색: 커튼 PANTONE 574 C(#4E5B31) · 주름 그림자 #1E2512 · 벨벳 광택 #8A9A4E · 앤티크 골드 #C9A45C
   WebGL이 안 되는 기기에서는 같은 순서를 CSS 커튼으로 보여 줍니다. */
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

const VERT = `
uniform float uP, uT, uA, uSide, uMot, uMAmt, uTie;
uniform vec2 uMouse;
varying vec3 vN; varying vec2 vW; varying float vS, vY, vPh, vZ;
const float PI = 3.14159265;
void main(){
  float s = uSide < 0.0 ? uv.x : 1.0 - uv.x;          /* 0 = 바깥 가장자리, 1 = 가운데 */
  float y = uv.y;                                      /* 0 = 바닥, 1 = 위 */
  float h = 0.36;                                      /* 금색 끈(타이백) 높이 */
  float e;
  float tw = mix(0.215, 0.15, uTie);                   /* 끈이 조일수록 허리가 잘록해짐 */
  if (y >= h) { float t = (1.0 - y) / (1.0 - h); e = mix(0.30, tw, pow(t, 1.25)); }
  else { float t = (h - y) / h; e = mix(tw, 0.25, t * t); }
  float p = clamp(uP * 1.2 - (1.0 - y) * 0.2, 0.0, 1.0); /* 위가 먼저, 아래가 늦게 따라오며 출렁 */
  float sc = mix(1.0, e, p);
  float halfW = uA + 0.03;
  float d = -uSide;
  float xo = uSide < 0.0 ? -uA : uA;
  float k = 11.0;
  float ph = s * k * 2.0 * PI + (uSide < 0.0 ? 0.0 : 1.7);
  float ph2 = ph * 0.43 + 1.3 + y * 0.8;               /* 크고 작은 주름이 섞여 불규칙하게 */
  float gather = p * (0.45 + 0.55 * uTie) * exp(-pow((y - h) / 0.07, 2.0));
  float amp = 0.024 / sqrt(sc) * (1.0 + 1.3 * gather) * (0.82 + 0.3 * sin(s * 9.7 + uSide * 2.0));
  float sway = sin(uT * 2.3 + y * 5.0 + s * 4.0) * uMot;
  float x = xo + d * s * sc * halfW + d * sway * 0.025 * s * (1.0 - y * 0.6);
  float yw = -1.0 + y * 2.06;
  float zn = 0.72 * sin(ph) + 0.28 * sin(ph2);
  float z = amp * zn;
  vec2 wp = vec2(x, yw);
  float md = distance(wp, uMouse);
  float mf = exp(-md * md * 9.0) * uMAmt * (1.0 - p);
  x += mf * 0.028 * sin(uT * 2.6 + ph * 0.35);
  float dzds = amp * k * 2.0 * PI * (0.72 * cos(ph) + 0.28 * 0.43 * cos(ph2));
  float slope = dzds / (d * sc * halfW);
  vN = normalize(vec3(-slope, -0.35 * gather * sin(ph) + 0.06 * cos(ph2), 1.0));
  vW = vec2(x, yw); vS = s; vY = y; vPh = ph; vZ = zn;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(x, yw, z, 1.0);
}`;

const FRAG = `
uniform vec3 cB, cD, cS;
uniform sampler2D tDet;
uniform float uDim, uSpot, uPre, uA, uSide, uTieF;
varying vec3 vN; varying vec2 vW; varying float vS, vY, vPh, vZ;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec3 n = normalize(vN);
  vec3 L = normalize(vec3(0.25, 0.55, 0.8));
  float dif = max(dot(n, L), 0.0);
  float ndv = clamp(n.z, 0.0, 1.0);
  float sheen = pow(1.0 - ndv, 2.4);                    /* 벨벳: 비스듬한 면에서 결이 빛남 */
  float ao = smoothstep(-1.0, 0.9, vZ);                 /* 깊은 골은 어둡게 */
  vec3 base = mix(cD * 0.7, cB * 1.08, ao);
  vec3 col = base * (0.32 + 0.78 * dif);
  col += mix(cB, cS, 0.65) * sheen * (0.4 + 0.6 * dif) * 1.25;
  col *= 0.9 + 0.25 * exp(-pow((vW.y - 0.35) / 0.9, 2.0));
  float det = texture2D(tDet, vec2(vS * 9.0, vY * 2.2)).r;
  col *= 0.78 + 0.46 * det;
  float crease = exp(-pow((vY - 0.36) / 0.014, 2.0));      /* 끈이 조인 자리: 천이 접혀 들어간 그늘 */
  float bulge = exp(-pow((abs(vY - 0.36) - 0.035) / 0.02, 2.0));
  col *= 1.0 - 0.45 * uTieF * crease;
  col += cS * 0.12 * uTieF * bulge * sheen;
  col *= mix(0.42, 1.0, smoothstep(0.0, 0.3, vY)) * mix(1.0, 0.6, smoothstep(0.8, 1.0, vY));
  vec3 warm = vec3(0.98, 0.88, 0.64);
  vec2 pc = (vW - vec2(0.0, 0.08)) / vec2(0.62, 0.9);
  float pre = uPre * exp(-dot(pc, pc) * 1.5);
  vec2 sp2 = (vW - vec2(uSide * uA * 0.8, 0.3)) / vec2(0.36, 0.72);
  float sp = uSpot * exp(-dot(sp2, sp2) * 1.7);
  float lit = pre * 0.9 + sp * 0.85;
  col += lit * (base * warm * (0.25 + 1.1 * dif) + mix(cS, warm, 0.55) * sheen * 1.1);
  /* 아랫단 금색 술 장식 */
  float fr = smoothstep(0.034, 0.03, vY);
  if (fr > 0.0) {
    float strand = 0.5 + 0.5 * sin(vS * 1400.0 + sin(vS * 60.0) * 2.0);
    vec3 gold = mix(vec3(0.42, 0.32, 0.12), vec3(0.93, 0.80, 0.50), strand * (0.4 + 0.6 * smoothstep(0.0, 0.03, vY)));
    float braid = smoothstep(0.026, 0.03, vY) * smoothstep(0.034, 0.03, vY);
    gold = mix(gold, vec3(0.95, 0.85, 0.58), braid * 0.8);
    gold *= (0.55 + 0.6 * dif) * (1.0 + lit * 0.8);
    col = mix(col, gold, fr);
  }
  col = col / (1.0 + col * 0.25);
  col += (hash(gl_FragCoord.xy) - 0.5) * 0.012;
  gl_FragColor = vec4(col * uDim, 1.0);
}`;

/* 금색 꼰 밧줄 (커튼과 같은 3D 장면 안에 있어서 앞은 보이고 뒤는 천에 가려짐) */
const RV = `
varying vec3 vN; varying vec2 vUv;
void main(){ vN = normalize(normalMatrix * normal); vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const RF = `
uniform float uDim, uTw;
varying vec3 vN; varying vec2 vUv;
void main(){
  vec3 n = normalize(vN); vec3 L = normalize(vec3(0.3, 0.6, 0.75));
  float dif = max(dot(n, L), 0.0);
  float fib = 0.5 + 0.5 * sin(vUv.x * uTw + vUv.y * 6.2832 * 7.0);     /* 가닥 안의 실 꼬임 */
  float fine = 0.5 + 0.5 * sin(vUv.x * uTw * 3.7 - vUv.y * 6.2832 * 11.0);
  float edge = pow(abs(n.z), 0.6);                                    /* 가닥 가장자리(홈 쪽)는 어둡게 */
  vec3 c = mix(vec3(0.42, 0.30, 0.10), vec3(0.93, 0.76, 0.42), 0.55 * fib + 0.2 * fine + 0.25 * dif);
  c *= (0.22 + 0.95 * dif) * (0.45 + 0.55 * edge);
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float sp = pow(max(dot(n, H), 0.0), 28.0);
  c += vec3(1.0, 0.9, 0.64) * sp * (0.35 + 0.65 * fib) * 0.85;          /* 실크 광택 */
  gl_FragColor = vec4(c * uDim, 1.0);
}`;

const asset = n => new URL('./assets/' + n, import.meta.url).href;
const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];

function markup() {
  const now = new Date();
  const p2 = v => String(v).padStart(2, '0');
  const date = `${now.getFullYear()}. ${p2(now.getMonth() + 1)}. ${p2(now.getDate())}`;
  const no = `${p2(now.getMonth() + 1)}${p2(now.getDate())}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
  return `
  <div class="ds-veil"></div>
  <canvas class="ds-cv" aria-hidden="true"></canvas>
  <div class="ds-css" aria-hidden="true"><i class="l"></i><i class="r"></i></div>
  <div class="ds-sign" aria-hidden="true"><span>MIYEOK CINEMA</span><b>곧 막이 오릅니다</b></div>
  <div class="ds-val" aria-hidden="true"></div>
  <div class="ds-tsl l" aria-hidden="true"><img class="tsh" src="${asset('tassel-head-d.webp')}" alt=""><div class="sk"><img src="${asset('tieback-tassel-d.webp')}" alt=""></div></div>
  <div class="ds-tsl r" aria-hidden="true"><img class="tsh" src="${asset('tassel-head-d.webp')}" alt=""><div class="sk"><img src="${asset('tieback-tassel-d.webp')}" alt=""></div></div>
  <div class="ds-tie l" aria-hidden="true"><div class="ds-tie-in"><img class="rope" src="${asset('tieback-rope-d.webp')}" alt=""><div class="tsl"><img src="${asset('tieback-tassel-d.webp')}" alt=""></div></div></div>
  <div class="ds-tie r" aria-hidden="true"><div class="ds-tie-in"><img class="rope" src="${asset('tieback-rope-d.webp')}" alt=""><div class="tsl"><img src="${asset('tieback-tassel-d.webp')}" alt=""></div></div></div>
  <div class="ds-beam c"><i></i></div><div class="ds-beam l"><i></i></div><div class="ds-beam r"><i></i></div><canvas class="ds-dust" aria-hidden="true"></canvas><div class="ds-iris"></div><div class="ds-pool"></div><div class="ds-flash"></div>
  <div class="ds-tkl">
    <div class="ds-tkw"><div class="ds-tk">
      <div class="ds-front">
        <div class="ds-main"><i class="ds-glare" aria-hidden="true"></i>
          <div class="ds-txt">
            <span class="ds-house">MIYEOK CINEMA</span>
            <span class="ds-orn" aria-hidden="true"></span>
            <h2 class="ds-title"><span class="sr">미역 극장</span><canvas aria-hidden="true"></canvas></h2>
            <p class="ds-sub">미디어와 역사수업실천모임</p>
            <p class="ds-info"><span>${date}</span><i></i><span>제1관</span><i></i><span>자유석</span></p>
          </div>
        </div>
        <button class="ds-stub" type="button" data-cursor="찢기" aria-label="입장권을 찢고 입장하기"><i class="ds-glare" aria-hidden="true"></i>
          <span class="ds-ad">ADMIT ONE</span><span class="ds-seal" aria-hidden="true"></span><span class="ds-no">№ ${no}</span>
        </button>
      </div>
      <div class="ds-back" aria-hidden="true"><i class="ds-glare"></i>
        <div class="ds-bk">
          <p class="ds-bk-h"><span>PROGRAM</span>상영 안내</p>
          <ol class="ds-bk-list">
            <li><b>제1관</b><strong>영화·예능</strong><em>영화·예능·뮤지컬로 여는 역사 수업과 분과 수업 나눔</em></li>
            <li><b>제2관</b><strong>독서활동</strong><em>미역이 쓰고 함께 읽은 책, 독서 수업 자료</em></li>
            <li><b>제3관</b><strong>교과서 연계</strong><em>교과서 수업에 바로 쓰는 자료로 가는 길</em></li>
            <li><b>제4관</b><strong>史AI연구소</strong><em>AI로 만든 역사 수업 도구·게임·지도 영상</em></li>
            <li><b>제5관</b><strong>자료집·교육자료</strong><em>교육청 자료집, 박물관 도록, 분과 스터디</em></li>
          </ol>
          <p class="ds-bk-f">전 상영관 자유석 · 관람료 무료 · 언제나 상영 중 &nbsp;|&nbsp; 미디어와 역사수업실천모임</p>
        </div>
        <span class="ds-bk-no">ADMIT ONE · № ${no}</span>
      </div>
    </div></div>
    <p class="ds-hint"><span><b>톡</b> 누르면 뒤집혀요</span><i></i><span><b>좌우로 끌면</b> 빙글빙글</span><i></i><span><b>오른쪽 조각</b>을 떼면 입장</span></p>

    <canvas class="ds-burst" aria-hidden="true"></canvas>
  </div>
  <button class="ds-skip" type="button">인트로 건너뛰기</button>
`;
}

/* 입장권 제목: 미역색 박(나노바나나 금박 질감 × 574C)을 캔버스에 그려 3D로 돌려도 깨지지 않게 함 */
async function drawTitle(cv) {
  const W = 1120, H = 248, txt = '미역 극장';
  cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  const wait = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]).catch(() => {});
  const img = new Image(); img.src = asset('foil-olive-d.webp');
  const paint = () => {
    x.clearRect(0, 0, W, H);
    x.font = '700 200px "Noto Serif KR","Nanum Myeongjo",serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const bx = W / 2, by = 196;
    x.fillStyle = 'rgba(255,255,255,.85)'; x.fillText(txt, bx, by + 2);
    x.fillStyle = 'rgba(30,37,18,.14)'; x.fillText(txt, bx, by - 1);
    const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; const y = c2.getContext('2d');
    y.font = x.font; y.textAlign = 'center';
    const base = y.createLinearGradient(0, 40, 0, 200); base.addColorStop(0, '#8FA255'); base.addColorStop(0.5, '#4E5B31'); base.addColorStop(1, '#2C361A');
    y.fillStyle = base; y.fillText(txt, bx, by);
    y.globalCompositeOperation = 'source-in';
    if (img.complete && img.naturalWidth) y.drawImage(img, 0, 0, W, H); else { y.fillStyle = base; y.fillRect(0, 0, W, H); }
    const g = y.createLinearGradient(0, 0, W, H * 0.3);
    g.addColorStop(0.3, 'rgba(255,255,255,0)'); g.addColorStop(0.48, 'rgba(244,248,220,.45)'); g.addColorStop(0.62, 'rgba(255,255,255,0)');
    y.globalCompositeOperation = 'source-atop'; y.fillStyle = g; y.fillRect(0, 0, W, H);
    x.drawImage(c2, 0, 0);
  };
  paint();                                                     /* 바로 한 번 그리고 */
  await wait(Promise.all([document.fonts.load('700 200px "Noto Serif KR"'), img.decode ? img.decode() : null]), 1800);
  paint();                                                     /* 글꼴·금박이 준비되면 다시 */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(paint);
}

function makeCurtain(THREE, canvas, S, box) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10); cam.position.z = 5;
  const geo = new THREE.PlaneGeometry(1, 1, 170, 70);
  /* 벨벳 결: 나노바나나로 만든 미역색 벨벳 사진에서 큰 주름은 빼고 잔결만 남긴 텍스처 */
  const det = new THREE.TextureLoader().load(asset('velvet-d.webp'));
  det.wrapS = det.wrapT = THREE.RepeatWrapping;
  const mats = [-1, 1].map((side, i) => {
    const m = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide,
      uniforms: {
        uP: { value: 0 }, uTie: { value: 0 }, uTieF: { value: 0 }, uT: { value: 0 }, uA: { value: 1 }, uSide: { value: side }, uMot: { value: 0 }, uMAmt: { value: 0 }, uMouse: { value: new THREE.Vector2(9, 9) },
        uDim: { value: 0 }, uSpot: { value: 0 }, uPre: { value: 0 }, tDet: { value: det },
        cB: { value: new THREE.Vector3(...hex('#4E5B31')) }, cD: { value: new THREE.Vector3(...hex('#1E2512')) }, cS: { value: new THREE.Vector3(...hex('#96A660')) },
      },
    });
    const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; mesh.position.z = i ? 0 : 0.2; scene.add(mesh);
    return m;
  });
  /* 밧줄: 커튼 허리를 두 바퀴 감는 타원 고리. 감기는 정도(S.rope)와 조임(S.tie)에 따라 다시 만듦 */
  const ropeMat = new THREE.ShaderMaterial({ vertexShader: RV, fragmentShader: RF, uniforms: { uDim: { value: 0 }, uTw: { value: 900 } } });
  const knotMat = ropeMat;
  const ropes = [-1, 1].map(side => {
    const strands = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), ropeMat); m.frustumCulled = false; m.visible = false; scene.add(m); return m; });
    const mesh = strands[0];
    const knot = new THREE.Group(); { const ball = new THREE.Mesh(new THREE.TorusKnotGeometry(1, 0.36, 160, 12, 3, 5), knotMat); ball.frustumCulled = false; knot.add(ball); }   /* 금실을 엮은 둥근 장식 매듭(터크스 헤드) */ knot.frustumCulled = false; knot.visible = false; scene.add(knot);
    return { side, mesh, strands, knot, key: '', kx: 0, ky: 0, kz: 0, waist: 0 };
  });
  const H0 = -1 + 0.36 * 2.06;
  function buildRope(r, tie, prog) {
    const halfW = A + 0.03, d = -r.side, xo = r.side < 0 ? -A : A;
    const tw = 0.215 + (0.15 - 0.215) * tie, waist = tw * halfW, slack = 1 - tie;
    const cx = xo + d * waist * 0.5, rx = waist * 0.5 * (1 + 0.45 * slack) + 0.014, rz = 0.175 * (1 + 0.5 * slack);
    const cy = H0 - 0.006 - 0.03 * slack;
    const zo = r.side < 0 ? 0.2 : 0;                           /* 왼쪽 커튼은 앞쪽(z 0.2)에 있음 */
    class Loop extends THREE.Curve {
      getPoint(t, out = new THREE.Vector3()) {
        const a = Math.PI - t * Math.PI * 4.0;                  /* 벽 쪽에서 출발해 앞으로 감아 두 바퀴 */
        const sg = Math.max(-1, Math.min(1, (t - 0.5) * 10));        /* 앞에서 X자로 교차: 뒤에선 위아래로 벌어지고 앞 가운데서 만남 */
        const wy = sg * 0.018 * (1 - Math.sin(a)) * 0.5;
        return out.set(cx + d * rx * Math.cos(a), cy + wy, zo + rz * Math.sin(a));
      }
    }
    /* 굵은 가닥 세 개가 나선으로 꼬인 밧줄 */
    const base = new Loop(), R0 = 0.0145, TW = 30;
    const up = new THREE.Vector3(0, 1, 0), p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3();
    class Strand extends THREE.Curve {
      constructor(k) { super(); this.k = k; }
      getPoint(t, out = new THREE.Vector3()) {
        base.getPoint(Math.max(0, t - 0.0008), p0); base.getPoint(Math.min(1, t + 0.0008), p1);
        T.subVectors(p1, p0).normalize(); N.crossVectors(T, up).normalize(); B.crossVectors(N, T);
        const ph = t * TW * Math.PI * 2 + this.k * Math.PI * 2 / 3;
        base.getPoint(t, out);
        return out.addScaledVector(N, Math.cos(ph) * R0 * 0.52).addScaledVector(B, Math.sin(ph) * R0 * 0.52);
      }
    }
    r.strands.forEach((m, k) => {
      const g = new THREE.TubeGeometry(new Strand(k), 420, R0 * 0.6, 7, false);
      m.geometry.dispose(); m.geometry = g;
      g.setDrawRange(0, Math.max(0, Math.floor(g.index.count * prog / 6) * 6));
      m.visible = prog > 0.001;
    });
    r.kx = cx; r.ky = cy + 0.004; r.kz = zo + rz + 0.012; r.waist = waist;
    r.knot.position.set(r.kx, r.ky - 0.002, r.kz + 0.004); r.knot.scale.setScalar(0.021); r.knot.rotation.set(0.4, 0.3, 0); r.knot.visible = prog > 0.98;
  }
  let A = 1;
  const resize = () => { const [w, h] = box(); A = w / h; cam.left = -A; cam.right = A; cam.updateProjectionMatrix(); renderer.setSize(w, h, false); mats.forEach(m => { m.uniforms.uA.value = A; }); ropes.forEach(r => { r.key = ''; }); };
  resize();
  const t0 = performance.now();
  return {
    resize,
    aspect: () => A,
    frame() {
      const t = (performance.now() - t0) / 1000;
      mats.forEach(m => { const u = m.uniforms; u.uP.value = S.p; u.uTie.value = S.tie; u.uTieF.value = S.tie * S.rope; u.uT.value = t; u.uMot.value = S.mot; u.uDim.value = S.dim; u.uSpot.value = S.spot; u.uPre.value = S.pre; u.uMAmt.value = S.mamt; u.uMouse.value.set(S.mx, S.my); });
      ropeMat.uniforms.uDim.value = S.dim;
      ropes.forEach(r => {
        const key = (S.rope > 0.001 ? 1 : 0) + ':' + S.tie.toFixed(3) + ':' + S.rope.toFixed(3) + ':' + A.toFixed(4);
        if (key !== r.key && S.rope > 0.001) { r.key = key; buildRope(r, S.tie, S.rope); }
        if (S.rope <= 0.001) { r.strands.forEach(m => { m.visible = false; }); r.knot.visible = false; }
      });
      renderer.render(scene, cam);
    },
    /* 매듭의 화면 위치(px)와 허리 폭(px): 술을 여기에 매달기 */
    knots() {
      const [w, h] = box();
      return ropes.map(r => ({ x: (r.kx + A) / (2 * A) * w, y: (1 - r.ky) / 2 * h, waist: r.waist / (2 * A) * w, on: S.rope > 0.98 }));
    },
    dispose() { ropes.forEach(r => { r.strands.forEach(m => m.geometry.dispose()); r.knot.children.forEach(c => c.geometry.dispose()); }); ropeMat.dispose(); geo.dispose(); det.dispose(); mats.forEach(m => m.dispose()); renderer.dispose(); },
  };
}

export function run(G, done, opt = {}) {
  return new Promise(resolve => {
    const root = document.createElement('div');
    root.id = 'dstage';
    root.innerHTML = markup();
    document.body.appendChild(root);
    document.body.classList.add('d3d');
    if (!opt.mounted) document.body.classList.add('d-bulbs-off', 'd-intro');
    const $ = s => root.querySelector(s);
    const tkl = $('.ds-tkl'), tk = $('.ds-tk'), stub = $('.ds-stub'), cv = $('.ds-cv');
    const tkNo = (($('.ds-no') || {}).textContent || '').replace('№ ', '');
    const S = { p: 0, tie: 0, rope: 0, beam: 0, mot: 0, dim: 0, pre: 0, spot: 0, mamt: 0, mx: 9, my: 9 };
    const PD = [{ a: 0, w: 0, el: null, drop: 0 }, { a: 0, w: 0, el: null, drop: 0 }];   /* 술 진자 (왼쪽, 오른쪽) */
    const TS = [...root.querySelectorAll('.ds-tsl')];
    const threeP = import(THREE_URL).catch(() => null);   /* 입장권을 보는 동안 미리 받아 둠 */
    let gl = null, raf = 0, alive = true, finished = false, torn = false, tl = null;

    const finish = () => { if (finished) return; finished = true; done(); resolve(); };
    const ac = new AbortController();
    const on = (type, fn, o) => addEventListener(type, fn, Object.assign({ signal: ac.signal }, o));
    /* 인트로 중에는 화면 전체, 끝나면 첫 화면(.heroD) 안에 붙어서 같이 스크롤됨 */
    const box = () => root.classList.contains('inhero') ? [root.clientWidth || innerWidth, root.clientHeight || innerHeight] : [innerWidth, innerHeight];
    let vis = true;
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { vis = es[0].isIntersecting; }) : null;
    const ties = () => {
      const [W, H] = box(), A = W / H, halfW = A + 0.03;
      const tx = (0.15 * halfW) / (2 * A) * W, ty = (1 - (-1 + 0.36 * 2.06)) / 2 * H;   /* 커튼이 묶이는 지점 */
      const w = Math.max(96, tx * 2.1);
      root.querySelectorAll('.ds-tie').forEach((el, i) => { el.style.width = w + 'px'; el.style.top = (ty - w * 0.15) + 'px'; el.style[el.classList.contains('l') ? 'left' : 'right'] = (tx - w / 2) + 'px'; if (!gl) PD[i].el = el.querySelector('.tsl'); });
    };
    drawTitle(root.querySelector('.ds-title canvas'));
    const layout = () => { ties(); if (gl) gl.resize(); };
    layout();
    on('resize', layout);

    /* 입장권: 토스 카드처럼 — 잡고 돌리면 3D로 빙글(관성), 톡 누르면 뒤집힘, 손을 떼면 앞/뒤로 착 붙음.
       마우스를 올리면 스프링으로 쫀득하게 기울고, 가만히 두면 숨 쉬듯 떠 있음 */
    const K = { rx: 0, vrx: 0, ry: 0, vry: 0, s: 1, vs: 0, y: 0, vy: 0, trx: 0, try: 0, ts: 1, hover: false,
      spin: 0, vspin: 0, snap: 0, spinDrag: false, coast: false,
      sx: 0, vsx: 0, sy: 0, vsy: 0, sr: 0, vsr: 0, tsx: 0, tsy: 0, drag: false, fly: null, run: true };
    const spring = (o, key, vkey, target, k, d) => { o[vkey] = (o[vkey] + (target - o[key]) * k) * d; o[key] += o[vkey]; };
    const front = () => Math.cos(K.spin * Math.PI / 180) > 0;
    const t0 = performance.now();
    function tick() {
      if (!K.run) return;
      requestAnimationFrame(tick);
      const t = (performance.now() - t0) / 1000;
      const idle = !K.hover && !K.drag && !K.spinDrag;
      spring(K, 'rx', 'vrx', idle ? Math.sin(t * 0.6) * 0.9 : K.trx, 0.035, 0.78);
      spring(K, 'ry', 'vry', idle ? Math.cos(t * 0.5) * 1.3 : K.try, 0.035, 0.78);
      spring(K, 's', 'vs', K.ts, 0.18, 0.7);
      spring(K, 'y', 'vy', idle ? Math.sin(t * 0.8) * 3 : 0, 0.04, 0.8);
      if (!K.spinDrag) {
        spring(K, 'spin', 'vspin', K.snap, 0.04, 0.74);   /* 천천히, 튕김 없이 */
      }
      tk.style.transform = `perspective(1100px) translateY(${K.y.toFixed(2)}px) rotateX(${K.rx.toFixed(2)}deg) rotateY(${(K.ry + K.spin).toFixed(2)}deg) scale(${K.s.toFixed(4)})`;
      tk.classList.toggle('isback', !front());
      const gy = front() ? 1 : -1;
      tk.style.setProperty('--gx', (50 + gy * K.ry * 4 + Math.sin(K.spin * Math.PI / 90) * 30).toFixed(1) + '%');
      tk.style.setProperty('--gy', (38 - K.rx * 5).toFixed(1) + '%');
      tk.style.setProperty('--go', K.hover || K.spinDrag || K.coast ? '1' : '.45');
      if (K.manual) {}
      else if (K.fly) {
        const f = K.fly; f.vy += 0.9; f.x += f.vx; f.y += f.vy; f.r += f.vr; f.o -= 0.022;
        stub.style.transform = `translate(${f.x}px,${f.y}px) rotate(${f.r}deg)`; stub.style.opacity = Math.max(0, f.o);
      } else {
        spring(K, 'sx', 'vsx', K.tsx, 0.16, 0.72); spring(K, 'sy', 'vsy', K.tsy, 0.16, 0.72);
        spring(K, 'sr', 'vsr', K.tsx * 0.09 + K.tsy * 0.05, 0.16, 0.72);
        stub.style.transform = `translate(${K.sx.toFixed(2)}px,${K.sy.toFixed(2)}px) rotate(${K.sr.toFixed(2)}deg)`;
      }
    }
    tick();
    const aim = e => {
      const r = tk.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      K.hover = Math.abs(x) < 0.75 && Math.abs(y) < 1.1;
      K.trx = Math.max(-6, Math.min(6, -y * 7)); K.try = Math.max(-7, Math.min(7, x * 9));
    };
    tkl.addEventListener('pointermove', aim);
    tkl.addEventListener('pointerleave', () => { K.hover = false; });

    /* 카드 돌리기 */
    let px0 = 0, spin0 = 0, pmoved = 0, phist = [];
    tk.addEventListener('pointerdown', e => {
      if (torn || e.target.closest('.ds-stub')) return;
      K.spinDrag = true; K.coast = false; K.ts = 0.965; px0 = e.clientX; spin0 = K.spin; pmoved = 0; phist = [[e.clientX, performance.now()]];
      tk.setPointerCapture(e.pointerId); tk.classList.add('spinning');
    });
    tk.addEventListener('pointermove', e => {
      if (!K.spinDrag) return;
      const dx = e.clientX - px0; pmoved = Math.max(pmoved, Math.abs(dx));
      K.spin = spin0 + Math.max(-200, Math.min(200, dx * 0.45));
      phist.push([e.clientX, performance.now()]); if (phist.length > 5) phist.shift();
    });
    const spinEnd = () => {
      if (!K.spinDrag) return; K.spinDrag = false; K.ts = 1; tk.classList.remove('spinning');
      if (pmoved < 6) { K.snap = Math.round(K.spin / 180) * 180 + 180; K.vspin = 0; return; }   /* 톡 → 뒤집기 */
      const a = phist[0], b = phist[phist.length - 1], dt = Math.max(16, b[1] - a[1]) / 16;
      const fl = (b[0] - a[0]) / dt;   /* 휙 밀어도 딱 한 번만 뒤집힘 */
      K.vspin = 0; K.coast = false;
      K.snap = Math.abs(fl) > 6 ? Math.round(spin0 / 180) * 180 + Math.sign(fl) * 180 : Math.round(K.spin / 180) * 180;
    };
    tk.addEventListener('pointerup', spinEnd);
    tk.addEventListener('pointercancel', spinEnd);
    G.from(tk, { opacity: 0, duration: 1.2, ease: 'power2.out', delay: 0.15 });
    K.vy = -8;
    G.from('.ds-hint', { opacity: 0, y: 10, duration: 0.8, delay: 1 });

    /* 절취선 찢기: 당기면 고무줄처럼 버티다가 끝까지 당기면 찢겨 날아감. 덜 당기면 튕겨 돌아옴. 눌러도 찢어짐 */
    const rubber = d => d * 0.62 / (1 + Math.abs(d) / 240);
    let sx0 = 0, sy0 = 0, moved = 0, hist = [];
    stub.addEventListener('pointerdown', e => {
      if (torn || !front()) return; e.stopPropagation();
      K.drag = true; K.ts = 0.98; stub.classList.add('drag'); sx0 = e.clientX; sy0 = e.clientY; moved = 0; hist = [[e.clientX, e.clientY, performance.now()]];
      stub.setPointerCapture(e.pointerId);
    });
    stub.addEventListener('pointermove', e => {
      if (!K.drag || torn) return;
      const dx = e.clientX - sx0, dy = e.clientY - sy0; moved = Math.hypot(dx, dy);
      K.tsx = rubber(dx); K.tsy = rubber(dy); K.try = Math.max(-16, Math.min(16, -dx * 0.05));
      hist.push([e.clientX, e.clientY, performance.now()]); if (hist.length > 5) hist.shift();
      if (moved > 130) { const a = hist[0], b = hist[hist.length - 1], dt = Math.max(16, b[2] - a[2]) / 16; tear((b[0] - a[0]) / dt, (b[1] - a[1]) / dt); }
    });
    const release = () => { if (!K.drag) return; K.drag = false; K.ts = 1; stub.classList.remove('drag'); if (torn) return; if (moved < 6) tear(7, -6); else { K.tsx = 0; K.tsy = 0; } };
    stub.addEventListener('pointerup', release);
    stub.addEventListener('pointercancel', release);
    stub.addEventListener('click', () => { if (front()) tear(7, -6); });

    function tear(vx, vy) {
      if (torn) return; torn = true; K.drag = false;
      tkl.removeEventListener('pointermove', aim); K.hover = false;
      stub.classList.add('torn'); tk.classList.add('torn');
      K.manual = true;
      G.set(stub, { x: K.sx, y: K.sy, rotation: K.sr });
      G.to('.ds-hint', { opacity: 0, duration: 0.3 });
      dustFx();
    }
    /* 남은 반쪽은 주머니로 — 화면 구석 '내 입장권' */
    function pocket() {
      K.run = false; ensureBadge(tkNo, true);
      const b = document.querySelector('.d-myticket .mini').getBoundingClientRect(), w = $('.ds-tkw'), r = w.getBoundingClientRect();
      const main = $('.ds-main').getBoundingClientRect();
      G.to(w, { x: b.left + b.width / 2 - (main.left + main.width / 2), y: b.top + b.height / 2 - (main.top + main.height / 2), scale: b.width / main.width, rotation: -8, duration: 0.85, ease: 'power3.inOut', transformOrigin: `${((main.left + main.width / 2 - r.left) / r.width * 100).toFixed(1)}% 50%` });
      G.to(w, { opacity: 0, duration: 0.2, delay: 0.72 });
      G.fromTo('.d-myticket', { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, delay: 0.75, ease: 'back.out(2.5)' });
    }

    /* 금가루: 떼어 낸 조각이 찢긴 쪽부터 부서져 금가루가 되고, 가루가 무대 가운데로 모여 '곧 막이 오릅니다' 글자를 이룬 뒤 진짜 글자로 바뀜 */
    function dustFx() {
      const c = document.createElement('canvas'); c.className = 'ds-gold'; root.appendChild(c);
      const dpr = Math.min(1.75, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
      c.width = W * dpr; c.height = H * dpr; const x = c.getContext('2d'); x.scale(dpr, dpr);
      /* 간판 글자 모양을 미리 찍어 두고, 그 픽셀 자리를 가루의 도착점으로 */
      const b = root.querySelector('.ds-sign b'), br = b.getBoundingClientRect(), cs = getComputedStyle(b);
      const oc = document.createElement('canvas'); oc.width = Math.ceil(br.width); oc.height = Math.ceil(br.height);
      const ox = oc.getContext('2d'); ox.font = cs.font; try { ox.letterSpacing = cs.letterSpacing; } catch (e) {}
      ox.textAlign = 'center'; ox.textBaseline = 'middle'; ox.fillStyle = '#fff'; ox.fillText(b.textContent, oc.width / 2, oc.height / 2 + 2);
      const px = ox.getImageData(0, 0, oc.width, oc.height).data, SPOTS = [];
      for (let yy = 0; yy < oc.height; yy += 2) for (let xx = 0; xx < oc.width; xx += 2) if (px[(yy * oc.width + xx) * 4 + 3] > 140) SPOTS.push([br.left + xx, br.top + yy]);
      const P = [], st = { d: 0 }; let r0 = null, t0 = performance.now(), last = t0, live = true;
      const REL = 3.3;               /* 이 순간 진짜 글자가 나타나고 가루는 녹아 사라짐 */
      const COL = ['255,249,232', '243,232,200', '232,206,140', '214,180,104', '201,164,92', '246,226,160'];
      G.to(stub, { x: '+=6', y: '-=14', rotation: 0, duration: 0.35, ease: 'power2.out', onComplete: () => { r0 = stub.getBoundingClientRect(); } });
      G.to(st, { d: 1, duration: 1.1, ease: 'power1.in', delay: 0.35, onUpdate: () => { stub.style.clipPath = `inset(0 0 0 ${(st.d * 100).toFixed(1)}%)`; } });
      const frame = now => {
        if (!live) return; requestAnimationFrame(frame);
        const dt = Math.min(0.05, (now - last) / 1000); last = now; const T = (now - t0) / 1000;
        if (r0 && st.d > 0 && st.d < 1) {
          const ex = r0.left + r0.width * st.d;
          for (let k = 0; k < 34; k++) {
            const big = Math.random() < 0.05, sp = SPOTS.length && Math.random() < 0.8 ? SPOTS[(Math.random() * SPOTS.length) | 0] : null;
            P.push({ x: ex + (Math.random() - 0.5) * 6, y: r0.top + Math.random() * r0.height, vx: 30 + Math.random() * 120, vy: -20 - Math.random() * 110, s: big ? 2 + Math.random() * 1.5 : 0.6 + Math.random() * 1.3, big, c: COL[(Math.random() * COL.length) | 0], a: 0, ph: Math.random() * 6.28, sw: 0.6 + Math.random() * 1.4, tx: sp && sp[0], ty: sp && sp[1], go: 0.3 + Math.random() * 0.4, life: 1.6 + Math.random() * 1.2 });
          }
        }
        const fade = T < REL ? 1 : Math.max(0, 1 - (T - REL) / 0.75);
        x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
        for (let i = P.length - 1; i >= 0; i--) {
          const p = P[i]; p.a += dt;
          let al;
          if (p.tx != null) {
            /* 잠깐 바람에 흩날리다가 글자 자리로 소용돌이치며 모여 반짝임 */
            const seek = Math.min(1, Math.max(0, (p.a - p.go) / 0.75)), sk = seek * seek * (3 - 2 * seek);
            const dx = p.tx - p.x, dy = p.ty - p.y;
            p.vx += (-dy * 0.9 * (1 - sk)) * dt * sk * 3; p.vy += (dx * 0.9 * (1 - sk)) * dt * sk * 3 - 10 * dt * (1 - sk);
            p.vx *= 1 - (1.1 + sk * 6) * dt; p.vy *= 1 - (1.1 + sk * 6) * dt;
            p.x += p.vx * dt + Math.sin(T * 3 * p.sw + p.ph) * 18 * dt * (1 - sk); p.y += p.vy * dt;
            const k = 1 - Math.exp(-dt * 7 * sk); p.x += dx * k; p.y += dy * k;
            const tw = 0.6 + 0.4 * Math.sin(T * 10 * p.sw + p.ph);
            al = Math.min(1, p.a * 5) * tw * fade * (0.65 + sk * 0.35);
          } else {
            if (p.a > p.life) { P.splice(i, 1); continue; }
            p.vx *= 1 - 0.9 * dt; p.vy = p.vy * (1 - 0.9 * dt) - 14 * dt;
            p.x += (p.vx + Math.sin(T * 3 * p.sw + p.ph) * 22) * dt; p.y += p.vy * dt;
            const tw = 0.55 + 0.45 * Math.sin(T * 9 * p.sw + p.ph);
            al = Math.min(1, p.a * 5) * (1 - p.a / p.life) * tw;
          }
          x.fillStyle = `rgba(${p.c},${al.toFixed(3)})`;
          if (p.big) {
            const L = p.s * 3.2;
            x.fillRect(p.x - L, p.y - 0.5, L * 2, 1); x.fillRect(p.x - 0.5, p.y - L, 1, L * 2);
            x.beginPath(); x.arc(p.x, p.y, p.s * 0.8, 0, 6.283); x.fill();
          } else { x.beginPath(); x.arc(p.x, p.y, p.s, 0, 6.283); x.fill(); }
        }
        if (T > REL + 0.8) { live = false; c.remove(); }
      };
      requestAnimationFrame(frame);
      G.delayedCall(0.9, pocket);
      G.delayedCall(2.58, curtainShow);
      /* 가루가 글자가 되는 순간: 금박 빛이 글자를 한 번 훑고 지나감 */
      G.delayedCall(REL - 0.05, () => { const sg = root.querySelector('.ds-sign'); if (sg) { sg.classList.add('gleam'); setTimeout(() => sg.classList.remove('gleam'), 1600); } });
    }

    function burst() {
      const c = root.querySelector('.ds-burst'); if (!c) return;
      c.width = innerWidth; c.height = innerHeight;
      const x = c.getContext('2d'), r = tk.getBoundingClientRect(), ps = [];
      const cols = ['255,236,190', '232,210,154', '201,164,92', '248,245,238', '150,166,96'];
      for (let i = 0; i < 320; i++) {
        const px = r.left + Math.random() * r.width * 0.8, py = r.top + Math.random() * r.height;
        ps.push({ x: px, y: py, vx: (px - (r.left + r.width * 0.4)) * 0.012 + (Math.random() - 0.5) * 1.6, vy: -1.2 - Math.random() * 2.6, s: 0.6 + Math.random() * 2.2, life: 1, d: 0.006 + Math.random() * 0.012, c: cols[i % cols.length], tw: Math.random() * 6.28 });
      }
      const t0 = performance.now();
      const draw = () => {
        if (!alive) return;
        x.clearRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'lighter';
        let any = false;
        ps.forEach(p => {
          if (p.life <= 0) return; any = true;
          p.vy -= 0.015; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.life -= p.d; p.tw += 0.2;
          const a = Math.max(0, p.life) * (0.55 + 0.45 * Math.sin(p.tw));
          x.fillStyle = `rgba(${p.c},${a.toFixed(3)})`; x.beginPath(); x.arc(p.x, p.y, p.s, 0, 6.283); x.fill();
        });
        if (any && performance.now() - t0 < 4000) requestAnimationFrame(draw); else x.clearRect(0, 0, c.width, c.height);
      };
      draw();
    }

    async function curtainShow() {
      const THREE = await threeP;
      if (!alive) return;
      gl = THREE ? makeCurtain(THREE, cv, S, box) : null;
      if (!gl) root.classList.add('nogl');
      layout();
      startLoop();
      tl = G.timeline()
        .to(tkl, { opacity: 0, duration: 0.9, ease: 'power2.out', onComplete: () => { tkl.style.display = 'none'; } }, 0)
        .to(S, { dim: 0.82, mamt: 1, duration: 1.2, ease: 'power2.out' }, 0)
        .set(S, { pre: 0.8 }, 0.6).set(S, { pre: 0.2 }, 0.67).set(S, { pre: 0.8 }, 0.74)
        .fromTo('.ds-sign', { opacity: 0 }, { opacity: 1, duration: 0.7, ease: 'power2.out' }, 0.72)
        .to('.ds-sign', { opacity: 0, duration: 0.4 }, 2.1)
        .add(finish, 2.2)
        .to(S, { pre: 0, duration: 0.6 }, 2.35)
        .to(S, { p: 1, duration: 2.5, ease: 'power3.inOut' }, 2.4)
        .to(S, { mot: 1, duration: 0.6, ease: 'power2.out' }, 2.4)
        .to(S, { mot: 0.12, duration: 2.4, ease: 'power2.inOut' }, 3.4)
        .set('.ds-tie-in', { xPercent: -16, scaleX: 1.14, rotation: -7 }, 0)
        .to(S, { rope: 1, duration: 0.75, ease: 'power2.inOut' }, 4.45)                       /* 밧줄이 허리를 두 바퀴 감고 */
        .to(S, { tie: 1, duration: 0.8, ease: 'back.out(2.4)' }, 5.15)                       /* 꽉 조이면 천이 잘록해짐 */
        .to('.ds-tie', { opacity: 1, duration: 0.35 }, 3.75)
        .to('.ds-tie-in', { xPercent: 0, scaleX: 1, rotation: 0, duration: 0.75, ease: 'back.out(2.2)' }, 4.05)
        .add(spotOn, 6.05)                                                              /* 스포트라이트가 먼저 촥 */
        .add(() => { document.body.classList.add('d-bulbs-wake'); }, 7.9)               /* 그다음 간판 전구가 차례로 켜짐 */
        .add(() => { document.body.classList.remove('d-bulbs-off', 'd-bulbs-wake'); }, 9.45)
        .to('.ds-beam', { opacity: 0.3, duration: 2.2, ease: 'power2.inOut' }, 10.4).to(S, { beam: 0.45, duration: 2.2 }, 10.4)
        .to('.ds-iris', { opacity: 0.55, duration: 2.2 }, 10.4)
        .to('.ds-pool', { opacity: 0.45, duration: 2.2 }, 10.4)
        .add(settle, 12.3);
    }

    let skip = 0;
    function startLoop() {
      const loop = () => {
        if (!alive) return;
        if (!root.isConnected) { dispose(); return; }        /* 다른 상영관으로 가서 첫 화면이 사라지면 정리 */
        raf = requestAnimationFrame(loop);
        if (document.hidden || !vis) return;                 /* 첫 화면이 안 보이면 쉬기 */
        if (root.classList.contains('settled') && (skip ^= 1)) return;   /* 자리 잡은 뒤엔 절반 프레임으로 가볍게 */
        if (gl) gl.frame(); else cssFrame(); tassels(); dustFrame();
      };
      loop();
    }
    function settle() {
      root.classList.add('settled'); document.body.classList.remove('d-intro');
      const hero = document.querySelector('.heroD');
      if (hero && !root.classList.contains('inhero')) { root.classList.add('inhero'); root.style.transform = ''; hero.appendChild(root); layout(); if (io) io.observe(root); }
    }

    /* 스포트라이트 "촥!" — 어둠이 걷히고 가운데와 양쪽 커튼에 빛이 꽂힘 */
    function spotOn() {
      /* 아크등처럼: 탁 켜졌다 → 한 번 흔들리고 → 데워지며 밝아짐. 조리개가 열리듯 빛 원이 벌어지고, 빛줄기 안에 먼지가 떠다님 */
      G.timeline()
        .set('.ds-beam.c', { opacity: 0.85 }).set(S, { beam: 0.85 }).set('.ds-flash', { opacity: 0.32 })
        .set('.ds-veil', { opacity: 0.32 })
        .fromTo('.ds-iris', { opacity: 0, scale: 0.35 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'expo.out' }, 0)
        .set('.ds-beam.c', { opacity: 0.45 }, 0.06).set(S, { beam: 0.45 }, 0.06)
        .to('.ds-beam.c', { opacity: 1, duration: 0.6, ease: 'power2.out' }, 0.12).to(S, { beam: 1, duration: 0.6, ease: 'power2.out' }, 0.12)
        .to('.ds-flash', { opacity: 0, duration: 0.9, ease: 'power2.out' }, 0.1)
        .to('.ds-pool', { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0.05)
        .set('.ds-beam.l,.ds-beam.r', { opacity: 0.8 }, 0.32).set(S, { spot: 0.8 }, 0.32)
        .set('.ds-beam.l,.ds-beam.r', { opacity: 0.35 }, 0.38).set(S, { spot: 0.3 }, 0.38)
        .to('.ds-beam.l,.ds-beam.r', { opacity: 1, duration: 0.55, ease: 'power2.out' }, 0.44).to(S, { spot: 1, duration: 0.55, ease: 'power2.out' }, 0.44)
        .to(S, { dim: 0.95, duration: 0.8 }, 0.32)
        .to('.ds-veil', { opacity: 0, duration: 2.4, ease: 'power1.inOut' }, 0.9);
    }
    /* 빛줄기 속 먼지 */
    const dust = [];
    function dustFrame() {
      const c = root.querySelector('.ds-dust'); if (!c) return;
      const [W, H] = box();
      if (c.width !== Math.round(W)) { c.width = Math.round(W); c.height = Math.round(H); }
      const x = c.getContext('2d'); x.clearRect(0, 0, W, H);
      if (S.beam < 0.02) return;
      if (!dust.length) for (let i = 0; i < (LITE ? 40 : 110); i++) dust.push({ u: Math.random(), v: Math.random(), s: 0.4 + Math.random() * 1.4, sp: 0.0003 + Math.random() * 0.0009, ph: Math.random() * 6.28 });
      const bw = Math.min(W * 0.78, 1000);
      x.globalCompositeOperation = 'lighter';
      dust.forEach(p => {
        p.v -= p.sp; if (p.v < 0) { p.v = 1; p.u = Math.random(); }
        p.ph += 0.01;
        const y = p.v * H, half = (0.05 + 0.45 * p.v) * bw;          /* 위는 좁고 아래는 넓은 원뿔 */
        const xx = W / 2 + (p.u - 0.5) * 2 * half + Math.sin(p.ph) * 6;
        const edge = 1 - Math.abs(p.u - 0.5) * 2;
        const a = S.beam * edge * (0.25 + 0.75 * Math.abs(Math.sin(p.ph * 1.7))) * 0.55;
        x.fillStyle = `rgba(255,240,205,${a.toFixed(3)})`;
        x.beginPath(); x.arc(xx, y, p.s, 0, 6.283); x.fill();
      });
    }

    const LITE = new URLSearchParams(location.search).get('open') === 'lite';
    /* 술: 진자처럼 흔들림. 묶이는 순간 크게 흔들리고, 커튼이 흔들리면 따라 흔들리고, 마우스로 건드리면 흔들림 */
    const t1 = performance.now();
    function tassels() {
      const t = (performance.now() - t1) / 1000;
      if (gl) {
        const ks = gl.knots();
        ks.forEach((k, i) => {
          const el = TS[i]; if (!el) return; PD[i].el = el.querySelector('.sk');
          const w = Math.max(30, k.waist * 0.6);
          if (k.on && !PD[i].shown) { PD[i].shown = true; PD[i].drop = 0.5; PD[i].w += 0.012 * (i ? -1 : 1); }
          PD[i].drop *= 0.86;
          el.style.width = w + 'px'; el.style.left = (k.x - w * 0.493) + 'px'; el.style.top = (k.y - w * 0.04 - PD[i].drop * w * 0.12) + 'px';
          el.style.opacity = PD[i].shown ? String(1 - PD[i].drop * 0.8) : '0';
        });
      }
      PD.forEach((d, i) => {
        if (!d.el) return;
        const rest = Math.sin(t * 0.9 + i * 2.1) * 0.005 + S.mot * Math.sin(t * 1.6 + i) * 0.012;
        d.w += (rest - d.a) * 0.04; d.w *= 0.955; d.a += d.w; d.a = Math.max(-0.22, Math.min(0.22, d.a));
        d.el.style.transform = `rotate(${d.a.toFixed(4)}rad)`;
      });
    }
    let lmx = 0;
    on('pointermove', e => {
      const vx = e.clientX - lmx; lmx = e.clientX;
      PD.forEach((d, i) => {
        if (!d.el) return; const r = d.el.getBoundingClientRect();
        if (Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height * 0.6)) < r.width * 0.9) d.w += Math.max(-40, Math.min(40, vx)) * 0.0004 * (i ? -1 : 1);
      });
    });

    function cssFrame() {
      const s = 1 - 0.8 * S.p, b = 0.4 + S.dim * 0.8 + S.spot * 0.25;
      root.querySelectorAll('.ds-css i').forEach(i => { i.style.transform = `scaleX(${s})`; i.style.filter = `brightness(${b.toFixed(2)})`; });
    }

    on('pointermove', e => {
      if (!gl) return; const A = gl.aspect(), r = root.getBoundingClientRect();
      S.mx = ((e.clientX - r.left) / r.width * 2 - 1) * A; S.my = 1 - (e.clientY - r.top) / r.height * 2;
    });

    /* 인트로가 끝나기 전 스크롤하면 같이 올라가게. 다른 상영관으로 가면(첫 화면이 사라지면) 정리 */
    const onScroll = () => { if (finished && !root.classList.contains('inhero')) root.style.transform = `translateY(${-scrollY}px)`; };
    const dispose = () => {
      if (!alive) return; alive = false; cancelAnimationFrame(raf); K.run = false;
      document.body.classList.remove('d-bulbs-off', 'd-bulbs-wake', 'd-intro');
      if (tl) tl.kill();
      ac.abort(); if (io) io.disconnect();
      if (gl) gl.dispose();
      root.remove(); if (!document.getElementById('dstage')) document.body.classList.remove('d3d');
    };
    on('scroll', onScroll, { passive: true });
    on('hashchange', () => { if (!root.classList.contains('inhero')) dispose(); });

    const sk = $('.ds-skip');
    if (sk) sk.addEventListener('click', () => {
      finish();
      document.body.classList.remove('d-bulbs-off', 'd-bulbs-wake', 'd-intro');
      if (tl) tl.progress(1);
      Object.assign(S, { p: 1, tie: 1, rope: 1, dim: 0.95, pre: 0, spot: 0.4, mot: 0.12 });
      tkl.style.display = 'none';
      G.set('.ds-tie', { opacity: 1 }); G.set('.ds-tie-in', { xPercent: 0, scaleX: 1, rotation: 0 }); G.set('.ds-veil,.ds-sign,.ds-flash', { opacity: 0 }); G.set('.ds-beam', { opacity: 0.3 }); G.set('.ds-iris', { opacity: 0.55, scale: 1 }); G.set('.ds-pool', { opacity: 0.45 }); S.beam = 0.45;
      K.run = false;
      if (!gl) threeP.then(T => { if (!alive) return; gl = T ? makeCurtain(T, cv, S, box) : null; if (!gl) root.classList.add('nogl'); layout(); startLoop(); });
      requestAnimationFrame(() => requestAnimationFrame(settle));
    });

    if (LITE && !opt.mounted) { tkl.style.display = 'none'; torn = true; K.run = false; curtainShow().then(() => { if (tl) tl.timeScale(1.5); }); }

    /* 다시 들어왔을 때: 입장권 없이, 커튼이 이미 묶여 있는 첫 화면으로 */
    if (opt.mounted) {
      try { const n = sessionStorage.getItem('miyeok-ticket-d'); if (n) ensureBadge(n, false); } catch (e) {}
      K.run = false; tkl.remove(); if (sk) sk.remove();
      root.querySelectorAll('.ds-sign,.ds-veil').forEach(el => el.remove());
      G.set(root.querySelectorAll('.ds-beam'), { opacity: 0.3 }); G.set(root.querySelector('.ds-iris'), { opacity: 0.55 }); G.set(root.querySelector('.ds-pool'), { opacity: 0.45 }); S.beam = 0.45;
      Object.assign(S, { p: 1, tie: 1, rope: 1, dim: 0.95, pre: 0, spot: 0.4, mot: 0.12, mamt: 0 });
      root.querySelectorAll('.ds-tie').forEach(el => { el.style.opacity = 1; });
      finished = true; resolve(); settle();
      PD[0].w += 0.012; PD[1].w += 0.012;
      threeP.then(T => { if (!alive) return; gl = T ? makeCurtain(T, cv, S, box) : null; if (!gl) root.classList.add('nogl'); layout(); startLoop(); });
    }
  });
}


/* ---------- 내 입장권: 떼고 남은 반쪽을 간직. 누르면 펼쳐지고 뒤집으면 상영 안내 ---------- */
function ensureBadge(no, fresh) {
  try { sessionStorage.setItem('miyeok-ticket-d', no); } catch (e) {}
  let b = document.querySelector('.d-myticket');
  if (!b) {
    b = document.createElement('button');
    b.className = 'd-myticket'; b.type = 'button'; b.dataset.cursor = '보기'; b.setAttribute('aria-label', '내 입장권 보기');
    b.innerHTML = '<i class="mini" aria-hidden="true"></i><span>내 입장권</span>';
    document.body.appendChild(b);
    b.addEventListener('click', () => openTicket(b.dataset.no));
  }
  b.dataset.no = no;
  if (fresh) b.style.opacity = '0';
  return b;
}

export function openTicket(no) {
  if (document.querySelector('.d-tkm')) return;
  const now = new Date(), p2 = v => String(v).padStart(2, '0');
  const date = `${now.getFullYear()}. ${p2(now.getMonth() + 1)}. ${p2(now.getDate())}`;
  const m = document.createElement('div');
  m.className = 'd-tkm';
  m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', '내 입장권');
  m.innerHTML = `<div class="d-tkm-in">
    <div class="ds-tk kept">
      <div class="ds-front"><div class="ds-main">
        <div class="ds-txt"><span class="ds-house">MIYEOK CINEMA</span><span class="ds-orn" aria-hidden="true"></span>
          <h2 class="ds-title"><span class="sr">미역 극장</span><canvas aria-hidden="true"></canvas></h2>
          <p class="ds-sub">미디어와 역사수업실천모임</p>
          <p class="ds-info"><span>${date}</span><i></i><span>입장 완료</span><i></i><span>№ ${no || ''}</span></p></div></div></div>
      <div class="ds-back"><div class="ds-bk">
          <p class="ds-bk-h"><span>PROGRAM</span>상영 안내</p>
          <ol class="ds-bk-list">
            <li><b>제1관</b><strong>영화·예능</strong><em>영화·예능·뮤지컬로 여는 역사 수업과 분과 수업 나눔</em></li>
            <li><b>제2관</b><strong>독서활동</strong><em>미역이 쓰고 함께 읽은 책, 독서 수업 자료</em></li>
            <li><b>제3관</b><strong>교과서 연계</strong><em>교과서 수업에 바로 쓰는 자료로 가는 길</em></li>
            <li><b>제4관</b><strong>史AI연구소</strong><em>AI로 만든 역사 수업 도구·게임·지도 영상</em></li>
            <li><b>제5관</b><strong>자료집·교육자료</strong><em>교육청 자료집, 박물관 도록, 분과 스터디</em></li>
          </ol>
          <p class="ds-bk-f">전 상영관 자유석 · 관람료 무료 · 언제나 상영 중 &nbsp;|&nbsp; 미디어와 역사수업실천모임</p></div></div>
    </div>
    <p class="d-tkm-hint">눌러서 뒤집기 · 바깥을 누르면 닫혀요</p>
    <button class="d-tkm-x" type="button" aria-label="닫기">닫기</button></div>`;
  document.body.appendChild(m);
  drawTitle(m.querySelector('.ds-title canvas'));
  const card = m.querySelector('.ds-tk');
  requestAnimationFrame(() => m.classList.add('on'));
  const close = () => { m.classList.remove('on'); setTimeout(() => m.remove(), 400); removeEventListener('keydown', key); };
  const key = e => { if (e.key === 'Escape') close(); };
  addEventListener('keydown', key);
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('.d-tkm-x')) close(); });
  card.addEventListener('click', () => card.classList.toggle('flipped'));
}

/* ---------- 페이지 넘김 커튼: 오프닝과 같은 3D 벨벳 커튼이 닫혔다가(간판) 다시 열림 ---------- */
let TR_THREE = null;
export async function curtainTransition(G, labelHTML, mid, end) {
  const THREE = TR_THREE || (TR_THREE = await import(THREE_URL).catch(() => null));
  const el = document.createElement('div');
  el.className = 'd-trans';
  el.innerHTML = `<canvas class="ds-cv"></canvas><div class="ds-val" aria-hidden="true"></div>
    <div class="ds-sign" aria-hidden="true"><span>MIYEOK CINEMA</span><b>${labelHTML}</b></div>`;
  document.body.appendChild(el);
  const S = { p: 1, tie: 0, rope: 0, beam: 0, mot: 0, dim: 0.95, pre: 0, spot: 0.55, mamt: 0, mx: 9, my: 9 };
  const box = () => [innerWidth, innerHeight];
  const gl = THREE ? makeCurtain(THREE, el.querySelector('.ds-cv'), S, box) : null;
  if (!gl) { el.remove(); throw new Error('nogl'); }
  gl.resize();
  let raf = 0, alive = true;
  const loop = () => { if (!alive) return; raf = requestAnimationFrame(loop); gl.frame(); };
  loop();
  const onR = () => gl.resize(); addEventListener('resize', onR);
  const sign = el.querySelector('.ds-sign'), val = el.querySelector('.ds-val');
  const kill = () => { alive = false; cancelAnimationFrame(raf); removeEventListener('resize', onR); gl.dispose(); el.remove(); };
  G.timeline({ onComplete: () => { kill(); end(); } })
    .fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0)
    .fromTo(val, { yPercent: -100 }, { yPercent: 0, duration: 0.55, ease: 'power3.out' }, 0)
    /* 촤라락 닫힘: 천이 출렁이며 가운데로 */
    .to(S, { mot: 1, duration: 0.3 }, 0)
    .to(S, { p: 0, duration: 0.95, ease: 'power3.inOut' }, 0.05)
    .to(S, { mot: 0.15, duration: 0.8, ease: 'power2.out' }, 0.8)
    .fromTo(sign, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'expo.out' }, 0.85)
    .add(mid, 1.25)
    .to(sign, { opacity: 0, duration: 0.3 }, 1.6)
    /* 다시 열림 */
    .to(S, { mot: 1, duration: 0.3 }, 1.75)
    .to(S, { p: 1, duration: 1.3, ease: 'power3.inOut' }, 1.75)
    .to(val, { yPercent: -100, duration: 0.6, ease: 'power2.in' }, 2.55)
    .to(el, { opacity: 0, duration: 0.45 }, 2.65);
}
