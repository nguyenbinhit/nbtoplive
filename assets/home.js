// ===== MỞ TẢI VỀ: khi đã phát hành bản cài trên GitHub thì đổi false thành true =====
const DOWNLOAD_OPEN = false;
const RELEASE = 'https://github.com/nguyenbinhit/nbtoplive/releases/latest/download/';
// ====================================================================================
const el = id => document.getElementById(id);
if (DOWNLOAD_OPEN) {
  document.querySelectorAll('[data-soon]').forEach(e => { e.hidden = true; });
  document.querySelectorAll('[data-dl]').forEach(e => { e.hidden = false; });
  el('zip').href = RELEASE + 'NBTopLive-CaiDat.zip';
  el('cmd').textContent = 'irm ' + RELEASE + 'cai.ps1 | iex';
}
const toast = m => { const t = el('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 1800); };
el('copy').onclick = async () => {
  try { await navigator.clipboard.writeText(el('cmd').textContent); toast('Đã sao chép dòng lệnh'); } catch { toast('Bôi đen dòng lệnh rồi nhấn Ctrl+C'); }
};

// Tặng thử: stage.js nghe sự kiện "gift"
let n = 0;
document.querySelectorAll('[data-gift]').forEach(b => { b.onclick = () => {
  document.querySelector('.hero').dispatchEvent(new CustomEvent('gift', { detail: b.dataset.gift }));
  el('count').textContent = 'Đã tặng ' + (++n) + ' món, vẫn chưa tốn xu nào.';
}; });
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) el('live').play().catch(() => {});

// Chọn hũ
let want;
document.querySelectorAll('[data-h]').forEach(b => { b.onclick = () => {
  document.querySelectorAll('[data-h]').forEach(x => x.setAttribute('aria-pressed', x === b));
  const src = want = 'assets/hu/to/' + b.dataset.h + '.webp', name = b.getAttribute('aria-label'), pre = new Image();
  el('jname').textContent = name;
  pre.onload = () => { if (want !== src) return; const j = el('jar'); j.src = src; j.alt = 'Hũ quà: ' + name; j.classList.remove('pop'); void j.offsetWidth; j.classList.add('pop'); };
  pre.src = src;
}; });

// Xem một tính năng (bấm thẻ), mũi tên trái phải để lật
const cards = [...document.querySelectorAll('.it2')], dlg = el('dlg'); let at = 0;
const shown = () => cards.filter(c => c.offsetParent);
const view = c => { at = c; dlg.style.setProperty('--c', getComputedStyle(c).getPropertyValue('--c')); el('dI').src = c.querySelector('img').src; el('dT').textContent = c.querySelector('b').textContent; el('dP').textContent = c.querySelector('small').textContent; };
const turn = d => { const l = shown(); view(l[(l.indexOf(at) + d + l.length) % l.length]); };
cards.forEach(c => { c.onclick = () => { view(c); dlg.showModal(); }; });
el('dA').onclick = () => turn(-1); el('dB').onclick = () => turn(1); el('dX').onclick = () => dlg.close();
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') turn(-1); if (e.key === 'ArrowRight') turn(1); });

// Thẻ nghiêng theo chuột
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) cards.forEach(c => {
  c.onpointermove = e => { const r = c.getBoundingClientRect(); c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 12 + 'deg'); c.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 12 + 'deg'); };
  c.onpointerleave = () => { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); };
});

// Tìm không cần gõ dấu
const flat = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const cats = [...document.querySelectorAll('.cat')];
el('find').oninput = () => {
  const q = flat(el('find').value.trim()); let hit = 0;
  cards.forEach(c => { c.hidden = !!q && !flat(c.textContent).includes(q); });
  cats.forEach(k => { const own = k.querySelectorAll('.it2'), n = own.length ? [...own].filter(c => !c.hidden).length : [...k.querySelectorAll('[data-h]')].filter(b => !(b.hidden = !!q && !flat('hũ quà ' + b.title).includes(q))).length; k.hidden = !!q && !n; hit += n; });
  el('kham-pha').classList.toggle('finding', !!q);
  el('none').hidden = !q || hit > 0; el('none').textContent = 'Chưa có tính năng nào tên “' + el('find').value.trim() + '”. Thử “quà”, “bình luận” hoặc “cá sấu”.';
};

// Thanh bên sáng theo nhóm đang xem
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => document.querySelector('.tiles a[href="#' + e.target.id + '"]').classList.toggle('on', e.isIntersecting)), { rootMargin: '-45% 0px -50% 0px' });
  cats.forEach(c => io.observe(c));
}
