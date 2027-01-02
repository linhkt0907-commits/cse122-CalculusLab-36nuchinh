/* ============================================================
   CalculusLab – Trang chủ & chức năng Khách
   Nạp cuối trang các trang pages/guest/*.html (index, courses, gallery, login, register,
   forgot-password, 403); dùng chung js/modules/data.js, js/api.js, js/main.js
   (và js/modules/graph.js ở trang index, gallery).
   Mỗi khối (function) bên dưới chỉ chạy trên trang có body[data-page] tương ứng.
   ============================================================ */

/* ---------- Trang chủ khách · pages/guest/index.html (data-page="index") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'index') return;

  Graph.hero(document.getElementById('heroCanvas'));

  App.ready(async () => {
    // Nút CTA đổi đích nếu đã đăng nhập
    const user = Auth.user();
    const cta = document.getElementById('ctaMain');
    if (user) {
      cta.href = Auth.home(user.role);
      cta.textContent = 'Vào lớp học ngay';
    }

    // 3 bài giảng đang mở theo cấu trúc môn học (bỏ chương đã ẩn khỏi chương trình)
    try {
      const [lessons, chapters] = await Promise.all([Api.list('lessons'), Api.list('chapters')]);
      const box = document.getElementById('featuredLessons');
      const featured = Curriculum.openLessons(lessons, chapters).slice(0, 3);
      if (!featured.length) {
        box.innerHTML = UI.empty('Chưa có bài giảng', 'Bài giảng sẽ hiện ở đây khi được xuất bản.');
        return;
      }
      box.innerHTML = featured.map((l) => {
        const ch = chapters.find((c) => c.id === l.chapterId);
        const code = Curriculum.lessonCode(ch, l);
        return `
        <a class="card card-hover" href="pages/student/lesson-view.html?id=${l.id}" style="text-decoration:none;color:inherit;padding:1.1rem">
          <div class="row-between">
            <span class="badge badge-brand">Bài ${code} · ${l.hasGraph ? 'Đồ thị động' : 'Bài đọc'}</span>
            <span class="small muted">${l.duration} phút</span>
          </div>
          <h3 class="mt-2" style="margin-bottom:.25rem">${esc(l.title)}</h3>
          <p class="small muted" style="margin:0">${esc(l.summary)}</p>
          <div class="row mt-2 small" style="color:var(--brand);font-weight:700">Học ngay ${icon('arrow')}</div>
        </a>`;
      }).join('');
    } catch (err) {
      document.getElementById('featuredLessons').innerHTML = UI.error(err.message, 'retryFeatured');
    }
  });
})();

/* ---------- Khóa học · pages/guest/courses.html (data-page="courses") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'courses') return;

  let courses = [];
  let chapters = [];
  let lessons = [];
  let filter = 'all';
  let keyword = '';
  let selectedCourse = null;

  // Cấu trúc hiển thị (bỏ chương đã ẩn khỏi chương trình, chương nháp/lưu trữ) lấy từ Curriculum trong js/main.js

  App.ready(async () => {
    const box = document.getElementById('courseList');
    document.querySelector('.search-wrap')?.insertAdjacentHTML('afterbegin', icon('search'));
    try {
      [courses, chapters, lessons] = await Promise.all([
        Api.list('courses'), Api.list('chapters'), Api.list('lessons')
      ]);
      render();
    } catch (err) {
      box.innerHTML = UI.error(err.message, 'retryCourses');
      document.getElementById('retryCourses')?.addEventListener('click', () => location.reload());
    }
  });

  function render() {
    const box = document.getElementById('courseList');
    const list = courses.filter((c) => {
      const okStatus = filter === 'all' || c.status === filter;
      const okKey = !keyword || (c.title + c.code + c.description).toLowerCase().includes(keyword);
      return okStatus && okKey;
    });

    if (!list.length) {
      box.innerHTML = UI.empty('Không tìm thấy khóa học',
        'Thử từ khóa khác hoặc bỏ bộ lọc trạng thái.',
        '<button class="btn btn-sm mt-2" type="button" data-reset-filter>Xóa bộ lọc</button>');
      box.querySelector('[data-reset-filter]')?.addEventListener('click', resetFilter);
      document.getElementById('countLine').textContent = '';
      return;
    }

    box.innerHTML = list.map((c) => {
      // Chỉ tính chương đang hiển thị và bài thuộc các chương đó (bỏ chương ẩn/khỏi chương trình)
      const visChapters = Curriculum.visibleChapters(chapters, c.id);
      const lessonCount = visChapters.reduce((n, ch) => n + Curriculum.chapterLessons(lessons, ch.id).length, 0);
      const chapterCount = visChapters.length;
      return `
      <article class="card card-hover" style="display:flex;flex-direction:column">
        <div class="card-body" style="flex:1">
          <div class="row-between">
            <span class="brand-mark" style="font-size:1.3rem">${esc(c.icon)}</span>
            ${statusBadge('course', c.status)}
          </div>
          <h3 class="mt-2" style="margin-bottom:.15rem">${esc(c.title)}</h3>
          <p class="small muted" style="margin:0 0 .6rem">${esc(c.code)} · ${esc(c.semester)}</p>
          <p class="small" style="color:var(--ink-2)">${esc(c.description)}</p>
          <div class="row small muted" style="gap:1rem">
            <span>${icon('layers')} ${chapterCount} chương</span>
            <span>${icon('book')} ${lessonCount} bài giảng</span>
          </div>
        </div>
        <div class="card-foot row" style="justify-content:space-between">
          <button class="btn btn-sm" type="button" data-syllabus="${c.id}">Xem đề cương</button>
        </div>
      </article>`;
    }).join('');

    document.getElementById('countLine').textContent = `Hiển thị ${list.length}/${courses.length} khóa học.`;

    box.querySelectorAll('[data-syllabus]').forEach((b) => b.addEventListener('click', () => openSyllabus(Number(b.dataset.syllabus))));
  }

  function resetFilter() {
    filter = 'all';
    keyword = '';
    document.getElementById('searchInput').value = '';
    document.querySelectorAll('#statusFilter .chip').forEach((c) => c.classList.toggle('active', c.dataset.filter === 'all'));
    render();
  }

  function openSyllabus(id) {
    const c = courses.find((x) => x.id === id);
    selectedCourse = c;
    const chs = Curriculum.visibleChapters(chapters, id);
    const body = document.getElementById('syllabusBody');

    body.innerHTML = `
      <div class="row-between" style="margin-bottom:1rem">
        <div>
          <h2 style="margin:0">${esc(c.title)}</h2>
          <p class="small muted" style="margin:0">${esc(c.code)} · ${esc(c.semester)}</p>
        </div>
        ${statusBadge('course', c.status)}
      </div>
      ${chs.length ? chs.map((ch) => {
        // Bài trong chương sắp theo lesson.order; bài nháp vẫn hiện với nhãn "Sắp mở"
        const ls = Curriculum.chapterLessons(lessons, ch.id);
        return `
          <div class="card" style="margin-bottom:.7rem">
            <div class="card-head"><h3>${esc(Curriculum.chapterCode(ch))}: ${esc(ch.title)}</h3><span class="small muted">${ls.length} bài</span></div>
            <div class="list">
              ${ls.length ? ls.map((l) => {
                const code = Curriculum.lessonCode(ch, l);
                const inner = `
                  <span class="li-ic">${icon('book')}</span>
                  <div style="flex:1">
                    <h4>Bài ${code} · ${esc(l.title)}</h4>
                    <p>${esc(l.summary)}</p>
                  </div>
                  ${Curriculum.isOpenLesson(l) ? '<span class="badge badge-ok">Mở</span>' : '<span class="badge badge-muted">Sắp mở</span>'}`;
                // Bài đang mở: bấm để vào bài giảng (Khách sẽ được chuyển tới trang đăng nhập theo quyền hiện có)
                return Curriculum.isOpenLesson(l)
                  ? `<a class="list-item li-click" style="padding:.6rem 1.2rem;text-decoration:none;color:inherit" href="pages/student/lesson-view.html?id=${l.id}">${inner}</a>`
                  : `<div class="list-item" style="padding:.6rem 1.2rem">${inner}</div>`;
              }).join('') : '<div class="table-empty small">Chương này chưa có bài giảng.</div>'}
            </div>
          </div>`;
      }).join('') : UI.empty('Chưa có chương nào', 'Đề cương đang được cập nhật.')}
    `;
    Modal.open('syllabusModal');
  }

  function enroll(id) {
    const c = courses.find((x) => x.id === id);
    const user = Auth.user();
    if (!user) {
      toast('Vui lòng đăng nhập để đăng ký khóa học.', 'warn');
      setTimeout(() => location.href = pageUrl('login') + '?next=' + encodeURIComponent(pageUrl('courses')), 700);
      return;
    }
    if (user.role !== 'student') {
      toast('Chỉ tài khoản sinh viên đăng ký khóa học.', 'warn');
      return;
    }
    toast(`Đã đăng ký "${c.title}". Bài giảng sẽ xuất hiện trong mục Học tập.`);
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('searchInput').addEventListener('input', (e) => {
      keyword = e.target.value.trim().toLowerCase();
      render();
    });
    document.getElementById('statusFilter').addEventListener('click', (e) => {
      const btn = e.target.closest('.chip');
      if (!btn) return;
      filter = btn.dataset.filter;
      document.querySelectorAll('#statusFilter .chip').forEach((c) => c.classList.toggle('active', c === btn));
      render();
    });
    document.getElementById('enrollBtn').addEventListener('click', () => {
      if (selectedCourse) enroll(selectedCourse.id);
    });
  });
})();

/* ---------- Thư viện đồ thị · pages/guest/gallery.html (data-page="gallery") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'gallery') return;

  let items = [];
  let topic = 'all';
  let graph = null;
  let current = null;

  App.ready(async () => {
    const box = document.getElementById('galleryList');
    try {
      items = await Api.list('gallery');
      render();
    } catch (err) {
      box.innerHTML = UI.error(err.message, 'retryGallery');
      document.getElementById('retryGallery')?.addEventListener('click', () => location.reload());
    }
  });

  function render() {
    const box = document.getElementById('galleryList');
    const list = items.filter((i) => topic === 'all' || i.topic === topic);
    if (!list.length) {
      box.innerHTML = UI.empty('Chưa có đồ thị nào', 'Bộ lọc hiện tại không có kết quả.');
      return;
    }
    box.innerHTML = list.map((g) => `
      <article class="card card-hover" style="overflow:hidden">
        <div style="position:relative;height:170px;border-bottom:1px solid var(--line);background:var(--surface-2)">
          <canvas style="width:100%;height:100%" data-thumb="${g.fn}"></canvas>
        </div>
        <div class="card-body">
          <div class="row-between">
            <h3 style="margin:0">${esc(g.title)}</h3>
            <span class="badge badge-muted">${esc(g.topic)}</span>
          </div>
          <p class="small muted" style="margin:.25rem 0 .8rem">${esc(g.desc)}</p>
          <button class="btn btn-sm btn-primary" type="button" data-open="${g.id}">Mở tương tác ${icon('arrow')}</button>
        </div>
      </article>`).join('');

    box.querySelectorAll('[data-thumb]').forEach((c) => Graph.thumb(c, c.dataset.thumb));
    box.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => openGraph(Number(b.dataset.open))));
  }

  function openGraph(id) {
    current = items.find((x) => x.id === id);
    document.getElementById('graphModalTitle').textContent = current.title;
    document.getElementById('graphModalSub').textContent = current.desc;
    Modal.open('graphModal');

    const fn = FUNCS[current.fn];
    const x0 = document.getElementById('ctlX0');
    const a = document.getElementById('ctlA');
    x0.min = fn.xmin; x0.max = fn.xmax; x0.value = 1;
    a.min = fn.xmin; a.max = 0; a.value = Math.max(fn.xmin, -1.5);
    document.getElementById('ctlTangent').checked = true;
    document.getElementById('ctlArea').checked = false;
    document.getElementById('ctlRiemann').checked = false;
    if (graph) graph.destroy();

    // Chờ modal hiển thị xong để canvas có kích thước thật
    requestAnimationFrame(() => {
      graph = new Graph(document.getElementById('galleryCanvas'), {
        fn: current.fn,
        x0: Number(x0.value),
        a: Number(a.value),
        b: Math.min(fn.xmax, Math.abs(Number(a.value)) || 1.5),
        n: Number(document.getElementById('ctlN').value),
        onStats: updateReadout
      });
      syncGraph();
    });
  }

  function syncGraph() {
    if (!graph) return;
    const x0 = Number(document.getElementById('ctlX0').value);
    const a = Number(document.getElementById('ctlA').value);
    const b = Math.min(FUNCS[current.fn].xmax, Math.abs(a) || 1.5);
    const n = Number(document.getElementById('ctlN').value);
    document.getElementById('outX0').textContent = x0.toFixed(1);
    document.getElementById('outN').textContent = n;
    document.getElementById('outAB').textContent = `${a.toFixed(1)} → ${b.toFixed(1)}`;
    graph.set({
      x0, a, b, n,
      showTangent: document.getElementById('ctlTangent').checked,
      showArea: document.getElementById('ctlArea').checked,
      showRiemann: document.getElementById('ctlRiemann').checked
    });
  }

  function updateReadout(s) {
    const lines = [
      `<span><strong>x₀</strong> = ${s.x0.toFixed(2)}</span>`,
      `<span><strong>f(x₀)</strong> = ${s.y0.toFixed(2)}</span>`,
      `<span><strong>f′(x₀)</strong> = ${s.slope === null ? '—' : s.slope.toFixed(2)}</span>`
    ];
    if (s.riemann !== null) lines.push(`<span><strong>Σ Riemann</strong> = ${s.riemann.toFixed(3)}</span>`);
    if (s.exact) lines.push(`<span><strong>∫ chính xác</strong> ≈ ${(Math.abs(s.exact) < 1e-9 ? 0 : s.exact).toFixed(3)}</span>`);
    document.getElementById('graphReadout').innerHTML = lines.join('');
  }

  document.addEventListener('DOMContentLoaded', () => {
    ['ctlX0', 'ctlA', 'ctlN'].forEach((id) => document.getElementById(id).addEventListener('input', syncGraph));
    ['ctlTangent', 'ctlArea', 'ctlRiemann'].forEach((id) => document.getElementById(id).addEventListener('change', syncGraph));
    document.getElementById('topicFilter').addEventListener('click', (e) => {
      const btn = e.target.closest('.chip');
      if (!btn) return;
      topic = btn.dataset.topic;
      document.querySelectorAll('#topicFilter .chip').forEach((c) => c.classList.toggle('active', c === btn));
      render();
    });
  });
})();

/* ---------- Đăng nhập · pages/guest/login.html (data-page="login") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'login') return;

  const params = new URLSearchParams(location.search);
  const nextPage = params.get('next') || '';
  // Chỉ chấp nhận next cùng origin và trỏ tới một trang có trong PAGE_META
  const validNext = (() => {
    if (!nextPage) return null;
    try {
      const url = new URL(nextPage, document.baseURI);
      const key = (url.pathname.split('/').pop() || '').replace(/\.html$/i, '');
      if (url.origin === location.origin && Object.prototype.hasOwnProperty.call(PAGE_META, key)) return url.href;
    } catch (e) { /* next không hợp lệ: bỏ qua */ }
    return null;
  })();
  const form = document.getElementById('loginForm');
  const emailField = document.getElementById('email');
  const passField = document.getElementById('password');
  const errBox = document.getElementById('loginError');

  function showError(msg) {
    errBox.innerHTML = `${icon('alert')}<div>${esc(msg)}</div>`;
    errBox.classList.remove('hidden');
  }

  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  function doLogin(email, password) {
    errBox.classList.add('hidden');
    const db = Store.load();
    const u = db.users.find((x) => x.email.toLowerCase() === email.toLowerCase() && x.password === password);
    if (!u) return showError('Sai email hoặc mật khẩu. Hãy thử lại hoặc dùng tài khoản demo.');
    if (u.status === 'pending') return showError('Tài khoản đang chờ quản trị viên duyệt. Vui lòng thử lại sau.');
    if (u.status === 'locked') return showError('Tài khoản đã bị khóa. Liên hệ quản trị viên để mở lại.');
    if (u.status === 'rejected') return showError('Yêu cầu tài khoản đã bị từ chối.');

    Auth.login(u);
    toast(`Xin chào ${u.name}!`);
    const target = validNext || Auth.home(u.role);
    setTimeout(() => location.href = target, 400);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = emailField.value.trim();
    const pass = passField.value;
    let ok = true;
    document.getElementById('fEmail').classList.toggle('invalid', !validEmail(email));
    document.getElementById('fPassword').classList.toggle('invalid', pass.length < 6);
    if (!validEmail(email) || pass.length < 6) ok = false;
    if (!ok) return;

    const btn = document.getElementById('submitBtn');
    btn.disabled = true;
    btn.textContent = 'Đang kiểm tra...';
    setTimeout(() => {
      btn.disabled = false;
      btn.textContent = 'Đăng nhập';
      doLogin(email, pass);
    }, 500);
  });

  document.querySelectorAll('[data-demo]').forEach((b) => b.addEventListener('click', () => {
    emailField.value = b.dataset.demo;
    passField.value = '123456';
    form.requestSubmit();
  }));
})();

/* ---------- Đăng ký · pages/guest/register.html (data-page="register") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'register') return;

  const form = document.getElementById('regForm');
  const errBox = document.getElementById('regError');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = (id) => document.getElementById(id).value.trim();
    const name = v('name'), email = v('email'), code = v('code');
    const role = document.getElementById('role').value;
    const pass = document.getElementById('password').value;
    const confirm = document.getElementById('confirm').value;
    const agree = document.getElementById('agree').checked;

    const checks = {
      fName: name.length >= 3,
      fEmail: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
      fCode: code.length >= 5,
      fPass: pass.length >= 6,
      fConfirm: confirm === pass && confirm.length >= 6,
      fAgree: agree
    };
    let ok = true;
    Object.entries(checks).forEach(([id, pass_]) => {
      document.getElementById(id).classList.toggle('invalid', !pass_);
      if (!pass_) ok = false;
    });
    if (!ok) return;

    const db = Store.load();
    if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      errBox.innerHTML = `${icon('alert')}<div>Email này đã được đăng ký. Hãy đăng nhập hoặc dùng email khác.</div>`;
      errBox.classList.remove('hidden');
      return;
    }
    errBox.classList.add('hidden');

    const btn = document.getElementById('regBtn');
    btn.disabled = true;
    btn.textContent = 'Đang tạo tài khoản...';
    await Api.add('users', {
      name, email, password: pass, role, code,
      status: 'pending',
      joinedAt: new Date().toISOString().slice(0, 10),
      lastLogin: '—'
    });

    document.querySelector('.auth-card').innerHTML = `
      <div class="center">
        <div class="feature-ic" style="margin:0 auto 1rem">${icon('check')}</div>
        <h1>Đăng ký thành công</h1>
        <p class="muted">Tài khoản <strong>${esc(email)}</strong> đã được tạo ở trạng thái
        <span class="badge badge-warn">Chờ duyệt</span>.</p>
        <p class="small muted">Quản trị viên sẽ duyệt trong mục Quản lý tài khoản.
        Sau khi được duyệt, bạn có thể đăng nhập và bắt đầu học.</p>
        <div class="stack mt-3">
          <a class="btn btn-primary btn-block" href="pages/guest/login.html">Về trang đăng nhập</a>
          <a class="btn btn-block" href="pages/guest/index.html">Về trang chủ</a>
        </div>
      </div>`;
    toast('Đã gửi yêu cầu tạo tài khoản.');
  });
})();

/* ---------- Quên mật khẩu · pages/guest/forgot-password.html (data-page="forgot-password") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'forgot-password') return;

  const form = document.getElementById('fpForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    document.getElementById('fEmail').classList.toggle('invalid', !valid);
    if (!valid) return;

    const btn = document.getElementById('fpBtn');
    btn.disabled = true;
    btn.textContent = 'Đang gửi...';
    setTimeout(() => {
      form.classList.add('hidden');
      document.getElementById('stateBox').innerHTML = `
        <div class="alert alert-ok" role="status">
          <span aria-hidden="true">✓</span>
          <div>
            <strong>Đã gửi yêu cầu đặt lại mật khẩu.</strong><br>
            Nếu <strong>${esc(email)}</strong> tồn tại trong hệ thống, bạn sẽ nhận được email hướng dẫn trong vài phút.
          </div>
        </div>
        <div class="card card-pad mt-2">
          <h3 style="margin-top:0">Bước tiếp theo</h3>
          <ol class="small" style="margin:0;padding-left:1.1rem;color:var(--ink-2)">
            <li>Mở email và bấm liên kết đặt lại mật khẩu.</li>
            <li>Tạo mật khẩu mới tối thiểu 6 ký tự.</li>
            <li>Đăng nhập lại bằng mật khẩu mới.</li>
          </ol>
        </div>
        <a class="btn btn-primary btn-block mt-3" href="pages/guest/login.html">Về trang đăng nhập</a>
        <button class="btn btn-ghost btn-block mt-1" type="button" id="resend">Gửi lại (đổi email khác)</button>`;
      document.getElementById('resend').addEventListener('click', () => {
        document.getElementById('stateBox').innerHTML = '';
        form.classList.remove('hidden');
        btn.disabled = false;
        btn.textContent = 'Gửi liên kết đặt lại';
      });
    }, 700);
  });
})();

/* ---------- Trang 403 · pages/guest/403.html (data-page="403") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== '403') return;

  const u = Auth.user();
  if (u) {
    document.getElementById('whoami').innerHTML =
      `Bạn đang đăng nhập với vai trò <strong>${ROLE_LABEL[u.role]}</strong> (${esc(u.name)}).`;
    document.getElementById('switchAccount').addEventListener('click', () => {
      Auth.logout();
    });
  }
})();
