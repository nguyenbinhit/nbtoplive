// ===== THÔNG TIN LIÊN HỆ — điền vào đây (để trống thì nút đó tự ẩn) =====
const CONTACT = {
  facebook: 'https://m.me/nguyenbinhltv',   // ví dụ: 'https://m.me/ten.trang.cua.ban'  (m.me mở thẳng Messenger)
  zalo: '0334679170',       // số điện thoại Zalo, ví dụ: '0901234567'
  email: 'nguyenbinhltv@gmail.com',      // ví dụ: 'tenban@gmail.com'
};
// =======================================================================

(function () {
  // Biểu tượng phẳng dưới đây hiện khi chưa có (hoặc không có) bản 3D trong assets/contact.js
  const so = CONTACT.zalo.replace(/\D/g, ''), items = [];
  if (CONTACT.facebook) items.push(['fb', CONTACT.facebook, 'Chat Facebook', 'Mở Messenger', '<circle cx="12" cy="12" r="11" fill="#0866ff"/><path fill="#fff" d="m18 9.5-2.9 4.6-2.1.4-2.4-1.7h-.8l-3.1 2.3-.7-.6L8.9 9.9l2.1-.4 2.4 1.7h.8l3.1-2.3z"/>']);
  if (so) items.push(['zl', 'https://zalo.me/' + so, 'Chat Zalo', so.replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3'), '<rect x="1" y="1" width="22" height="22" rx="6" fill="#0068ff"/><text x="12" y="15.2" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fff">Zalo</text>']);
  if (CONTACT.email) items.push(['gm', 'mailto:' + CONTACT.email, 'Gửi Gmail', CONTACT.email, '<rect x="1" y="4" width="22" height="16" rx="2.5" fill="#fff"/><path d="m3 7 9 6.5L21 7" fill="none" stroke="#ea4335" stroke-width="3"/>']);
  if (!items.length) return;

  const box = document.createElement('div');
  box.className = 'lh';
  box.innerHTML =
    '<button class="lh-nut" type="button" aria-expanded="false" aria-controls="lhBang" aria-label="Liên hệ">' +
    '<svg class="lh-chat" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/></svg>' +
    '<svg class="lh-x" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
    '<span>Liên hệ</span></button>' +
    '<div class="lh-bang" id="lhBang" role="group" aria-label="Các cách liên hệ" inert>' +
    '<p class="lh-dau"><b>Liên hệ NBTopLive</b>Nhận key, hỏi cách cài đặt</p>' +
    items.map(([c, href, name, sub, ic]) =>
      '<a class="lh-dong" data-i="' + c + '" href="' + href + '"' + (href.startsWith('mailto:') ? '' : ' target="_blank" rel="noopener"') + '>' +
      '<i class="lh-ic"><svg viewBox="0 0 24 24" aria-hidden="true">' + ic + '</svg></i><span><b>' + name + '</b><small>' + sub + '</small></span>' +
      '<svg class="lh-di" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></a>').join('') +
    '</div>';
  document.body.appendChild(box);
  const nut = box.querySelector('.lh-nut'), bang = box.querySelector('.lh-bang');
  let open = false, d3 = null, wait = null;
  const load = () => wait || (wait = import('./contact.js').then(m => { d3 = m.mount(bang); if (open) d3.show(); }).catch(() => {}));
  const set = on => {
    if (on === open) return; open = on;
    box.classList.toggle('open', on); bang.inert = !on; nut.setAttribute('aria-expanded', on); nut.setAttribute('aria-label', on ? 'Đóng bảng liên hệ' : 'Liên hệ');
    if (on) load(); if (d3) on ? d3.show() : d3.hide();
  };
  nut.addEventListener('pointerenter', load); nut.addEventListener('focus', load);
  nut.onclick = () => set(!open);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) { if (bang.contains(document.activeElement)) nut.focus(); set(false); } });
  document.addEventListener('click', e => { if (!box.contains(e.target)) set(false); });
})();

const y = document.getElementById('yr'); if (y) y.textContent = new Date().getFullYear();
