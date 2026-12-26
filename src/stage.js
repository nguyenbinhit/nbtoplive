// Sân khấu 3D ở đầu trang: điện thoại phát video live thật, bấm quà nào quà đó bay vào rồi rơi xuống bục.
// Đóng gói: xem README.md (esbuild → assets/stage.js). Không sửa trực tiếp file trong assets/.
import {
  ACESFilmicToneMapping, AmbientLight, BoxGeometry, Color, CylinderGeometry,
  DirectionalLight, ExtrudeGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D,
  PCFSoftShadowMap, PerspectiveCamera, PMREMGenerator, Scene, Shape, ShapeGeometry, SphereGeometry,
  SRGBColorSpace, TextureLoader, TorusGeometry, Vector3, VideoTexture, WebGLRenderer,
} from 'three';
import { heartGeo, make, mat, mesh } from './gifts.js';

const $ = s => document.querySelector(s);
const hero = $('.hero'), canvas = $('#stage'), spot = $('#spot'), video = $('#live'), gifts = [...document.querySelectorAll('[data-gift]')];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 860px)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

let R;
try { R = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { R = null; }
if (R) start(); else hero.classList.add('nogl');   // không có WebGL: giữ khung video phẳng, ẩn phần tặng thử

function start() {
  R.outputColorSpace = SRGBColorSpace; R.toneMapping = ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
  R.shadowMap.enabled = true; R.shadowMap.type = PCFSoftShadowMap;
  const scene = new Scene(), cam = new PerspectiveCamera(30, 1, .1, 100);

  // ---- Ánh sáng studio: đèn hồng bên trái, xanh bên phải, trắng trên trần ----
  const room = new Scene(); room.background = new Color(0x1a0b2e);
  const lamp = (w, h, x, y, z, r, g = r, b = r) => { const m = new Mesh(new BoxGeometry(w, h, .1), new MeshBasicMaterial({ color: new Color(r, g, b) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  lamp(6, 3, 0, 8, 3, 9); lamp(2, 7, -8, 2, 3, 9, 1.4, 5); lamp(2, 7, 8, 2, 2, 1.6, 3.6, 10); lamp(7, 1, 0, 1, 9, 2.5);
  const pm = new PMREMGenerator(R); scene.environment = pm.fromScene(room, .03).texture; pm.dispose();
  scene.add(new AmbientLight(0xe9d4ff, .4));
  const sun = new DirectionalLight(0xffffff, 2.6); sun.position.set(-4, 9, 7); sun.castShadow = true;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 8, bottom: -4, near: 1, far: 26 }); scene.add(sun);

  // ---- Bục tròn ----
  const RAD = 2.95, silver = mat(0xe6e8ec, .22, .85), top = mat(0x4a1f6b, .3, .1), base = mat(0x8f0f3e, .22), neon = c => new MeshBasicMaterial({ color: c, toneMapped: false });
  const podium = new Group(); scene.add(podium);
  podium.add(mesh(new CylinderGeometry(RAD, RAD, .3, 96), top, 0, -.15, 0));
  const rim = mesh(new TorusGeometry(RAD, .07, 16, 128), neon(0xff5fa8), 0, -.02, 0); rim.rotation.x = Math.PI / 2; podium.add(rim);
  podium.add(mesh(new CylinderGeometry(RAD + .55, RAD + .7, .36, 96), base, 0, -.48, 0));
  const rim2 = mesh(new TorusGeometry(RAD + .6, .05, 12, 128), neon(0xffc24a), 0, -.31, 0); rim2.rotation.x = Math.PI / 2; podium.add(rim2);

  // ---- Vòng bóng đèn sân khấu phía sau điện thoại ----
  const BULB = 40, RING = 2.98, ringAt = new Vector3(0, 2.95, -1.25);
  const hoop = mesh(new TorusGeometry(RING, .13, 14, 120), mat(0x5b1a78, .25, .5), ringAt.x, ringAt.y, ringAt.z); scene.add(hoop);
  const bulbs = new InstancedMesh(new SphereGeometry(.085, 14, 10), new MeshBasicMaterial({ toneMapped: false }), BULB), bc = new Color(), bm = new Object3D();
  for (let i = 0; i < BULB; i++) { const a = i / BULB * Math.PI * 2; bm.position.set(ringAt.x + Math.cos(a) * RING, ringAt.y + Math.sin(a) * RING, ringAt.z + .14); bm.updateMatrix(); bulbs.setMatrixAt(i, bm.matrix); }
  const shine = (t, k) => { for (let i = 0; i < BULB; i++) { const w = clamp(.5 + .5 * Math.sin(i * .628 - t * 3.2) + k, 0, 1); bulbs.setColorAt(i, bc.setRGB(.55 + w * .45, .24 + w * .62, .2 + w * .32)); } bulbs.instanceColor.needsUpdate = true; };
  scene.add(bulbs); shine(0, 0);

  // ---- Điện thoại ----
  const W = 2.66, H = 5.63, D = .3;
  const rr = (w, h, r) => { const s = new Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const phone = new Group(); scene.add(phone);
  const body = mesh(new ExtrudeGeometry(rr(W, H, .36), { depth: D - .1, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 5, curveSegments: 20 }), mat(0x9a9da6, .22, .95));
  body.position.z = -(D - .1) / 2; phone.add(body);
  const glass = new Mesh(new ShapeGeometry(rr(W - .04, H - .04, .33), 20), mat(0x050506, .12)); glass.position.z = D / 2 + .002; phone.add(glass);
  const sg = new ShapeGeometry(rr(W - .14, H - .14, .28), 20), sp = sg.attributes.position, su = sg.attributes.uv;
  for (let i = 0; i < sp.count; i++) su.setXY(i, sp.getX(i) / (W - .14) + .5, sp.getY(i) / (H - .14) + .5);
  const screenMat = new MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const screen = new Mesh(sg, screenMat); screen.position.z = D / 2 + .008; phone.add(screen);
  const use = t => { t.colorSpace = SRGBColorSpace; screenMat.map = t; screenMat.needsUpdate = true; dirty = true; };
  let dirty = true;
  new TextureLoader().load(video.poster, t => { if (!screenMat.map) use(t); });
  if (!still) { const go = () => { if (!(screenMat.map && screenMat.map.isVideoTexture)) use(new VideoTexture(video)); }; video.readyState >= 2 ? go() : video.addEventListener('loadeddata', go, { once: true }); }
  const PY = H / 2 + .1; phone.position.set(0, PY, -.35);
  phone.add(mesh(new BoxGeometry(1.5, .16, .9), silver, 0, -H / 2 - .06, 0));

  // ---- 5 món quà (dựng một lần, mỗi lần tặng chỉ nhân bản) ----
  const proto = {}, SIZE = .5; for (const k in make) proto[k] = make[k]();
  const burstColor = { tim: 0xff3b57, banh: 0xff8fbb, vuong: 0xffc62e, kim: 0x86e8ff, hop: 0x9a78ff };

  // ---- Ảnh trên nút lấy từ chính mẫu 3D ----
  {
    const s2 = new Scene(); s2.environment = scene.environment; const l = new DirectionalLight(0xffffff, 2.4); l.position.set(-2, 4, 5); s2.add(l, new AmbientLight(0xffffff, .5));
    const c2 = new PerspectiveCamera(28, 1, .1, 20); c2.position.set(0, .55, 3.5); c2.lookAt(0, .02, 0);
    R.setPixelRatio(1); R.setSize(144, 144, false);
    const turn = { tim: [0, -.3], banh: [-.35, -.35], vuong: [.12, .3], kim: [.1, .25], hop: [.12, .6] };
    for (const b of gifts) { const o = proto[b.dataset.gift].clone(); o.rotation.set(...turn[b.dataset.gift], 0); s2.add(o); R.render(s2, c2); b.querySelector('img').src = canvas.toDataURL(); s2.remove(o); }
  }

  // ---- Hạt nổ ----
  const N = small ? 90 : 160, bits = new InstancedMesh(heartGeo, mat(0xffffff, .3), N), P = Array.from({ length: N }, () => ({ t: 9, p: new Vector3(), v: new Vector3(), r: 0, s: 0 })), dum = new Object3D();
  bits.frustumCulled = false; scene.add(bits); let head = 0; const col = new Color();
  for (let i = 0; i < N; i++) { bits.setColorAt(i, col.set(0xffffff)); dum.scale.setScalar(0); dum.updateMatrix(); bits.setMatrixAt(i, dum.matrix); }
  function burst(at, kind) {
    const n = small ? 26 : 44;
    for (let i = 0; i < n; i++) { const b = P[head], a = rnd(0, 6.28), u = rnd(.2, 1); b.t = 0; b.p.copy(at); b.v.set(Math.cos(a) * u * 4.2, Math.sin(a) * u * 3.6 + 2, rnd(.8, 4)); b.s = rnd(.08, .22); b.r = rnd(-5, 5); bits.setColorAt(head, col.set(i % 4 ? burstColor[kind] : 0xffffff)); head = (head + 1) % N; }
    bits.instanceColor.needsUpdate = true;
  }

  // ---- Quà: bay vào màn hình → nổ → rơi, nằm lại trên bục ----
  const MAX = small ? 12 : 18, live = [], tmp = new Vector3();
  let kick = 0, kickX = 0;
  function add(kind, pos, vel, fly) {
    const o = proto[kind].clone(); o.scale.setScalar(SIZE * 2 * .62); scene.add(o); o.position.copy(pos);
    const it = { o, kind, v: vel, w: new Vector3(rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)), r: .36, fly, t: 0, from: pos.clone(), rest: 0, die: 0 };
    live.push(it); const on = live.filter(x => !x.die); if (on.length > MAX) on[0].die = .001; return it;
  }
  function send(kind) {
    if (still) { add(kind, new Vector3(rnd(-2.4, 2.4), .4, rnd(1, 2.4)), new Vector3(), null); for (let i = 0; i < 90; i++) step(1 / 60); dirty = true; return; }
    const side = small ? rnd(-1.6, 1.6) : rnd(-5.5, -3.8);
    add(kind, new Vector3(side, small ? -1.6 : .2, 6.5), new Vector3(), new Vector3(rnd(-.45, .45), PY + rnd(-.4, 1.1), .1));
  }
  function step(dt) {
    for (const g of live) {
      const p = g.o.position;
      if (g.die) { g.die += dt * 2.2; g.o.scale.setScalar(Math.max(.001, SIZE * 1.24 * (1 - g.die))); continue; }
      if (g.fly) {
        g.t += dt / .72; const k = clamp(g.t, 0, 1), e = k * k * (3 - 2 * k);
        p.lerpVectors(g.from, g.fly, e); p.y += Math.sin(k * Math.PI) * 1.5; g.o.rotation.x += dt * 7; g.o.rotation.y += dt * 9; g.o.scale.setScalar(SIZE * 1.24 * (1 + Math.sin(k * Math.PI) * .7));
        if (k >= 1) { burst(p, g.kind); kick = 1; kickX = p.x; g.fly = null; const s = p.x < 0 ? -1 : 1; g.v.set(s * rnd(.4, 2.6), rnd(2.2, 3.8), rnd(1.5, 3.2)); g.o.scale.setScalar(SIZE * 1.24); }
        continue;
      }
      if (g.rest > .5) continue;
      g.v.y -= 11 * dt; p.addScaledVector(g.v, dt);
      g.o.rotation.x += g.w.x * dt; g.o.rotation.y += g.w.y * dt; g.o.rotation.z += g.w.z * dt;
      if (p.y < g.r) { p.y = g.r; if (g.v.y < 0) g.v.y *= -.34; const f = Math.exp(-dt * 5); g.v.x *= f; g.v.z *= f; g.w.multiplyScalar(f); }
      const q = Math.hypot(p.x, p.z), lim = RAD - g.r - .08;                                      // không lăn khỏi bục
      if (q > lim) { p.x *= lim / q; p.z *= lim / q; g.v.x *= -.3; g.v.z *= -.3; }
      if (Math.abs(p.x) < W / 2 + g.r * .8 && p.z < .15 + g.r && p.z > -1.1) {                    // không xuyên qua điện thoại
        if (Math.abs(p.x) > W / 2) p.x = Math.sign(p.x) * (W / 2 + g.r * .8); else { p.z = .15 + g.r; if (g.v.z < 0) g.v.z *= -.4; }
      }
      g.rest = g.v.lengthSq() < .06 && p.y <= g.r * 2.6 ? g.rest + dt : 0;
    }
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {              // các món đẩy nhau ra
      const a = live[i], b = live[j]; if (a.fly || b.fly || a.die || b.die || (a.rest > .5 && b.rest > .5)) continue;
      tmp.subVectors(b.o.position, a.o.position); const d = tmp.length() || .01, m = a.r + b.r - d; if (m <= 0) continue;
      tmp.multiplyScalar(m / d / 2); a.o.position.sub(tmp); b.o.position.add(tmp); if (m > .04) { a.rest = b.rest = 0; } tmp.multiplyScalar(3); a.v.sub(tmp); b.v.add(tmp);
      a.o.position.y = Math.max(a.r, a.o.position.y); b.o.position.y = Math.max(b.r, b.o.position.y);
    }
    for (let i = live.length - 1; i >= 0; i--) if (live[i].die >= 1) { scene.remove(live[i].o); live.splice(i, 1); }
    let any = false;
    P.forEach((b, i) => { if (b.t > 1.5) return; any = true; b.t += dt; b.v.y -= 7 * dt; b.p.addScaledVector(b.v, dt); dum.position.copy(b.p); dum.rotation.set(b.r * b.t, b.r * b.t, b.t * 3); dum.scale.setScalar(b.t > 1.5 ? 0 : b.s * clamp((1.5 - b.t) * 2, 0, 1)); dum.updateMatrix(); bits.setMatrixAt(i, dum.matrix); });
    if (any) bits.instanceMatrix.needsUpdate = true;
  }

  // ---- Khung nhìn: đặt sân khấu đúng vào ô #spot của bố cục ----
  const VIEW = 7.6, MID = 2.62;
  let ratio = Math.min(devicePixelRatio || 1, small ? 1.75 : 2), slow = 0, seenF = 0;
  function fit() {
    const h = hero.getBoundingClientRect(), s = spot.getBoundingClientRect(); if (!h.width || !s.height) return;
    R.setPixelRatio(ratio); R.setSize(h.width, h.height, false);
    const size = Math.min(s.height, s.width * VIEW / 6.7), d = VIEW * h.height / (size * 2 * Math.tan(cam.fov * Math.PI / 360));
    cam.aspect = h.width / h.height; cam.far = d + 40; cam.near = Math.max(.1, d - 30);
    cam.position.set(0, MID + d * .17, d * .985); cam.lookAt(0, MID, 0);
    cam.setViewOffset(h.width, h.height, h.width / 2 - (s.left + s.width / 2 - h.left), h.height / 2 - (s.top + s.height / 2 - h.top), h.width, h.height); cam.updateProjectionMatrix(); dirty = true;
  }
  new ResizeObserver(fit).observe(hero); fit();

  // ---- Người dùng ----
  let mx = 0, my = 0, touched = 0;
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  hero.addEventListener('gift', e => { touched = performance.now(); send(e.detail); });

  // Vài món nằm sẵn trên bục ngay từ khung hình đầu
  const kinds = Object.keys(make);
  [[-1.95, .8], [-1.15, 1.9], [1.95, 1], [1.05, 1.95], [2.4, -.2], [-2.4, -.3], [0, 1.6]].slice(0, small ? 5 : 7).forEach(([x, z], i) => { const g = add(kinds[i % 5], new Vector3(x, .36, z), new Vector3(), null); g.o.rotation.set(rnd(-.4, .3), rnd(-.6, .6), rnd(-.4, .4)); g.w.set(0, 0, 0); });

  let seen = true, last = 0, auto = 1.4, k = 0, ry = -.32, rx = 0;
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (still) return; seen ? video.play().catch(() => {}) : video.pause(); }).observe(hero);
  function frame(now) {
    requestAnimationFrame(frame);
    if (!seen || document.hidden) { last = now; return; }
    const dt = Math.min(.12, (now - last) / 1000 || .016); last = now;
    if (still) { if (dirty) { phone.rotation.y = -.32; R.render(scene, cam); dirty = false; } return; }
    if (now - touched > 9000 && (auto -= dt) < 0) { send(kinds[k++ % 5]); auto = 3.6; }   // không ai bấm thì tự diễn
    for (let left = dt; left > .0005; left -= .025) step(Math.min(.025, left));                    // máy yếu vẫn đúng tốc độ
    const sc = clamp(scrollY / innerHeight, 0, 1);
    ry += ((-.32 + mx * .5 + Math.sin(now / 2600) * .05 + sc * .9) - ry) * Math.min(1, dt * 4); rx += (my * .12 - rx) * Math.min(1, dt * 4);
    kick *= Math.exp(-dt * 5); const j = kick * Math.sin(kick * 14);
    phone.rotation.set(rx - kick * .16, ry + j * .05 * Math.sign(kickX || 1), j * .025); phone.position.z = -.35 - kick * .22;
    shine(now / 1000, kick * .8); R.render(scene, cam);
    if (++seenF > 30) { slow += dt > .026 ? 1 : -.5; if (slow < 0) slow = 0; if (slow > 40 && ratio > 1) { ratio = Math.max(1, ratio * .75); slow = 0; fit(); } }   // máy yếu: giảm độ nét, giữ mượt
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); hero.classList.remove('gl'); hero.classList.add('nogl'); });
  hero.classList.add('gl'); requestAnimationFrame(frame);
}
