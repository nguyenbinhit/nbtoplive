// ===== MỞ TẢI VỀ: khi đã phát hành bản cài trên GitHub thì đổi false thành true =====
const DOWNLOAD_OPEN = true;
const RELEASE = 'https://github.com/nguyenbinhit/nbtoplive/releases/latest/download/';
// ====================================================================================
const el = id => document.getElementById(id), all = s => document.querySelectorAll(s);
if (DOWNLOAD_OPEN) {
  all('[data-soon]').forEach(e => { e.hidden = true; });
  all('[data-dl]').forEach(e => { e.hidden = false; });
  el('zip').href = RELEASE + 'NBTopLive-CaiDat.zip';
  all('[data-get]').forEach(a => { a.href = el('zip').href; }); // nút Tải về ở đầu trang tải luôn
  el('cmd').textContent = 'irm ' + RELEASE + 'cai.ps1 | iex';
}
const toast = m => { const t = el('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 1800); };
el('copy').onclick = async () => {
  try { await navigator.clipboard.writeText(el('cmd').textContent); toast('Đã sao chép dòng lệnh'); } catch { toast('Bôi đen dòng lệnh rồi nhấn Ctrl+C'); }
};

// Cảnh quay từ app: ô lớn tự chạy khi vào màn hình, ô nhỏ chạy khi rê chuột. Video chỉ tải khi cần.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clip = c => 'assets/quay/' + c + '.mp4';
const roll = b => {
  let v = b.querySelector('video');
  if (!v) { v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.src = clip(b.dataset.c); v.setAttribute('aria-hidden', 'true'); v.onplaying = () => v.classList.add('on'); b.querySelector('.ph').append(v); }
  v.play().catch(() => {});
};
const halt = b => { const v = b.querySelector('video'); if (v) v.pause(); };
const cards = [...all('.it')];
if (!calm) {
  const eye = new IntersectionObserver(l => l.forEach(e => (e.isIntersecting ? roll : halt)(e.target)), { threshold: .25 });
  all('.auto').forEach(b => eye.observe(b));
  if (matchMedia('(hover: hover)').matches) cards.forEach(b => { if (b.matches('.auto')) return; b.onpointerenter = b.onfocus = () => roll(b); b.onpointerleave = b.onblur = () => halt(b); });
}

// Nhóm nút chọn một: bấm nút nào thì chạy fn với nút đó
const group = (sel, fn) => all(sel).forEach(b => { b.onclick = () => { all(sel).forEach(x => x.setAttribute('aria-pressed', x === b)); fn(b); }; });
const live = el('live'); if (calm) live.controls = true; else live.play().catch(() => {});
group('[data-v]', b => {
  live.poster = 'assets/quay/' + b.dataset.v + '.webp'; live.src = clip(b.dataset.v); live.play().catch(() => {});
  document.querySelector('.hero').dispatchEvent(new CustomEvent('gift', { detail: b.dataset.k })); // stage.js: món quà 3D bay vào máy
});
let want;
group('[data-h]', b => { // hiện mẫu hũ khi ảnh đã tải xong, bấm nhanh thì lấy lần cuối
  const src = want = 'assets/hu/to/' + b.dataset.h + '.webp', pre = new Image();
  el('jname').textContent = b.title;
  pre.onload = () => { if (want !== src) return; const j = el('jar'); j.src = src; j.alt = 'Hũ quà: ' + b.title; j.classList.remove('pop'); void j.offsetWidth; j.classList.add('pop'); };
  pre.src = src;
});
group('[data-s]', b => { el('shot').src = 'assets/app/' + b.dataset.s + '.webp'; el('shot').alt = 'Cửa sổ NBTopLive, mục ' + b.textContent; });

// Xem một tính năng (bấm thẻ), mũi tên trái phải để lật
const dlg = el('dlg'); let at;
const view = c => { at = c; dlg.style.setProperty('--c', getComputedStyle(c).getPropertyValue('--c')); el('dT').textContent = c.querySelector('b').textContent; el('dP').textContent = c.querySelector('small').textContent; const v = el('dV'); v.controls = calm; v.poster = 'assets/quay/' + c.dataset.c + '.webp'; v.src = clip(c.dataset.c); if (!calm) v.play().catch(() => {}); };
const turn = d => { const l = cards.filter(c => !c.hidden); view(l[(l.indexOf(at) + d + l.length) % l.length]); };
cards.forEach(c => { c.onclick = () => { view(c); dlg.showModal(); }; });
el('dA').onclick = () => turn(-1); el('dB').onclick = () => turn(1); el('dX').onclick = el('dG').onclick = () => dlg.close();
if (DOWNLOAD_OPEN) el('dG').href = el('zip').href;
dlg.onclose = () => el('dV').pause();
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') turn(-1); if (e.key === 'ArrowRight') turn(1); });

// Tìm không cần gõ dấu; hai ô tìm (thanh bên, mục Khám phá) dùng chung
const flat = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const cats = [...all('.cat')], finds = [...all('[data-find]')];
finds.forEach(f => { f.oninput = () => {
  finds.forEach(x => { if (x !== f) x.value = f.value; });
  const q = flat(f.value.trim()); let hit = 0;
  cards.forEach(c => { c.hidden = !!q && !flat(c.textContent).includes(q); });
  cats.forEach(k => { const own = k.querySelectorAll('.it'), n = own.length ? [...own].filter(c => !c.hidden).length : [...k.querySelectorAll('[data-h]')].filter(b => !(b.hidden = !!q && !flat('hũ quà ' + b.title).includes(q))).length; k.hidden = !!q && !n; hit += n; });
  el('kham-pha').classList.toggle('finding', !!q);
  el('none').hidden = !q || hit > 0; el('none').textContent = 'Không thấy “' + f.value.trim() + '” trên trang này. Trang chỉ giới thiệu một phần, app có đủ 14 trò chơi và 48 mẫu hũ.';
  if (q && f.closest('.side')) el('kham-pha').scrollIntoView();
}; });

// Thanh bên sáng theo nhóm đang xem
const io = new IntersectionObserver(es => es.forEach(e => document.querySelector('.tiles a[href="#' + e.target.id + '"]').classList.toggle('on', e.isIntersecting)), { rootMargin: '-45% 0px -50% 0px' });
cats.forEach(c => io.observe(c));

// ===== THÔNG BÁO BỘ TẾT: hiện giữa trang khi vào web, mỗi lần mở trình duyệt một lần, tự thôi hiện sau ngày này =====
const TET_END = '2027-03-01';
const tet = el('tet'), seen = () => { try { return sessionStorage.getItem('nbtl-tet'); } catch { return null; } };
let scene3d = null;
const openTet = () => {
  if (tet.open || document.querySelector('dialog[open]')) return;
  tet.querySelectorAll('[data-src]').forEach(i => { i.src = i.dataset.src; }); // ảnh tĩnh, thay bằng cảnh 3D khi nạp xong
  tet.showModal(); try { sessionStorage.setItem('nbtl-tet', '1'); } catch {}
  import('./tet.js').then(m => m.mount(tet, el('tC'), tet.querySelector('.tspot'))).then(s => { if (!tet.open) return s.stop(); scene3d = s; tet.classList.add('gl'); }).catch(() => {});
};
tet.querySelectorAll('[data-x], [data-get]').forEach(b => b.addEventListener('click', () => tet.close()));
tet.addEventListener('click', e => { if (e.target === tet) tet.close(); });
tet.addEventListener('close', () => { tet.classList.remove('gl'); if (scene3d) scene3d.stop(); scene3d = null; if (!calm) live.play().catch(() => {}); });
if (new URLSearchParams(location.search).has('tet') || (!seen() && Date.now() < Date.parse(TET_END))) setTimeout(openTet, 600);
