/* ============================================================
   CalculusLab – Thông báo
   Nạp cuối trang pages/notifications.html; dùng chung data.js, api.js, main.js.
   ============================================================ */
(function () {
  'use strict';

  const TYPE_ICON = { assignment: 'clip', grading: 'check', system: 'gear', submission: 'file', user: 'users' };
  let items = [];
  let tab = 'all';

  App.ready(async () => {
    try {
      const user = Auth.user();
      const all = await Api.list('notifications');
      items = all.filter((n) => n.role === user.role || n.role === 'all');
      render();
    } catch (err) {
      document.getElementById('notifCard').innerHTML = UI.error(err.message, 'retryNotif');
      document.getElementById('retryNotif')?.addEventListener('click', () => location.reload());
    }
  });

  function render() {
    const list = items.filter((n) => tab === 'all' || (tab === 'unread' ? !n.read : n.read));
    const box = document.getElementById('notifCard');
    if (!list.length) {
      box.innerHTML = UI.empty(tab === 'unread' ? 'Không còn thông báo chưa đọc' : 'Không có thông báo nào',
        'Bạn đã xem hết các cập nhật.');
      return;
    }
    box.innerHTML = `<div class="list">${list.map((n) => `
      <div class="list-item li-click ${n.read ? '' : 'unread'}" data-id="${n.id}" role="button" tabindex="0">
        <div class="li-ic">${icon(TYPE_ICON[n.type] || 'bell')}</div>
        <div style="min-width:0;flex:1">
          <h4>${esc(n.title)}${n.read ? '' : ' <span class="badge badge-brand" style="margin-left:.3rem">Mới</span>'}</h4>
          <p>${esc(n.text)}</p>
        </div>
        <span class="li-time">${esc(n.time)}</span>
      </div>`).join('')}</div>`;

    box.querySelectorAll('[data-id]').forEach((el) => {
      const open = () => markRead(Number(el.dataset.id));
      el.addEventListener('click', open);
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
  }

  async function markRead(id) {
    const n = items.find((x) => x.id === id);
    if (n.read) return;
    await Api.update('notifications', id, { read: true });
    n.read = true;
    render();
    syncBell();
  }

  async function markAllRead() {
    const unread = items.filter((n) => !n.read);
    if (!unread.length) return toast('Tất cả thông báo đã được đọc.', 'warn');
    await Promise.all(unread.map((n) => Api.update('notifications', n.id, { read: true })));
    unread.forEach((n) => { n.read = true; });
    render();
    syncBell();
    toast(`Đã đánh dấu ${unread.length} thông báo là đã đọc.`);
  }

  function syncBell() {
    const link = document.querySelector('#topbar a[aria-label="Thông báo"]');
    if (!link) return;
    const old = link.querySelector(':scope > span');
    if (old) old.remove();
    const unread = items.filter((n) => !n.read).length;
    if (unread) {
      link.insertAdjacentHTML('beforeend',
        `<span style="position:absolute;top:-4px;right:-4px;background:var(--danger);color:#fff;font-size:.64rem;font-weight:800;border-radius:99px;min-width:16px;height:16px;display:grid;place-items:center;padding:0 3px">${unread}</span>`);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('tabs').addEventListener('click', (e) => {
      const b = e.target.closest('.chip');
      if (!b) return;
      tab = b.dataset.tab;
      document.querySelectorAll('#tabs .chip').forEach((c) => c.classList.toggle('active', c === b));
      render();
    });
    document.getElementById('markAll').addEventListener('click', markAllRead);
  });
})();
