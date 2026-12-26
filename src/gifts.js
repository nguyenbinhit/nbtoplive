// 5 món quà 3D, dùng chung cho sân khấu đầu trang (stage.js) và công cụ vẽ ảnh minh hoạ (tools/art.js)
import { BoxGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, Shape, SphereGeometry, TorusGeometry } from 'three';
export const mat = (color, roughness = .3, metalness = 0) => new MeshStandardMaterial({ color, roughness, metalness });
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const silver = mat(0xe6e8ec, .22, .85);
export const make = {};
export const gold = mat(0xffbe1a, .24, .45), pink = mat(0xff6fa5, .28);
const heartShape = new Shape(); heartShape.moveTo(0, -.5); heartShape.bezierCurveTo(-.2, -.3, -.62, -.05, -.62, .24); heartShape.bezierCurveTo(-.62, .5, -.42, .6, -.29, .6); heartShape.bezierCurveTo(-.13, .6, -.03, .5, 0, .4); heartShape.bezierCurveTo(.03, .5, .13, .6, .29, .6); heartShape.bezierCurveTo(.42, .6, .62, .5, .62, .24); heartShape.bezierCurveTo(.62, -.05, .2, -.3, 0, -.5);
export const heartGeo = new ExtrudeGeometry(heartShape, { depth: .16, bevelEnabled: true, bevelSize: .1, bevelThickness: .14, bevelSegments: 8, curveSegments: 18 }); heartGeo.center();
make.tim = () => { const g = new Group(); const m = mesh(heartGeo, mat(0xff1f3d, .16)); m.scale.setScalar(.82); g.add(m); return g; };
make.banh = () => {
  const g = new Group(); g.add(mesh(new TorusGeometry(.36, .2, 20, 44), mat(0xd9913f, .6)));
  const ice = mesh(new TorusGeometry(.36, .205, 20, 44), pink, 0, 0, .045); ice.scale.set(1.0, 1.0, .92); g.add(ice);
  const cs = [0xffffff, 0xffd23f, 0x4cc9f0, 0x7bdc5a, 0xc70b18], sg2 = new CylinderGeometry(.018, .018, .1, 6);
  const ms = cs.map(c => mat(c, .4)); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .36 + Math.sin(i * 7.1) * .11, dz = Math.sqrt(Math.max(0, .042 - (r - .36) ** 2)); const s = new Mesh(sg2, ms[i % 5]); s.position.set(Math.cos(a) * r, Math.sin(a) * r, .05 + dz * .93); s.rotation.z = i * 1.7; g.add(s); }
  return g;
};
make.vuong = () => {
  const g = new Group(), n = 60, geo = new CylinderGeometry(.5, .42, .5, n, 6, true), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > -.2) { const a = Math.atan2(p.getZ(i), p.getX(i)), t = Math.abs(((a / (Math.PI * 2) * 5 + 5) % 1) - .5) * 2; p.setY(i, -.25 + (y + .25) * (.55 + t * .95)); } }
  geo.computeVertexNormals(); const gm = gold.clone(); gm.side = 2; g.add(mesh(geo, gm));
  const b = mesh(new TorusGeometry(.43, .06, 10, 44), gold, 0, -.24, 0); b.rotation.x = Math.PI / 2; g.add(b);
  const ball = new SphereGeometry(.075, 14, 12), rub = mat(0xe3122a, .1), blu = mat(0x1f8fff, .1);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.add(mesh(ball, silver, Math.cos(a) * .53, .52, Math.sin(a) * .53)); const c = a + Math.PI / 5; g.add(mesh(ball, i % 2 ? blu : rub, Math.cos(c) * .47, -.07, Math.sin(c) * .47)); }
  return g;
};
make.kim = () => {
  const g = new Group(), m = new MeshStandardMaterial({ color: 0x6fe0ff, roughness: .04, metalness: .35, flatShading: true, emissive: 0x0a5f86, emissiveIntensity: .35 });
  g.add(mesh(new CylinderGeometry(.34, .58, .24, 8), m, 0, .3, 0)); const c = mesh(new ConeGeometry(.58, .72, 8), m, 0, -.18, 0); c.rotation.x = Math.PI; g.add(c); return g;
};
make.hop = () => {
  const g = new Group(), rib = mat(0xffd23f, .3, .2), box = mat(0x6a35ff, .32);
  g.add(mesh(new BoxGeometry(.76, .58, .76), box, 0, -.08, 0)); g.add(mesh(new BoxGeometry(.86, .18, .86), box, 0, .27, 0));
  g.add(mesh(new BoxGeometry(.18, .78, .88), rib, 0, -.0, 0)); g.add(mesh(new BoxGeometry(.88, .78, .18), rib, 0, -.0, 0));
  for (const s of [-1, 1]) { const b = mesh(new TorusGeometry(.13, .045, 10, 24), rib, s * .15, .48, 0); b.scale.y = .8; b.rotation.z = s * .5; g.add(b); }
  return g;
};
