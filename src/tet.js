// Cảnh 3D trong thông báo bộ Tết: màn live lật qua từng khung thật của app, hũ quà, các bé, đèn lồng, đồng tiền, hoa rơi.
// home.js chỉ nạp file này khi thông báo mở. Ảnh trong assets/tet/ chụp thẳng từ app. Đóng gói: xem README.md. Không sửa trực tiếp file trong assets/.
import {
  ACESFilmicToneMapping, AdditiveBlending, AmbientLight, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color, ConeGeometry, CylinderGeometry,
  DirectionalLight, DoubleSide, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, Path, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, Points, PointsMaterial, Scene, Shape, ShapeGeometry, SRGBColorSpace, TextureLoader, Vector2, WebGLRenderer,
} from 'three';

const W = 2.36, H = 4.2, PAIRS = [['maidao', 'tetvang'], ['phuong', 'tetphuong'], ['lansu', 'tetlanloc'], ['sen', 'tetsen']], HOLD = 3.6;
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const out = t => 1 - (1 - clamp(t, 0, 1)) ** 3, back = t => { t = clamp(t, 0, 1) - 1; return 1 + 2.3 * t ** 3 + 1.3 * t * t; };
const rr = (w, h, r) => { const s = new Shape(), x = w / 2, y = h / 2; s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.absarc(r - x, y - r, r, Math.PI / 2, Math.PI); s.absarc(r - x, r - y, r, Math.PI, Math.PI * 1.5); s.absarc(x - r, r - y, r, Math.PI * 1.5, Math.PI * 2); s.closePath(); return s; };
const uv = (g, w, h) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; };

// box: thẻ <dialog>, spot: ô dành chỗ cho màn live. Trả về { stop }. Không có WebGL thì ném lỗi, trang giữ ảnh tĩnh.
export async function mount(box, canvas, spot) {
  const R = new WebGLRenderer({ canvas, alpha: true, antialias: true }), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  R.outputColorSpace = SRGBColorSpace; R.toneMapping = ACESFilmicToneMapping; R.toneMappingExposure = 1.2;
  const scene = new Scene(), cam = new PerspectiveCamera(26, 1, .1, 60), load = n => new TextureLoader().loadAsync('assets/tet/' + n + '.webp').then(t => { t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; });
  const [frames, jars, kids] = await Promise.all([Promise.all(PAIRS.map(p => load('khung-' + p[0]))), Promise.all(PAIRS.map(p => load('hu-' + p[1]))), Promise.all(['aodo', 'lan'].map(k => load('be-' + k)))]);

  // Ánh sáng ấm: trần trắng, hai bên vàng và đỏ
  const room = new Scene(); room.background = new Color(0x3a0a08);
  const lamp = (w, h, x, y, z, r, g, b) => { const m = new Mesh(new BoxGeometry(w, h, .1), new MeshBasicMaterial({ color: new Color(r, g, b) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  lamp(7, 3, 0, 8, 4, 9, 8, 6.5); lamp(2, 8, -8, 1, 4, 9, 5, 1.8); lamp(2, 8, 8, 1, 3, 8, 3, 1.6); lamp(8, 1.4, 0, 0, 10, 3, 2.6, 2);
  const pm = new PMREMGenerator(R); scene.environment = pm.fromScene(room, .03).texture; pm.dispose();
  const sun = new DirectionalLight(0xfff0d8, 2.4); sun.position.set(-3, 6, 7); scene.add(sun, new AmbientLight(0xffd9c0, .5));
  const gold = new MeshStandardMaterial({ color: 0xffbf47, metalness: 1, roughness: .27, emissive: 0x7a3a00, emissiveIntensity: .35 });

  // Màn live viền vàng
  const card = new Group(); scene.add(card);
  const rim = new Mesh(new ExtrudeGeometry(rr(W + .16, H + .16, .26), { depth: .12, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 4, curveSegments: 14 }), gold); rim.position.z = -.16; card.add(rim);
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const x = cv.getContext('2d'), gr = x.createLinearGradient(0, 0, 40, 128); gr.addColorStop(0, '#6d3a52'); gr.addColorStop(.55, '#3b1f3d'); gr.addColorStop(1, '#1f1226'); x.fillStyle = gr; x.fillRect(0, 0, 64, 128);
  const bgT = new CanvasTexture(cv); bgT.colorSpace = SRGBColorSpace;
  const pic = (map, z, g) => { const m = new Mesh(g, new MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false })); m.position.z = z; return m; };
  const scr = uv(new ShapeGeometry(rr(W, H, .2), 14), W, H), glass = pic(bgT, .02, scr), fr = pic(frames[0], .06, scr); glass.renderOrder = 1; fr.renderOrder = 2; card.add(glass, fr);
  const jar = pic(jars[0], .5, new PlaneGeometry(1.72, 1.72).translate(0, .86, 0)); jar.position.y = -1.42; jar.renderOrder = 4; card.add(jar);
  const kid = kids.map((t, i) => { const m = pic(t, .95 + i * .1, new PlaneGeometry(1.14, 1.52).translate(0, .76, 0)); m.position.set(i ? 1.2 : -1.2, -2.42, .95 + i * .1); m.renderOrder = 6 + i; scene.add(m); return m; });

  // Đèn lồng: thân lụa có múi, nắp vàng, tua đỏ, đung đưa theo dây
  const silk = new MeshStandardMaterial({ color: 0xe01a22, roughness: .42, emissive: 0xff2a08, emissiveIntensity: .4, side: DoubleSide }), silk2 = new MeshStandardMaterial({ color: 0xc8101c, roughness: .7 });
  const body = new LatheGeometry(Array.from({ length: 25 }, (_, i) => { const a = -1.25 + i / 24 * 2.5; return new Vector2(Math.cos(a) * .36, Math.sin(a) * .29); }), 72), bp = body.attributes.position;
  for (let i = 0; i < bp.count; i++) { const a = Math.atan2(bp.getZ(i), bp.getX(i)), k = .93 + .07 * Math.abs(Math.cos(a * 6)); bp.setX(i, bp.getX(i) * k); bp.setZ(i, bp.getZ(i) * k); } body.computeVertexNormals();
  const lan = [[-1.72, 1.5, .75, .5], [1.78, 1.72, .5, .62], [1.5, .95, .9, .36]].map(([px, py, pz, s], i) => {
    const g = new Group(), add = (geo, m, y) => { const o = new Mesh(geo, m); o.position.y = y; g.add(o); }, L = 3;
    add(new CylinderGeometry(.008, .008, L), gold, -L / 2); add(body, silk, -L - .3); for (const d of [-.02, -.58]) add(new CylinderGeometry(.14, .14, .06, 28), gold, -L + d); add(new CylinderGeometry(.03, .03, .1, 12), gold, -L - .66); add(new ConeGeometry(.055, .5, 14), silk2, -L - .92);
    g.scale.setScalar(s * 1.7); g.position.set(px, py + (L + .3) * s * 1.7, pz); g.userData = { i, y: g.position.y }; scene.add(g); return g;
  });

  // Đồng tiền xưa, lỗ vuông
  const cs = new Shape(), hole = new Path(); cs.absarc(0, 0, .2, 0, Math.PI * 2); hole.moveTo(-.06, -.06); hole.lineTo(-.06, .06); hole.lineTo(.06, .06); hole.lineTo(.06, -.06); hole.closePath(); cs.holes.push(hole);
  const cg = new ExtrudeGeometry(cs, { depth: .025, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 3, curveSegments: 28 }).center();
  const coins = [[-1.75, .25, .6, 1], [1.72, -.3, .8, .8], [-1.62, -1, .2, .7], [1.86, .3, -.2, .9]].map(([a, b, c, s], i) => { const m = new Mesh(cg, gold); m.position.set(a, b, c); m.scale.setScalar(s); m.userData = { y: b, i }; scene.add(m); return m; });

  // Cánh hoa mai, đào rơi khắp thông báo
  const ps = new Shape(); ps.moveTo(0, -.5); ps.bezierCurveTo(.55, -.2, .5, .45, .1, .5); ps.lineTo(0, .4); ps.lineTo(-.1, .5); ps.bezierCurveTo(-.5, .45, -.55, -.2, 0, -.5);
  const pg = new ShapeGeometry(ps, 10), pp = pg.attributes.position; for (let i = 0; i < pp.count; i++) pp.setZ(i, (pp.getX(i) ** 2 + pp.getY(i) ** 2) * .55); pg.computeVertexNormals();
  const N = 34, petals = new InstancedMesh(pg, new MeshStandardMaterial({ side: DoubleSide, roughness: .7 }), N), P = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), z: rnd(-1.2, 1.4), v: rnd(.05, .1), a: rnd(0, 7), w: rnd(.5, 1.4), s: rnd(.08, .15) })), d = new Object3D(), col = new Color();
  P.forEach((p, i) => petals.setColorAt(i, col.set(i % 2 ? 0xffc928 : 0xff8fb0))); petals.frustumCulled = false; scene.add(petals);

  // Pháo hoa chào lúc mở
  const dot = document.createElement('canvas'); dot.width = dot.height = 32; const q = dot.getContext('2d'), rg = q.createRadialGradient(16, 16, 0, 16, 16, 16); rg.addColorStop(0, '#fff'); rg.addColorStop(.3, 'rgba(255,255,255,.8)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = rg; q.fillRect(0, 0, 32, 32);
  const dt = new CanvasTexture(dot), fire = [[-1.5, 1.25, .2, 0xffd04a], [1.6, 1.5, .55, 0xffa0b8], [0, 2.1, .9, 0xffe9a8]].map(([a, b, at, c]) => {
    const n = 90, dir = Array.from({ length: n }, () => { const u = rnd(0, 6.283), v = rnd(-1, 1), r = Math.sqrt(1 - v * v), k = rnd(.75, 1.05); return [Math.cos(u) * r * k, v * k, Math.sin(u) * r * k]; }), g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3));
    const m = new Points(g, new PointsMaterial({ map: dt, color: c, size: .11, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false })); m.position.set(a, b, -.6); m.frustumCulled = false; m.renderOrder = 0; scene.add(m); return { m, dir, at, g };
  });

  let vw = 1, vh = 1, raf = 0, t = 0, last = 0, at = 0, turn = 0, mx = 0, my = 0, ex = 0, ey = 0;
  function fit() {
    const b = box.getBoundingClientRect(), s = spot.getBoundingClientRect(), w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); const k = Math.max(5.05 / s.height, 4.15 / s.width); vh = k * h; vw = k * w;
    cam.aspect = w / h; cam.position.z = vh / 2 / Math.tan(cam.fov * Math.PI / 360); const cx = s.left - b.left - box.clientLeft + s.width / 2, cy = s.top - b.top - box.clientTop + s.height / 2;
    cam.setViewOffset(w, h, w / 2 - cx, h / 2 - cy, w, h); vh *= 1 + 2 * Math.abs(cy / h - .5); vw *= 1 + 2 * Math.abs(cx / w - .5);
  }
  function draw() {
    ex += (mx - ex) * .07; ey += (my - ey) * .07;
    const T = still ? 9 : t, inn = back(T / .9), f = clamp((t - turn) / .8, 0, 1), flip = still || !turn ? 0 : f < .5 ? out(f * 2) * f * Math.PI : -(1 - out(f * 2 - 1)) * Math.PI / 2;
    if (turn && f >= .5 && fr.material.map !== frames[at]) { fr.material.map = frames[at]; jar.material.map = jars[at]; }
    card.rotation.set(-ey * .1 + Math.sin(T * .7) * .015, flip + ex * .24 + Math.sin(T * .5) * .1 - .06, 0); card.scale.setScalar(.6 + .4 * inn); card.position.y = Math.sin(T * .9) * .03;
    const j = still || !turn ? back((T - .5) / .7) : f < .5 ? 1 - out(f * 2) : back((t - turn - .4) / .7); jar.scale.set(Math.max(.001, j), Math.max(.001, j) * (1 + Math.sin(T * 2.2) * .008), 1);
    kid.forEach((m, i) => { const h = Math.abs(Math.sin(T * 2.4 + i * 1.6)); m.position.y = -2.42 - 2 * (1 - back((T - .55 - i * .15) / .7)) + h * .07; m.rotation.z = Math.sin(T * 2.4 + i * 1.6) * .045; m.position.x = (i ? 1.2 : -1.2) + ex * .1; });
    lan.forEach(g => { const { i, y } = g.userData; g.position.y = y + 3 * (1 - back((T - .2 - i * .14) / .9)); g.rotation.z = Math.sin(T * 1.1 + i * 1.9) * .035; g.rotation.y = T * .25 + i; });
    coins.forEach(m => { const { i, y } = m.userData; m.position.y = y + Math.sin(T * 1.1 + i * 2) * .09; m.rotation.y = T * (1 + i * .12) + i; m.rotation.x = .2; });
    P.forEach((p, i) => { const y = (p.y + T * p.v) % 1; d.position.set((p.x - .5) * vw * 1.1 + Math.sin(T * p.w + p.a) * .25, (.5 - y) * vh * 1.15, p.z); d.rotation.set(T * p.w + p.a, Math.sin(T * p.w + p.a), T * .5 + p.a); d.scale.setScalar(p.s); d.updateMatrix(); petals.setMatrixAt(i, d.matrix); }); petals.instanceMatrix.needsUpdate = true;
    fire.forEach(({ m, dir, at: a, g }) => { const h = T - a; m.visible = !still && h > 0 && h < 2; if (!m.visible) return; const r = 1.25 * (1 - Math.exp(-h * 3)), p = g.attributes.position; dir.forEach((v, i) => p.setXYZ(i, v[0] * r, v[1] * r - h * h * .16, v[2] * r)); p.needsUpdate = true; m.material.opacity = clamp((2 - h) / 1.2, 0, 1); });
    R.render(scene, cam);
  }
  function step(now) { raf = requestAnimationFrame(step); t += Math.min(.05, (now - last) / 1000); last = now; if (t - turn > HOLD + (turn ? .8 : 0)) { turn = t; at = (at + 1) % PAIRS.length; } draw(); }
  const move = e => { if (e.pointerType !== 'mouse') return; const b = box.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width * 2 - 1; my = 1 - (e.clientY - b.top) / b.height * 2; };
  const size = new ResizeObserver(() => { fit(); draw(); }); fit(); await Promise.all([...frames, ...jars].map(m => R.initTexture(m))); size.observe(box);
  if (still) draw(); else { box.addEventListener('pointermove', move); last = performance.now(); raf = requestAnimationFrame(step); }
  return { stop() { cancelAnimationFrame(raf); size.disconnect(); box.removeEventListener('pointermove', move); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); R.dispose(); R.forceContextLoss(); } };
}
