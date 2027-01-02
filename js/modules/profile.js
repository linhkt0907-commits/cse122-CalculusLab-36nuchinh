/* ============================================================
   CalculusLab – Hồ sơ cá nhân
   Nạp cuối trang pages/profile.html; dùng chung data.js, api.js, main.js.
   ============================================================ */
(function () {
  'use strict';

  let me = null;

  App.ready(async () => {
    try {
      const session = Auth.user();
      const users = await Api.list('users');
      me = users.find((u) => u.id === session.id);
      if (!me) return (location.href = pageUrl('404'));

      document.getElementById('bigAvatar').textContent = initials(me.name);
      document.getElementById('heroName').textContent = me.name;
      document.getElementById('heroEmail').textContent = me.email;
      document.getElementById('heroRole').textContent = ROLE_LABEL[me.role];
      document.getElementById('pName').value = me.name;
      document.getElementById('pEmail').value = me.email;
      document.getElementById('pCode').value = me.code || '—';
      document.getElementById('accountInfo').innerHTML = `
        <dt>Vai trò</dt><dd>${ROLE_LABEL[me.role]}</dd>
        <dt>Trạng thái</dt><dd>${statusBadge('user', me.status)}</dd>
        <dt>Ngày tham gia</dt><dd>${fmtDate(me.joinedAt)}</dd>
        <dt>Đăng nhập gần nhất</dt><dd>${esc(me.lastLogin || '—')}</dd>`;
    } catch (err) {
      document.getElementById('heroName').textContent = 'Không tải được hồ sơ';
      toast(err.message, 'danger');
    }
  });

  async function saveInfo() {
    const name = document.getElementById('pName').value.trim();
    const email = document.getElementById('pEmail').value.trim().toLowerCase();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    document.getElementById('fName').classList.toggle('invalid', name.length < 3);
    document.getElementById('fEmail').classList.toggle('invalid', !emailOk);
    if (name.length < 3 || !emailOk) return;

    const btn = document.getElementById('saveInfo');
    btn.disabled = true;
    try {
      const updated = await Api.update('users', me.id, { name, email });
      me = updated;
      Auth.login(me);
      document.getElementById('heroName').textContent = me.name;
      document.getElementById('heroEmail').textContent = me.email;
      document.getElementById('bigAvatar').textContent = initials(me.name);
      const chip = document.querySelector('.user-chip .avatar');
      const uname = document.querySelector('.user-chip .uname');
      if (chip) chip.textContent = initials(me.name);
      if (uname) uname.textContent = me.name;
      toast('Đã cập nhật thông tin cá nhân.');
    } catch (err) {
      toast(err.message, 'danger');
    } finally {
      btn.disabled = false;
    }
  }

  async function savePassword() {
    const oldP = document.getElementById('pOld').value;
    const newP = document.getElementById('pNew').value;
    const confirmP = document.getElementById('pConfirm').value;

    const badOld = oldP !== me.password;
    const badNew = newP.length < 6;
    const badConfirm = confirmP !== newP;
    document.getElementById('fOld').classList.toggle('invalid', badOld);
    document.getElementById('fNew').classList.toggle('invalid', badNew);
    document.getElementById('fConfirm').classList.toggle('invalid', badConfirm);
    if (badOld || badNew || badConfirm) return;

    const btn = document.getElementById('savePass');
    btn.disabled = true;
    try {
      const updated = await Api.update('users', me.id, { password: newP });
      me = updated;
      ['pOld', 'pNew', 'pConfirm'].forEach((id) => { document.getElementById(id).value = ''; });
      toast('Đã đổi mật khẩu thành công.');
    } catch (err) {
      toast(err.message, 'danger');
    } finally {
      btn.disabled = false;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('saveInfo').addEventListener('click', saveInfo);
    document.getElementById('savePass').addEventListener('click', savePassword);
  });
})();
