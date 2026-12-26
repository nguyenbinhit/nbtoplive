// Ba biểu tượng 3D (Messenger, Zalo, Gmail) trong bảng liên hệ. site.js chỉ nạp file này khi khách sắp mở bảng.
// Đóng gói: xem README.md (esbuild → assets/contact.js). Không sửa trực tiếp file trong assets/.
import {
  ACESFilmicToneMapping, AmbientLight, BoxGeometry, Color, DirectionalLight, ExtrudeGeometry, Float32BufferAttribute, Group,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, Path, PerspectiveCamera, PMREMGenerator, Scene, Shape, SRGBColorSpace, WebGLRenderer,
} from 'three';

const mat = (color, roughness = .28) => new MeshStandardMaterial({ color, roughness });
const poly = pts => { const s = new Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
const solid = (shape, depth, bevel, z, m) => {
  const o = new Mesh(new ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 6, curveSegments: 40 }), m);
  o.position.z = z; return o;
};
const round = (w, h, r) => { const s = new Shape(), x = w / 2, y = h / 2; s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.absarc(r - x, y - r, r, Math.PI / 2, Math.PI); s.absarc(r - x, r - y, r, Math.PI, Math.PI * 1.5); s.absarc(x - r, r - y, r, Math.PI * 1.5, Math.PI * 2); s.closePath(); return s; };
// Chuyển màu từ dưới lên trên cho khối
const shade = (o, low, high) => {
  const p = o.geometry.attributes.position, a = new Color(low), b = new Color(high), c = new Color(), out = [];
  for (let i = 0; i < p.count; i++) { c.lerpColors(a, b, Math.min(1, Math.max(0, p.getY(i) / 20 + .5))); out.push(c.r, c.g, c.b); }
  o.geometry.setAttribute('color', new Float32BufferAttribute(out, 3)); o.material.vertexColors = true; return o;
};

// Mỗi biểu tượng vẽ trong ô 24 × 24, tâm ở gốc toạ độ
const make = {
  fb() {
    const g = new Group(), s = new Shape(), R = 9.1, cy = .3;
    s.absarc(0, cy, R, Math.atan2(-8.6, -2.9), Math.atan2(-6.3, -6.5) + Math.PI * 2);
    s.lineTo(-6.2, -8.7); s.quadraticCurveTo(-6, -9.7, -5, -9.3); s.closePath();
    g.add(shade(solid(s, 2.6, 1, -2.3, mat(0xffffff, .24)), 0x0052f5, 0x20a4ff));
    g.add(solid(poly([[6, 2.5], [3.1, -2.1], [1, -2.5], [-1.4, -.8], [-2.2, -.8], [-5.3, -3.1], [-6, -2.5], [-3.1, 2.1], [-1, 2.5], [1.4, .8], [2.2, .8], [5.3, 3.1]]), .7, .35, 1.2, mat(0xffffff, .35)));
    return g;
  },
  zl() {
    const g = new Group(), w = mat(0xffffff, .35), t = new Group();
    g.add(shade(solid(round(19, 19, 5.4), 2.6, 1, -2.3, mat(0xffffff, .24)), 0x0050e0, 0x1b86ff));
    const ring = x => { const s = new Shape(), h = new Path(); s.absarc(x, 2.35, 2.35, 0, Math.PI * 2); h.absarc(x, 2.35, 1.15, 0, Math.PI * 2, true); s.holes.push(h); return s; };
    const bar = (x, h) => poly([[x, 0], [x + 1.25, 0], [x + 1.25, h], [x, h]]);
    [poly([[0, 6.6], [4.3, 6.6], [4.3, 5.4], [1.8, 1.25], [4.4, 1.25], [4.4, 0], [-.1, 0], [-.1, 1.2], [2.4, 5.35], [0, 5.35]]),
      ring(7.45), bar(8.6, 4.7), bar(10.75, 6.8), ring(15.1)].forEach(s => t.add(solid(s, .7, .12, 0, w)));
    t.scale.set(.96, 1, 1); t.position.set(-8.35, -3.1, 1.2); g.add(t); return g;
  },
  gm() {
    const g = new Group(), at = pts => poly(pts.map(([x, y]) => [(x - 96) * .232, (75 - y) * .232]));
    g.add(solid(round(19.4, 14.2, 1.6), 2, .7, -2, mat(0xffffff, .4)));
    const add = (c, z, pts) => g.add(solid(at(pts), .7, .12, z, mat(c, .32)));
    add(0x4285f4, .75, [[52, 57], [72, 72], [72, 108], [56, 108], [53, 106.5], [52, 104]]);
    add(0x34a853, .75, [[140, 57], [120, 72], [120, 108], [136, 108], [139, 106.5], [140, 104]]);
    add(0xc5221f, .95, [[52, 51], [54, 45.5], [59, 42.5], [65, 43], [72, 48], [72, 74], [52, 59]]);
    add(0xfbbc04, .95, [[140, 51], [138, 45.5], [133, 42.5], [127, 43], [120, 48], [120, 74], [140, 59]]);
    add(0xea4335, 1.15, [[72, 48], [96, 66], [120, 48], [120, 74], [96, 92], [72, 74]]);
    return g;
  },
};

// box: khung danh sách; trả về { show, hide }. Không có WebGL thì ném lỗi, trang giữ biểu tượng phẳng.
export function mount(box) {
  const canvas = document.createElement('canvas'); canvas.className = 'lh-3d'; canvas.setAttribute('aria-hidden', 'true');
  const R = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  R.outputColorSpace = SRGBColorSpace; R.toneMapping = ACESFilmicToneMapping; R.toneMappingExposure = 1.25;
  const scene = new Scene(), cam = new PerspectiveCamera(14, 1, 10, 4000), still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const room = new Scene(); room.background = new Color(0x4a4650);
  const lamp = (w, h, x, y, z, v) => { const m = new Mesh(new BoxGeometry(w, h, .1), new MeshBasicMaterial({ color: new Color(v, v, v) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  lamp(6, 3, 0, 8, 3, 8); lamp(2, 7, -8, 2, 3, 5); lamp(2, 7, 8, 1, 3, 3); lamp(6, 2, 0, 2, 9, 1.6);
  const pm = new PMREMGenerator(R); scene.environment = pm.fromScene(room, .04).texture; pm.dispose();
  scene.add(new AmbientLight(0xffffff, .5)); const sun = new DirectionalLight(0xffffff, 1.9); sun.position.set(-3, 5, 6); scene.add(sun);

  const rows = [...box.querySelectorAll('[data-i]')].map((a, i) => {
    const o = make[a.dataset.i](), it = { o, ic: a.querySelector('.lh-ic'), i, hot: false, pop: 0, spin: 0, goal: 0 }; scene.add(o);
    const on = () => { if (it.hot) return; it.hot = true; it.goal += Math.PI * 2; }, off = () => { it.hot = a.matches(':hover, :focus-visible'); };
    a.addEventListener('pointerenter', on); a.addEventListener('focus', () => a.matches(':focus-visible') && on());
    a.addEventListener('pointerleave', off); a.addEventListener('blur', off); return it;
  });

  // 1 đơn vị = 1 px, nên biểu tượng nằm đúng ô .lh-ic của HTML
  function fit() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(w, h, false);
    const d = h / 2 / Math.tan(cam.fov * Math.PI / 360); cam.aspect = w / h; cam.position.set(0, 0, d); cam.near = d / 4; cam.far = d * 2; cam.updateProjectionMatrix();
    for (const r of rows) {                                                            // offset*: không dính hiệu ứng thu phóng của bảng
      let x = r.ic.offsetWidth / 2, y = r.ic.offsetHeight / 2; for (let e = r.ic; e && e !== box; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
      r.x = x - canvas.offsetLeft - w / 2; r.y = h / 2 - (y - canvas.offsetTop); r.k = r.ic.offsetWidth / 24;
    }
  }

  let raf = 0, t0 = 0, last = 0;
  function frame(now) {
    raf = still ? 0 : requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || .016), t = (now - t0) / 1000; last = now;
    for (const r of rows) {
      const k = still ? 1 : Math.min(1, Math.max(0, (t - r.i * .07) / .55)), u = k - 1, e = 1 + 2.4 * u * u * u + 1.4 * u * u;   // nảy nhẹ khi hiện ra
      r.pop += ((r.hot ? 1 : 0) - r.pop) * (1 - Math.exp(-dt * 12)); r.spin += (r.goal - r.spin) * (1 - Math.exp(-dt * 7));
      const sway = still ? 0 : Math.sin(now / 1100 + r.i * 1.3);
      r.o.position.set(r.x, r.y, 0); r.o.scale.setScalar(Math.max(.001, r.k * e * (1 + r.pop * .1)));
      r.o.rotation.set(.2 + sway * .04, -.36 + sway * .12 + (still ? 0 : r.spin) - (1 - k) * 2.6, 0);
    }
    R.render(scene, cam);
  }
  const hide = () => { cancelAnimationFrame(raf); raf = 0; };
  const show = () => { hide(); fit(); t0 = last = performance.now(); rows.forEach(r => { r.spin = r.goal = 0; }); frame(t0); };
  canvas.addEventListener('webglcontextlost', () => { hide(); box.classList.remove('gl'); canvas.remove(); });
  box.append(canvas); box.classList.add('gl');
  new ResizeObserver(() => { fit(); if (still) frame(performance.now()); }).observe(box);
  return { show, hide };
}
