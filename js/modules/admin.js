/* ============================================================
   CalculusLab – Trang chủ & chức năng Quản trị viên
   Nạp cuối trang các trang pages/admin/admin-home.html, admin-dashboard.html,
   admin-users.html, admin-courses.html; dùng chung js/modules/data.js, js/api.js,
   js/main.js (và js/modules/charts.js ở trang admin-dashboard).
   Mỗi khối (function) bên dưới chỉ chạy trên trang có body[data-page] tương ứng.
   ============================================================ */

/* ---------- Trang chủ quản trị · pages/admin/admin-home.html (data-page="admin-home") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'admin-home') return;

  const activities = () => (Demo.state() === 'empty' ? [] : (Store.load().activities || []));
  const sum = (arr) => (Array.isArray(arr) ? arr.reduce((a, b) => a + (Number(b) || 0), 0) : 0);

  function kpiCard({ ic, tone = '', label, value, sub }) {
    return `<div class="card kpi">
      <div class="kpi-ic ${tone}">${icon(ic)}</div>
      <div>
        <div class="kpi-label">${esc(label)}</div>
        <div class="kpi-value">${value}</div>
        <div class="kpi-sub">${esc(sub)}</div>
      </div>
    </div>`;
  }

  function mountIcons() {
    $$('[data-ic]').forEach((el) => { el.innerHTML = icon(el.dataset.ic); });
  }

  function showError(err) {
    const box = document.getElementById('adminHome');
    if (!box) return;
    box.innerHTML = UI.error(err && err.message ? err.message : 'Không tải được dữ liệu.', 'retryAdmin');
    document.getElementById('retryAdmin')?.addEventListener('click', () => location.reload());
  }

  const countBy = (list, key, value) => list.filter((x) => x[key] === value).length;

  function renderKpis({ users, courses, chapters, lessons, visChapters, visLessons }) {
    const activeUsers = countBy(users, 'status', 'active');
    const pendingUsers = countBy(users, 'status', 'pending');
    const activeCourses = countBy(courses, 'status', 'active');

    const wk = Demo.state() === 'empty' ? null : Store.load().weeklyActivity;
    const weekLessons = wk ? sum(wk.lessons) : 0;
    const weekSubs = wk ? sum(wk.submissions) : 0;

    return [
      kpiCard({
        ic: 'users',
        label: 'Tổng người dùng',
        value: fmtNum(users.length),
        sub: users.length ? `${fmtNum(activeUsers)} đang hoạt động` : 'Chưa có tài khoản'
      }),
      kpiCard({
        ic: 'clock',
        tone: 'gold',
        label: 'Chờ duyệt tài khoản',
        value: fmtNum(pendingUsers),
        sub: pendingUsers ? 'Cần xem xét và phê duyệt' : 'Không có yêu cầu mới'
      }),
      kpiCard({
        ic: 'grad',
        tone: 'teal',
        label: 'Khóa học đang mở',
        value: `${fmtNum(activeCourses)}/${fmtNum(courses.length)}`,
        // Đếm theo cấu trúc đang hiển thị cho người học (chương ẩn/lưu trữ vẫn còn trong dữ liệu)
        sub: courses.length ? `${fmtNum(visChapters.length)} chương · ${fmtNum(visLessons.length)} bài giảng đang hiển thị` : 'Chưa có khóa học'
      }),
      kpiCard({
        ic: 'chart',
        tone: 'ok',
        label: 'Hoạt động 7 ngày',
        value: wk ? fmtNum(weekLessons + weekSubs) : '—',
        sub: wk
          ? `${fmtNum(weekLessons)} lượt học · ${fmtNum(weekSubs)} lượt nộp`
          : 'Chưa có dữ liệu hoạt động tuần'
      })
    ].join('');
  }

  function renderRoles(users) {
    const roleKeys = ['student', 'teacher', 'admin'];

    const body = users.length
      ? `<div class="card-body"><div class="adm-metrics">${roleKeys.map((role) => {
          const list = users.filter((u) => u.role === role);
          const count = list.length;
          const pct = Math.round((count / users.length) * 100);
          const byStatus = Object.keys(STATUS.user)
            .map((st) => ({ n: list.filter((u) => u.status === st).length, label: STATUS.user[st].text.toLowerCase() }))
            .filter((x) => x.n > 0)
            .map((x) => `${fmtNum(x.n)} ${x.label}`)
            .join(' · ');

          return `<div class="adm-metric">
            <div class="adm-metric-top">
              <span class="adm-metric-name"><span class="adm-dot ${role}"></span>${ROLE_LABEL[role]}</span>
              <span class="adm-metric-count">${fmtNum(count)}<small>tài khoản · ${pct}%</small></span>
            </div>
            <div class="progress thin adm-bar-${role}"><span style="width:${pct}%"></span></div>
            <div class="adm-metric-note">${esc(byStatus || 'Chưa có tài khoản')}</div>
          </div>`;
        }).join('')}</div></div>`
      : UI.empty('Chưa có tài khoản', 'Tài khoản người dùng sẽ được thống kê theo vai trò tại đây.');

    return `<div class="card">
      <div class="card-head">
        <h3>Tài khoản theo vai trò</h3>
        <a class="role-card-link" href="pages/admin/admin-users.html">Quản lý tài khoản ${icon('arrow')}</a>
      </div>
      ${body}
    </div>`;
  }

  function renderMaterials({ courses, chapters, lessons, assignments, exams, questions, flashcards, submissions, visChapters, visLessons }) {
    const total = courses.length + chapters.length + lessons.length + assignments.length
      + exams.length + questions.length + flashcards.length + submissions.length;

    const rows = [
      { label: 'Môn học', value: courses.length, note: courses.length ? `${countBy(courses, 'status', 'active')} đang mở` : '' },
      {
        label: 'Chương',
        value: chapters.length,
        note: chapters.length ? `${visChapters.length} đang hiển thị · ${chapters.length - visChapters.length} ẩn/lưu trữ` : ''
      },
      {
        label: 'Bài giảng',
        value: lessons.length,
        note: lessons.length
          ? `${countBy(lessons, 'status', 'published')} xuất bản · ${countBy(lessons, 'status', 'draft')} bản nháp · ${visLessons.length} đang hiển thị`
          : ''
      },
      {
        label: 'Bài tập',
        value: assignments.length,
        note: assignments.length
          ? `${countBy(assignments, 'status', 'open')} đang mở · ${countBy(assignments, 'status', 'draft')} nháp · ${countBy(assignments, 'status', 'closed')} đóng`
          : ''
      },
      { label: 'Đề kiểm tra', value: exams.length, note: exams.length ? `${countBy(exams, 'status', 'open')} đang mở` : '' },
      { label: 'Ngân hàng câu hỏi', value: questions.length },
      { label: 'Flashcard', value: flashcards.length },
      {
        label: 'Bài nộp',
        value: submissions.length,
        note: submissions.length ? `${countBy(submissions, 'status', 'pending')} chờ chấm · ${countBy(submissions, 'status', 'graded')} đã chấm` : ''
      }
    ];

    const body = total
      ? `<div class="card-body"><div class="adm-mat">${rows.map((r) => `<div class="adm-mat-row">
          <span>${esc(r.label)}</span>
          <span><strong>${fmtNum(r.value)}</strong>${r.note ? `<small>${esc(r.note)}</small>` : ''}</span>
        </div>`).join('')}</div></div>`
      : UI.empty('Chưa có học liệu', 'Môn học, bài giảng và học liệu sẽ được thống kê tại đây.');

    return `<div class="card">
      <div class="card-head">
        <h3>Môn học &amp; học liệu</h3>
        <a class="role-card-link" href="pages/admin/admin-courses.html">Khóa học &amp; chương ${icon('arrow')}</a>
      </div>
      ${body}
    </div>`;
  }

  function renderActivity(acts) {
    const body = acts.length
      ? `<div class="list">${acts.map((a) => `<div class="list-item adm-act">
          <span class="li-ic">${icon(a.icon || 'spark')}</span>
          <div><h4>${esc(a.text)}</h4></div>
          <span class="li-time">${esc(a.time)}</span>
        </div>`).join('')}</div>`
      : UI.empty('Chưa có hoạt động', 'Hoạt động của hệ thống sẽ được ghi nhận tại đây.');

    return `<div class="card">
      <div class="card-head"><h3>Hoạt động gần đây của hệ thống</h3></div>
      ${body}
    </div>`;
  }

  App.ready(async () => {
    RoleHome.mountHeader();
    const dateIcon = document.getElementById('dateIcon');
    if (dateIcon) dateIcon.innerHTML = icon('clock');
    mountIcons();

    const box = document.getElementById('adminHome');
    if (!box) return;

    try {
      const [users, courses, chapters, lessons, assignments, exams, questions, flashcards, submissions] = await Promise.all([
        Api.list('users'),
        Api.list('courses'),
        Api.list('chapters'),
        Api.list('lessons'),
        Api.list('assignments'),
        Api.list('exams'),
        Api.list('questions'),
        Api.list('flashcards'),
        Api.list('submissions')
      ]);

      const data = { users, courses, chapters, lessons, assignments, exams, questions, flashcards, submissions };
      // Cấu trúc đang hiển thị cho người học (bỏ chương đã ẩn khỏi chương trình và chương nháp/lưu trữ)
      // — xem Curriculum trong js/main.js. Dữ liệu gốc vẫn giữ nguyên, quản trị viên quản lý toàn bộ.
      const visChapters = Curriculum.visibleChapters(chapters, null);
      const visChapterIds = new Set(visChapters.map((ch) => ch.id));
      const visLessons = lessons.filter((l) => visChapterIds.has(l.chapterId));
      const view = { ...data, visChapters, visLessons };

      box.innerHTML = `
        <div class="grid grid-4">${renderKpis(view)}</div>
        <div class="grid grid-2">${renderRoles(users)}${renderMaterials(view)}</div>
        ${renderActivity(activities())}`;
    } catch (err) {
      showError(err);
    }
  });
})();

/* ---------- Dashboard quản trị · pages/admin/admin-dashboard.html (data-page="admin-dashboard") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'admin-dashboard') return;

  let users = [], courses = [];

  App.ready(async () => {
    try {
      [users, courses] = await Promise.all([Api.list('users'), Api.list('courses')]);
      renderKpis();
      renderCharts();
      renderPending();
      renderActivities(Store.load().activities || []);
    } catch (err) {
      document.getElementById('pendingBox').innerHTML = UI.error(err.message, 'retryDash');
      document.getElementById('retryDash')?.addEventListener('click', () => location.reload());
    }
  });

  function renderKpis() {
    const pending = users.filter((u) => u.status === 'pending').length;
    const activeCourses = courses.filter((c) => c.status === 'active').length;
    const weekly = Store.load().weeklyActivity || { lessons: [], submissions: [] };
    const totalActivity = [...weekly.lessons, ...weekly.submissions].reduce((a, b) => a + b, 0);

    document.getElementById('kpis').innerHTML = `
      <div class="card kpi"><div class="kpi-ic">${icon('users')}</div><div>
        <div class="kpi-label">Người dùng</div><div class="kpi-value">${users.length}</div></div></div>
      <div class="card kpi"><div class="kpi-ic gold">${icon('clock')}</div><div>
        <div class="kpi-label">Chờ duyệt</div><div class="kpi-value">${pending}</div></div></div>
      <div class="card kpi"><div class="kpi-ic teal">${icon('layers')}</div><div>
        <div class="kpi-label">Khóa đang mở</div><div class="kpi-value">${activeCourses}/${courses.length}</div></div></div>
      <div class="card kpi"><div class="kpi-ic ok">${icon('chart')}</div><div>
        <div class="kpi-label">Lượt hoạt động / tuần</div><div class="kpi-value">${totalActivity}</div></div></div>`;
  }

  function renderCharts() {
    const weekly = Store.load().weeklyActivity || { labels: [], lessons: [], submissions: [] };
    Chart.line(document.getElementById('actChart'), {
      labels: weekly.labels,
      series: [
        { values: weekly.lessons, color: '#4338ca' },
        { values: weekly.submissions, color: '#0e7490' }
      ]
    });

    const counts = {
      student: users.filter((u) => u.role === 'student').length,
      teacher: users.filter((u) => u.role === 'teacher').length,
      admin: users.filter((u) => u.role === 'admin').length
    };
    Chart.donut(document.getElementById('roleChart'), [
      { value: counts.student, color: '#4338ca' },
      { value: counts.teacher, color: '#0e7490' },
      { value: counts.admin, color: '#b45309' }
    ]);
    document.getElementById('roleLegend').innerHTML = `
      <span class="small"><span class="legend-dot" style="background:#4338ca"></span>Sinh viên ${counts.student}</span>
      <span class="small"><span class="legend-dot" style="background:#0e7490"></span>Giảng viên ${counts.teacher}</span>
      <span class="small"><span class="legend-dot" style="background:#b45309"></span>Quản trị ${counts.admin}</span>`;
  }

  function renderPending() {
    const pending = users.filter((u) => u.status === 'pending');
    document.getElementById('pendingCount').textContent = pending.length;
    const box = document.getElementById('pendingBox');
    if (!pending.length) {
      box.innerHTML = UI.empty('Không có tài khoản chờ duyệt', 'Mọi yêu cầu đăng ký đã được xử lý.');
      return;
    }
    box.innerHTML = `<div class="list">${pending.map((u) => `
      <div class="list-item">
        <div class="li-ic">${icon('user')}</div>
        <div style="min-width:0;flex:1">
          <h4>${esc(u.name)}</h4>
          <p>${esc(u.email)} · ${ROLE_LABEL[u.role] || u.role}</p>
        </div>
        <div class="row" style="gap:.4rem;margin-left:auto">
          <button class="btn btn-sm btn-primary" type="button" data-approve="${u.id}">Duyệt</button>
          <button class="btn btn-sm btn-ghost" type="button" data-reject="${u.id}">Từ chối</button>
        </div>
      </div>`).join('')}</div>`;

    box.querySelectorAll('[data-approve]').forEach((b) => b.addEventListener('click', () => setStatus(Number(b.dataset.approve), 'active')));
    box.querySelectorAll('[data-reject]').forEach((b) => b.addEventListener('click', () => setStatus(Number(b.dataset.reject), 'rejected')));
  }

  async function setStatus(id, status) {
    const u = users.find((x) => x.id === id);
    await Api.update('users', id, { status });
    u.status = status;
    renderKpis();
    renderPending();
    toast(status === 'active' ? `Đã duyệt ${u.name}.` : `Đã từ chối ${u.name}.`, status === 'active' ? 'ok' : 'warn');
  }

  function renderActivities(list) {
    document.getElementById('activityBox').innerHTML = `<div class="list">${list.map((a) => `
      <div class="list-item">
        <div class="li-ic">${icon(a.icon || 'spark')}</div>
        <div style="min-width:0;flex:1"><h4 style="font-weight:600">${esc(a.text)}</h4></div>
        <span class="li-time">${esc(a.time)}</span>
      </div>`).join('')}</div>`;
  }
})();

/* ---------- Quản trị người dùng · pages/admin/admin-users.html (data-page="admin-users") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'admin-users') return;

  let users = [];
  let tab = 'all';
  let editingId = null;
  const myId = Auth.user()?.id;

  App.ready(async () => {
    try {
      users = await Api.list('users');
      document.querySelector('.search-wrap')?.insertAdjacentHTML('afterbegin', icon('search'));
      render();
    } catch (err) {
      document.getElementById('userBox').innerHTML = UI.error(err.message, 'retryUsers');
      document.getElementById('retryUsers')?.addEventListener('click', () => location.reload());
    }
  });

  function render() {
    document.getElementById('cAll').textContent = `(${users.length})`;
    document.getElementById('cPending').textContent = `(${users.filter((u) => u.status === 'pending').length})`;

    const key = document.getElementById('search').value.trim().toLowerCase();
    const role = document.getElementById('fRole').value;
    const list = users.filter((u) =>
      (tab === 'all' || u.status === tab) &&
      (role === 'all' || u.role === role) &&
      (!key || u.name.toLowerCase().includes(key) || u.email.toLowerCase().includes(key) || (u.code || '').toLowerCase().includes(key)));

    const box = document.getElementById('userBox');
    if (!list.length) {
      box.innerHTML = UI.empty('Không có tài khoản phù hợp', 'Thử bộ lọc khác hoặc thêm tài khoản mới.');
      return;
    }

    box.innerHTML = `<div class="table-wrap"><table class="table">
      <thead><tr><th>Người dùng</th><th>Vai trò</th><th>Mã số</th><th>Tham gia</th><th>Đăng nhập cuối</th><th>Trạng thái</th><th style="text-align:right">Hành động</th></tr></thead>
      <tbody>${list.map((u) => {
        const self = u.id === myId;
        return `<tr>
          <td><div class="media" style="align-items:center">
            <div class="avatar" style="width:34px;height:34px;font-size:.78rem">${esc(initials(u.name))}</div>
            <div><strong>${esc(u.name)}</strong>${self ? ' <span class="badge badge-muted">Bạn</span>' : ''}
              <div class="small muted">${esc(u.email)}</div></div>
          </div></td>
          <td><select class="select" data-role="${u.id}" style="min-width:118px;padding:.3rem .5rem;font-size:.8rem" ${self ? 'disabled' : ''}>
            ${['student', 'teacher', 'admin'].map((r) => `<option value="${r}" ${u.role === r ? 'selected' : ''}>${ROLE_LABEL[r]}</option>`).join('')}
          </select></td>
          <td class="small">${esc(u.code || '—')}</td>
          <td class="small">${fmtDate(u.joinedAt)}</td>
          <td class="small">${esc(u.lastLogin || '—')}</td>
          <td>${statusBadge('user', u.status)}</td>
          <td style="text-align:right;white-space:nowrap">
            ${u.status === 'pending' ? `
              <button class="btn btn-sm btn-primary" type="button" data-approve="${u.id}">Duyệt</button>
              <button class="btn btn-sm btn-ghost" type="button" data-reject="${u.id}">Từ chối</button>` : ''}
            ${u.status === 'active' && !self ? `<button class="btn btn-sm btn-ghost" type="button" data-lock="${u.id}">${icon('lock')}</button>` : ''}
            ${u.status === 'locked' ? `<button class="btn btn-sm btn-ghost" type="button" data-unlock="${u.id}">${icon('play')}</button>` : ''}
            <button class="btn btn-sm btn-ghost" type="button" data-edit="${u.id}">${icon('edit')}</button>
            ${!self ? `<button class="btn btn-sm btn-ghost" type="button" data-del="${u.id}">${icon('trash')}</button>` : ''}
          </td></tr>`;
      }).join('')}</tbody></table></div>`;

    bind();
  }

  function bind() {
    const box = document.getElementById('userBox');
    box.querySelectorAll('[data-approve]').forEach((b) => b.addEventListener('click', () => setStatus(Number(b.dataset.approve), 'active', 'Đã duyệt tài khoản.')));
    box.querySelectorAll('[data-reject]').forEach((b) => b.addEventListener('click', () => setStatus(Number(b.dataset.reject), 'rejected', 'Đã từ chối tài khoản.', 'warn')));
    box.querySelectorAll('[data-lock]').forEach((b) => b.addEventListener('click', () => setStatus(Number(b.dataset.lock), 'locked', 'Đã khóa tài khoản.', 'warn')));
    box.querySelectorAll('[data-unlock]').forEach((b) => b.addEventListener('click', () => setStatus(Number(b.dataset.unlock), 'active', 'Đã mở khóa tài khoản.')));
    box.querySelectorAll('[data-role]').forEach((s) => s.addEventListener('change', () => changeRole(Number(s.dataset.role), s.value)));
    box.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => openEdit(Number(b.dataset.edit))));
    box.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => removeUser(Number(b.dataset.del))));
  }

  async function setStatus(id, status, msg, tone = 'ok') {
    await Api.update('users', id, { status });
    users.find((u) => u.id === id).status = status;
    render();
    toast(msg, tone);
  }

  async function changeRole(id, role) {
    await Api.update('users', id, { role });
    const u = users.find((x) => x.id === id);
    u.role = role;
    render();
    toast(`Đã đổi vai trò của ${u.name} thành ${ROLE_LABEL[role]}.`);
  }

  function openCreate() {
    editingId = null;
    document.getElementById('modalTitle').textContent = 'Thêm tài khoản';
    ['uName', 'uEmail', 'uCode'].forEach((id) => { document.getElementById(id).value = ''; });
    document.getElementById('uPassword').value = '123456';
    document.getElementById('uRole').value = 'student';
    document.getElementById('uStatus').value = 'active';
    document.querySelectorAll('#formModal .field').forEach((f) => f.classList.remove('invalid'));
    Modal.open('formModal');
  }

  function openEdit(id) {
    const u = users.find((x) => x.id === id);
    editingId = id;
    document.getElementById('modalTitle').textContent = 'Sửa tài khoản';
    document.getElementById('uName').value = u.name;
    document.getElementById('uEmail').value = u.email;
    document.getElementById('uCode').value = u.code || '';
    document.getElementById('uPassword').value = u.password || '123456';
    document.getElementById('uRole').value = u.role;
    document.getElementById('uStatus').value = u.status;
    document.querySelectorAll('#formModal .field').forEach((f) => f.classList.remove('invalid'));
    Modal.open('formModal');
  }

  async function saveUser() {
    const name = document.getElementById('uName').value.trim();
    const email = document.getElementById('uEmail').value.trim().toLowerCase();
    const code = document.getElementById('uCode').value.trim();
    const password = document.getElementById('uPassword').value;
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const dup = users.some((u) => u.email.toLowerCase() === email && u.id !== editingId);

    const badName = name.length < 3;
    const badCode = !code;
    const badPass = password.length < 6;
    document.getElementById('fName').classList.toggle('invalid', badName);
    document.getElementById('fEmail').classList.toggle('invalid', !emailOk || dup);
    document.getElementById('emailError').textContent = dup ? 'Email này đã được dùng.' : 'Email không hợp lệ.';
    document.getElementById('fCode').classList.toggle('invalid', badCode);
    document.getElementById('fPassword').classList.toggle('invalid', badPass);
    if (badName || !emailOk || dup || badCode || badPass) return;

    const payload = {
      name, email, code, password,
      role: document.getElementById('uRole').value,
      status: document.getElementById('uStatus').value,
      joinedAt: editingId ? users.find((u) => u.id === editingId).joinedAt : new Date().toISOString().slice(0, 10),
      lastLogin: editingId ? users.find((u) => u.id === editingId).lastLogin : '—'
    };

    const btn = document.getElementById('modalSave');
    btn.disabled = true;
    try {
      if (editingId) {
        const updated = await Api.update('users', editingId, payload);
        users[users.findIndex((u) => u.id === editingId)] = updated;
        toast('Đã cập nhật tài khoản.');
      } else {
        const created = await Api.add('users', payload);
        users.unshift(created);
        toast('Đã thêm tài khoản mới.');
      }
      Modal.close('formModal');
      render();
    } catch (err) {
      toast(err.message, 'danger');
    } finally {
      btn.disabled = false;
    }
  }

  function removeUser(id) {
    const u = users.find((x) => x.id === id);
    Confirm.ask(`Xóa tài khoản của ${u.name}? Hành động này không thể hoàn tác.`, async () => {
      await Api.remove('users', id);
      users = users.filter((x) => x.id !== id);
      render();
      toast('Đã xóa tài khoản.', 'warn');
    }, { title: 'Xóa tài khoản', okText: 'Xóa', danger: true });
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('createBtn').addEventListener('click', openCreate);
    document.getElementById('modalSave').addEventListener('click', saveUser);
    document.getElementById('tabs').addEventListener('click', (e) => {
      const b = e.target.closest('.chip');
      if (!b) return;
      tab = b.dataset.tab;
      document.querySelectorAll('#tabs .chip').forEach((c) => c.classList.toggle('active', c === b));
      render();
    });
    document.getElementById('search').addEventListener('input', render);
    document.getElementById('fRole').addEventListener('change', render);
  });
})();

/* ---------- Khóa học & chương · pages/admin/admin-courses.html (data-page="admin-courses") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'admin-courses') return;

  // CRUD khóa học & chương dùng chung Api/Store (js/api.js, js/modules/data.js).
  // Xóa không dây chuyền: chặn xóa khi còn dữ liệu liên kết để bảo toàn bài giảng, câu hỏi, tiến độ.
  let courses = [], chapters = [], lessons = [], questions = [], flashcards = [], assignments = [], exams = [];
  let tab = 'all';
  let editingId = null;
  let chapterCourseId = null;
  let editingChapterId = null;

  const chaptersOf = (courseId) => chapters
    .filter((ch) => ch.courseId === courseId)
    .sort((a, b) => ((a.order || 0) - (b.order || 0)) || (a.id - b.id));
  const lessonsOf = (courseId) => {
    const ids = new Set(chaptersOf(courseId).map((ch) => ch.id));
    return lessons.filter((l) => l.courseId === courseId || ids.has(l.chapterId));
  };

  // Trạng thái hiển thị của chương — xem Curriculum trong js/main.js
  function chapterState(ch) {
    if (Curriculum.isHiddenChapter(ch)) return { text: 'Ẩn khỏi chương trình', cls: 'badge-muted' };
    if (ch.status === 'draft') return { text: 'Bản nháp (ẩn)', cls: 'badge-warn' };
    if (ch.status === 'archived') return { text: 'Lưu trữ (ẩn)', cls: 'badge-muted' };
    return { text: 'Đang hiển thị', cls: 'badge-ok' };
  }

  App.ready(async () => {
    try {
      [courses, chapters, lessons, questions, flashcards, assignments, exams] = await Promise.all([
        Api.list('courses'), Api.list('chapters'), Api.list('lessons'), Api.list('questions'),
        Api.list('flashcards'), Api.list('assignments'), Api.list('exams')
      ]);
      render();
    } catch (err) {
      document.getElementById('courseList').innerHTML = UI.error(err.message, 'retryCourses');
      document.getElementById('retryCourses')?.addEventListener('click', () => location.reload());
    }
  });

  /* ---------- Danh sách khóa học ---------- */
  function render() {
    const box = document.getElementById('courseList');
    const list = courses.filter((c) => tab === 'all' || c.status === tab);
    if (!list.length) {
      box.innerHTML = UI.empty(
        tab === 'archived' ? 'Chưa có khóa học lưu trữ' : 'Chưa có khóa học',
        'Thêm khóa học mới để bắt đầu xây dựng chương trình.',
        '<button class="btn btn-sm btn-primary mt-2" type="button" data-create>+ Thêm khóa học</button>'
      );
      box.querySelectorAll('[data-create]').forEach((b) => b.addEventListener('click', openCreate));
      return;
    }
    box.innerHTML = list.map((c) => {
      const chs = chaptersOf(c.id);
      const vis = Curriculum.visibleChapters(chapters, c.id);
      const hidden = chs.length - vis.length;
      const lessonCount = lessonsOf(c.id).length;
      return `<article class="card" style="margin-bottom:1rem">
        <div class="card-body">
          <div class="row-between" style="align-items:flex-start;gap:.9rem;flex-wrap:wrap">
            <div class="row" style="align-items:flex-start;gap:.8rem;flex:1;min-width:220px">
              <span class="brand-mark" aria-hidden="true">${esc(c.icon || '∫')}</span>
              <div>
                <div class="row" style="gap:.5rem;flex-wrap:wrap">
                  <h3 style="margin:0">${esc(c.title)}</h3>
                  ${statusBadge('course', c.status)}
                </div>
                <p class="small muted" style="margin:.2rem 0 0">${esc(c.code || '—')}${c.semester ? ` · ${esc(c.semester)}` : ''}</p>
                ${c.description ? `<p class="small" style="margin:.45rem 0 0">${esc(c.description)}</p>` : ''}
                <p class="small muted" style="margin:.5rem 0 0">
                  ${fmtNum(vis.length)} chương đang hiển thị${hidden ? ` · ${fmtNum(hidden)} ẩn/lưu trữ` : ''} · ${fmtNum(lessonCount)} bài giảng
                </p>
              </div>
            </div>
            <div class="row" style="gap:.4rem;flex-wrap:wrap">
              <button class="btn btn-sm" type="button" data-chapters="${c.id}">${icon('layers')} Chương</button>
              <button class="btn btn-sm btn-ghost" type="button" data-edit="${c.id}" title="Sửa khóa học">${icon('edit')}</button>
              <button class="btn btn-sm btn-ghost" type="button" data-del="${c.id}" title="Xóa khóa học">${icon('trash')}</button>
            </div>
          </div>
        </div>
      </article>`;
    }).join('');
    box.querySelectorAll('[data-chapters]').forEach((b) => b.addEventListener('click', () => openChapters(Number(b.dataset.chapters))));
    box.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => openEdit(Number(b.dataset.edit))));
    box.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => removeCourse(Number(b.dataset.del))));
  }

  /* ---------- Thêm / sửa / xóa khóa học ---------- */
  function openCreate() {
    editingId = null;
    document.getElementById('modalTitle').textContent = 'Thêm khóa học';
    document.getElementById('cTitle').value = '';
    document.getElementById('cCode').value = '';
    document.getElementById('cSemester').value = '';
    document.getElementById('cDesc').value = '';
    document.getElementById('cStatus').value = 'active';
    document.querySelectorAll('#formModal .field').forEach((f) => f.classList.remove('invalid'));
    Modal.open('formModal');
  }

  function openEdit(id) {
    const c = courses.find((x) => x.id === id);
    if (!c) return;
    editingId = id;
    document.getElementById('modalTitle').textContent = 'Sửa khóa học';
    document.getElementById('cTitle').value = c.title;
    document.getElementById('cCode').value = c.code || '';
    document.getElementById('cSemester').value = c.semester || '';
    document.getElementById('cDesc').value = c.description || '';
    document.getElementById('cStatus').value = c.status === 'archived' ? 'archived' : 'active';
    document.querySelectorAll('#formModal .field').forEach((f) => f.classList.remove('invalid'));
    Modal.open('formModal');
  }

  async function saveCourse() {
    const title = document.getElementById('cTitle').value.trim();
    const code = document.getElementById('cCode').value.trim();
    const semester = document.getElementById('cSemester').value.trim();
    const description = document.getElementById('cDesc').value.trim();
    const status = document.getElementById('cStatus').value;
    const dup = code !== '' && courses.some((c) => (c.code || '').toUpperCase() === code.toUpperCase() && c.id !== editingId);
    const badTitle = title.length < 5;
    const badCode = code === '' || dup;
    document.getElementById('fTitle').classList.toggle('invalid', badTitle);
    document.getElementById('fCode').classList.toggle('invalid', badCode);
    document.querySelector('#fCode .error-text').textContent = dup ? 'Mã môn này đã được dùng.' : 'Nhập mã môn.';
    if (badTitle || badCode) return;

    const btn = document.getElementById('modalSave');
    btn.disabled = true;
    try {
      if (editingId) {
        // Không đổi id/key của khóa học; giữ nguyên chương và bài giảng liên kết
        const updated = await Api.update('courses', editingId, { title, code, semester, description, status });
        courses[courses.findIndex((c) => c.id === editingId)] = updated;
        toast('Đã cập nhật khóa học.');
      } else {
        const created = await Api.add('courses', { title, code, semester, description, status, icon: '∫', chapters: 0, lessonCount: 0 });
        courses.unshift(created);
        toast('Đã thêm khóa học mới.');
      }
      Modal.close('formModal');
      render();
    } catch (err) {
      toast(err.message, 'danger');
    } finally {
      btn.disabled = false;
    }
  }

  function removeCourse(id) {
    const c = courses.find((x) => x.id === id);
    if (!c) return;
    const chIds = new Set(chapters.filter((ch) => ch.courseId === id).map((ch) => ch.id));
    const nCh = chIds.size;
    const nL = lessons.filter((l) => l.courseId === id || chIds.has(l.chapterId)).length;
    const nQ = questions.filter((q) => q.courseId === id).length;
    const nF = flashcards.filter((f) => f.courseId === id).length;
    const nA = assignments.filter((a) => a.courseId === id).length;
    const nE = exams.filter((e) => e.courseId === id).length;
    const parts = [];
    if (nCh) parts.push(`${nCh} chương`);
    if (nL) parts.push(`${nL} bài giảng`);
    if (nQ) parts.push(`${nQ} câu hỏi`);
    if (nF) parts.push(`${nF} flashcard`);
    if (nA) parts.push(`${nA} bài tập`);
    if (nE) parts.push(`${nE} đề kiểm tra`);
    if (parts.length) {
      Confirm.ask(
        `Không thể xóa khóa học "${c.title}" vì vẫn còn ${parts.join(', ')} gắn với khóa học. Hệ thống không xóa dây chuyền để bảo toàn dữ liệu học tập. Hãy chuyển khóa học sang trạng thái "Lưu trữ" nếu không muốn hiển thị.`,
        () => {},
        { title: 'Không thể xóa khóa học', okText: 'Đã hiểu' }
      );
      return;
    }
    Confirm.ask(`Xóa khóa học "${c.title}"? Khóa học chưa có chương hay học liệu nào.`, async () => {
      await Api.remove('courses', id);
      courses = courses.filter((x) => x.id !== id);
      render();
      toast('Đã xóa khóa học.', 'warn');
    }, { title: 'Xóa khóa học', okText: 'Xóa', danger: true });
  }

  /* ---------- Chương của khóa học ---------- */
  function openChapters(courseId) {
    const c = courses.find((x) => x.id === courseId);
    if (!c) return;
    chapterCourseId = courseId;
    editingChapterId = null;
    document.getElementById('chapterTitle').textContent = `Chương · ${c.title}`;
    document.getElementById('newChapter').value = '';
    document.getElementById('fNewChapter').classList.remove('invalid');
    renderChapterList();
    Modal.open('chapterModal');
  }

  function renderChapterList() {
    const box = document.getElementById('chapterList');
    const chs = chaptersOf(chapterCourseId);
    if (!chs.length) {
      box.innerHTML = UI.empty('Chưa có chương', 'Nhập tên chương mới bên dưới để thêm vào khóa học.');
      return;
    }
    box.innerHTML = `<div class="list">${chs.map((ch) => {
      const st = chapterState(ch);
      const n = lessons.filter((l) => l.chapterId === ch.id).length;
      return `<div class="list-item" style="align-items:flex-start;gap:.6rem">
        <div style="flex:1;min-width:0">
          <h4>${esc(Curriculum.chapterCode(ch))}: ${esc(ch.title)} <span class="badge ${st.cls}">${st.text}</span></h4>
          <p>${fmtNum(n)} bài giảng · Thứ tự ${fmtNum(ch.order || 0)}${ch.description ? ` · ${esc(ch.description)}` : ''}</p>
        </div>
        <div class="row" style="gap:.25rem;flex:none">
          <button class="btn btn-sm btn-ghost" type="button" data-ch-edit="${ch.id}" title="Sửa chương">${icon('edit')}</button>
          <button class="btn btn-sm btn-ghost" type="button" data-ch-del="${ch.id}" title="Xóa chương">${icon('trash')}</button>
        </div>
      </div>`;
    }).join('')}</div>`;
    box.querySelectorAll('[data-ch-edit]').forEach((b) => b.addEventListener('click', () => openChapterEdit(Number(b.dataset.chEdit))));
    box.querySelectorAll('[data-ch-del]').forEach((b) => b.addEventListener('click', () => removeChapter(Number(b.dataset.chDel))));
  }

  async function addChapter() {
    const input = document.getElementById('newChapter');
    const title = input.value.trim();
    if (title.length < 3) {
      document.getElementById('fNewChapter').classList.add('invalid');
      input.focus();
      return;
    }
    document.getElementById('fNewChapter').classList.remove('invalid');
    const btn = document.getElementById('addChapterBtn');
    btn.disabled = true;
    try {
      // Chương mới xếp cuối khóa học theo chapter.order
      const maxOrder = chapters
        .filter((c) => c.courseId === chapterCourseId)
        .reduce((m, c) => Math.max(m, c.order || 0), 0);
      const created = await Api.add('chapters', {
        courseId: chapterCourseId,
        title,
        description: '',
        order: maxOrder + 1,
        status: 'published'
      });
      chapters.push(created);
      input.value = '';
      renderChapterList();
      render();
      toast('Đã thêm chương mới.');
    } catch (err) {
      toast(err.message, 'danger');
    } finally {
      btn.disabled = false;
    }
  }

  function openChapterEdit(id) {
    const ch = chapters.find((c) => c.id === id);
    if (!ch) return;
    editingChapterId = id;
    const c = courses.find((x) => x.id === ch.courseId);
    document.getElementById('chModalTitle').textContent = `Sửa chương · ${Curriculum.chapterCode(ch)}`;
    document.getElementById('chContext').textContent = `Thuộc khóa học: ${c ? c.title : '—'}`;
    document.getElementById('chTitle').value = ch.title;
    document.getElementById('chOrder').value = ch.order || 1;
    document.getElementById('chStatus').value = ch.status === 'published' ? 'published' : (ch.status === 'archived' ? 'archived' : 'draft');
    document.getElementById('chDesc').value = ch.description || '';
    document.querySelectorAll('#chapterFormModal .field').forEach((f) => f.classList.remove('invalid'));
    Modal.open('chapterFormModal');
  }

  async function saveChapter() {
    const ch = chapters.find((c) => c.id === editingChapterId);
    if (!ch) return;
    const title = document.getElementById('chTitle').value.trim();
    const orderRaw = document.getElementById('chOrder').value.trim();
    const order = Number(orderRaw);
    const orderOk = orderRaw !== '' && Number.isInteger(order) && order >= 1;
    document.getElementById('fChTitle').classList.toggle('invalid', title.length < 3);
    document.getElementById('fChOrder').classList.toggle('invalid', !orderOk);
    if (title.length < 3 || !orderOk) return;

    const btn = document.getElementById('chModalSave');
    btn.disabled = true;
    try {
      // Chỉ cập nhật trường quản trị được sửa; giữ nguyên id, key, courseId và liên kết bài giảng
      const updated = await Api.update('chapters', ch.id, {
        title,
        order,
        status: document.getElementById('chStatus').value,
        description: document.getElementById('chDesc').value.trim()
      });
      chapters[chapters.findIndex((c) => c.id === ch.id)] = updated;
      Modal.close('chapterFormModal');
      renderChapterList();
      render();
      toast('Đã cập nhật chương.');
    } catch (err) {
      toast(err.message, 'danger');
    } finally {
      btn.disabled = false;
    }
  }

  function removeChapter(id) {
    const ch = chapters.find((c) => c.id === id);
    if (!ch) return;
    const nLessons = lessons.filter((l) => l.chapterId === id).length;
    const nQ = questions.filter((q) => q.chapterId === id).length;
    const nF = flashcards.filter((f) => f.chapterId === id).length;
    if (nLessons || nQ || nF) {
      const parts = [];
      if (nLessons) parts.push(`${nLessons} bài giảng`);
      if (nQ) parts.push(`${nQ} câu hỏi`);
      if (nF) parts.push(`${nF} flashcard`);
      Confirm.ask(
        `Không thể xóa "${Curriculum.chapterCode(ch)}: ${ch.title}" vì vẫn còn ${parts.join(', ')} gắn với chương. Hệ thống không xóa dây chuyền để bảo toàn dữ liệu học tập. Hãy chuyển các bài giảng/câu hỏi sang chương khác trước, hoặc chuyển chương sang trạng thái "Ẩn (bản nháp)".`,
        () => {},
        { title: 'Không thể xóa chương', okText: 'Đã hiểu' }
      );
      return;
    }
    Confirm.ask(`Xóa chương "${Curriculum.chapterCode(ch)}: ${ch.title}"? Chương không còn bài giảng hay học liệu nào.`, async () => {
      await Api.remove('chapters', id);
      chapters = chapters.filter((c) => c.id !== id);
      renderChapterList();
      render();
      toast('Đã xóa chương.', 'warn');
    }, { title: 'Xóa chương', okText: 'Xóa', danger: true });
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('createBtn').addEventListener('click', openCreate);
    document.getElementById('modalSave').addEventListener('click', saveCourse);
    document.getElementById('tabs').addEventListener('click', (e) => {
      const b = e.target.closest('.chip');
      if (!b) return;
      tab = b.dataset.tab;
      document.querySelectorAll('#tabs .chip').forEach((c) => c.classList.toggle('active', c === b));
      render();
    });
    document.getElementById('addChapterBtn').addEventListener('click', addChapter);
    document.getElementById('newChapter').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); addChapter(); }
    });
    document.getElementById('chModalSave').addEventListener('click', saveChapter);
  });
})();
