// ===== THÔNG TIN LIÊN HỆ — điền vào đây (để trống thì nút đó tự ẩn) =====
const CONTACT = {
  facebook: 'https://m.me/nguyenbinhltv',   // ví dụ: 'https://m.me/ten.trang.cua.ban'  (m.me mở thẳng Messenger)
  zalo: '0334679170',       // số điện thoại Zalo, ví dụ: '0901234567'
  email: 'nguyenbinhltv@gmail.com',      // ví dụ: 'tenban@gmail.com'
};
// =======================================================================

(function () {
  const items = [];
  if (CONTACT.facebook) items.push(['fb', CONTACT.facebook, 'Chat Facebook', '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.19 5.44 3.14 7.17.16.15.26.35.27.57l.05 1.78c.02.57.6.94 1.12.71l1.99-.88c.17-.07.36-.09.53-.04.91.25 1.89.39 2.9.39 5.64 0 10-4.13 10-9.7S17.64 2 12 2zm6 7.46-2.94 4.66a1.5 1.5 0 0 1-2.17.4l-2.34-1.75a.6.6 0 0 0-.72 0l-3.16 2.4c-.42.32-.97-.18-.69-.63l2.94-4.66a1.5 1.5 0 0 1 2.17-.4l2.34 1.75a.6.6 0 0 0 .72 0l3.16-2.4c.42-.32.97.18.69.63z"/></svg>']);
  if (CONTACT.zalo) items.push(['zl', 'https://zalo.me/' + CONTACT.zalo.replace(/\D/g, ''), 'Chat Zalo', '<b>Zalo</b>']);
  if (CONTACT.email) items.push(['gm', 'mailto:' + CONTACT.email, 'Gửi Gmail', '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>']);
  if (!items.length) return;

  const box = document.createElement('div');
  box.className = 'chat';
  box.innerHTML =
    '<div class="list" id="chatList" hidden>' +
    items.map(([c, href, label, ic]) =>
      '<a class="it ' + c + '" href="' + href + '" target="_blank" rel="noopener"><span>' + label + '</span><i>' + ic + '</i></a>').join('') +
    '</div>' +
    '<button class="fab" type="button" aria-expanded="false" aria-controls="chatList" aria-label="Liên hệ với chúng tôi">' +
    '<svg class="ico" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/></svg>' +
    '<svg class="x" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
    '</button>';
  document.body.appendChild(box);
  const fab = box.querySelector('.fab'), list = box.querySelector('.list');
  const set = open => { box.classList.toggle('open', open); list.hidden = !open; fab.setAttribute('aria-expanded', open); };
  fab.onclick = () => set(list.hidden);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  document.addEventListener('click', e => { if (!box.contains(e.target)) set(false); });
})();

const y = document.getElementById('yr'); if (y) y.textContent = new Date().getFullYear();
