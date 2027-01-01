/* ============================================================
   CalculusLab – Trang chủ & chức năng Giảng viên
   Nạp cuối trang các trang pages/teacher/*.html (teacher-home, assignment-manager,
   class-stats, grading, lesson-editor, question-bank); dùng chung js/modules/data.js,
   js/api.js, js/main.js (và js/modules/charts.js, js/modules/graph.js ở trang tương ứng).
   Mỗi khối (function) bên dưới chỉ chạy trên trang có body[data-page] tương ứng.
   ============================================================ */

/* ---------- Trang chủ giảng viên · pages/teacher/teacher-home.html (data-page="teacher-home") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'teacher-home') return;

  const activities = () => (Demo.state() === 'empty' ? [] : (Store.load().activities || []));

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
    const box = document.getElementById('teacherHome');
    if (!box) return;
    box.innerHTML = UI.error(err && err.message ? err.message : 'Không tải được dữ liệu.', 'retryTeacher');
    document.getElementById('retryTeacher')?.addEventListener('click', () => location.reload());
  }

  const countBy = (list, key, value) => list.filter((x) => x[key] === value).length;

  function renderKpis({ courses, chapters, lessons, assignments, exams, questions, flashcards }) {
    const lessonPub = countBy(lessons, 'status', 'published');
    const lessonDraft = countBy(lessons, 'status', 'draft');
    const assignOpen = countBy(assignments, 'status', 'open');
    const assignDraft = countBy(assignments, 'status', 'draft');
    const examOpen = countBy(exams, 'status', 'open');

    return [
      kpiCard({
        ic: 'book',
        label: 'Môn học',
        value: fmtNum(courses.length),
        sub: courses.length ? courses.map((c) => c.code).join(' · ') : 'Chưa có môn học'
      }),
      kpiCard({
        ic: 'layers',
        label: 'Chương',
        value: fmtNum(chapters.length),
        sub: chapters.length ? 'Trong cấu trúc môn học đang hiển thị' : 'Chưa có chương'
      }),
      kpiCard({
        ic: 'edit',
        tone: 'teal',
        label: 'Bài giảng',
        value: fmtNum(lessons.length),
        sub: lessons.length ? `${fmtNum(lessonPub)} xuất bản · ${fmtNum(lessonDraft)} bản nháp` : 'Chưa có bài giảng'
      }),
      kpiCard({
        ic: 'clip',
        tone: 'gold',
        label: 'Bài tập',
        value: fmtNum(assignments.length),
        sub: assignments.length ? `${fmtNum(assignOpen)} đang mở · ${fmtNum(assignDraft)} bản nháp` : 'Chưa có bài tập'
      }),
      kpiCard({
        ic: 'clock',
        tone: 'ok',
        label: 'Đề kiểm tra',
        value: fmtNum(exams.length),
        sub: exams.length ? `${fmtNum(examOpen)} đang mở` : 'Chưa có đề kiểm tra'
      }),
      kpiCard({
        ic: 'spark',
        tone: 'teal',
        label: 'Ngân hàng câu hỏi',
        value: fmtNum(questions.length),
        sub: `${fmtNum(flashcards.length)} flashcard công thức`
      })
    ].join('');
  }

  function buildDrafts({ courses, chapters, lessons, assignments }) {
    const courseTitle = (id) => {
      const c = courses.find((x) => x.id === id);
      return c ? c.title : 'Môn học';
    };

    const lessonDrafts = lessons
      .filter((l) => l.status === 'draft')
      .map((l) => {
        const ch = chapters.find((c) => c.id === l.chapterId);
        const hidden = Curriculum.isHiddenChapter(ch);
        return {
          icon: 'book',
          title: l.title,
          desc: `Bài giảng · ${courseTitle(l.courseId)}${ch ? ` · ${Curriculum.chapterCode(ch)}: ${ch.title}` : ''}${hidden ? ' (đã ẩn khỏi chương trình)' : ''} · ${fmtNum(l.duration || 0)} phút`,
          badge: statusBadge('lesson', 'draft'),
          tag: 'Bài giảng',
          href: pageUrl('lesson-editor'),
          action: 'Soạn tiếp'
        };
      });

    const assignmentDrafts = assignments
      .filter((a) => a.status === 'draft')
      .map((a) => ({
        icon: 'clip',
        title: a.title,
        desc: `Bài tập ${a.type === 'tu_luan' ? 'tự luận' : 'trắc nghiệm'} · Hạn nộp ${fmtDate(a.dueDate)}`,
        badge: statusBadge('assignment', 'draft'),
        tag: 'Bài tập',
        href: pageUrl('assignment-manager'),
        action: 'Mở quản lý'
      }));

    return lessonDrafts.concat(assignmentDrafts);
  }

  function renderDrafts(drafts) {
    const body = drafts.length
      ? `<div class="list">${drafts.map((d) => `<div class="list-item tch-draft">
          <span class="li-ic">${icon(d.icon)}</span>
          <div>
            <h4>${esc(d.title)} ${d.badge}</h4>
            <p>${esc(d.desc)}</p>
          </div>
          <div class="tch-draft-actions">
            <span class="badge badge-muted">${esc(d.tag)}</span>
            <a class="role-card-link" href="${d.href}">${esc(d.action)} ${icon('arrow')}</a>
          </div>
        </div>`).join('')}</div>`
      : UI.empty('Không có nội dung đang soạn', 'Các bài giảng và bài tập ở trạng thái nháp sẽ hiện ở đây.');

    return `<div class="card">
      <div class="card-head">
        <h3>Nội dung đang soạn / bản nháp</h3>
        <span class="badge ${drafts.length ? 'badge-warn' : 'badge-muted'}">${fmtNum(drafts.length)} bản nháp</span>
      </div>
      ${body}
    </div>`;
  }

  function renderActivity(acts) {
    const body = acts.length
      ? `<div class="list">${acts.map((a) => `<div class="list-item tch-act">
          <span class="li-ic">${icon(a.icon || 'spark')}</span>
          <div><h4>${esc(a.text)}</h4></div>
          <span class="li-time">${esc(a.time)}</span>
        </div>`).join('')}</div>`
      : UI.empty('Chưa có cập nhật', 'Hoạt động cập nhật học liệu và chấm bài sẽ hiện ở đây.');

    return `<div class="card">
      <div class="card-head"><h3>Hoạt động cập nhật gần đây</h3></div>
      ${body}
    </div>`;
  }

  App.ready(async () => {
    RoleHome.mountHeader();
    const dateIcon = document.getElementById('dateIcon');
    if (dateIcon) dateIcon.innerHTML = icon('clock');
    mountIcons();

    const box = document.getElementById('teacherHome');
    if (!box) return;

    try {
      const [courses, chapters, lessons, assignments, exams, questions, flashcards] = await Promise.all([
        Api.list('courses'),
        Api.list('chapters'),
        Api.list('lessons'),
        Api.list('assignments'),
        Api.list('exams'),
        Api.list('questions'),
        Api.list('flashcards')
      ]);

      const data = { courses, chapters, lessons, assignments, exams, questions, flashcards };
      const drafts = buildDrafts(data);
      // KPI tính trên cấu trúc môn học đang hiển thị (bỏ chương đã ẩn khỏi chương trình) — xem Curriculum trong js/main.js
      const visChapters = Curriculum.visibleChapters(chapters, null);
      const visChapterIds = new Set(visChapters.map((ch) => ch.id));
      const visLessons = lessons.filter((l) => visChapterIds.has(l.chapterId));
      const kpiData = { ...data, chapters: visChapters, lessons: visLessons };

      box.innerHTML = `
        <div class="grid grid-3">${renderKpis(kpiData)}</div>
        <div class="grid grid-2">${renderDrafts(drafts)}${renderActivity(activities())}</div>`;
    } catch (err) {
      showError(err);
    }
  });
})();

/* ---------- Bài tập & đề · pages/teacher/assignment-manager.html (data-page="assignment-manager") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'assignment-manager') return;

  let assignments = [], lessons = [], chapters = [], courses = [];
  let editingId = null;

  // Danh sách bài giảng gắn theo môn → chương đang hiển thị (mã "Chương N", "N.M" thống nhất các màn hình).
  // Chương đã ẩn khỏi chương trình vẫn còn trong danh sách để bài tập cũ giữ nguyên liên kết khi sửa.
  function lessonOptions() {
    const vis = Curriculum.visibleChapters(chapters, null);
    const visIds = new Set(vis.map((ch) => ch.id));
    const optionsOf = (ch) => lessons
      .filter((l) => l.chapterId === ch.id)
      .sort((a, b) => ((a.order || 0) - (b.order || 0)) || (a.id - b.id))
      .map((l) => {
        const code = Curriculum.lessonCode(ch, l);
        const note = visIds.has(ch.id)
          ? (Curriculum.isOpenLesson(l) ? '' : ' · sắp mở')
          : ' · ẩn khỏi chương trình';
        return `<option value="${l.id}">Bài ${code} · ${esc(l.title)}${note}</option>`;
      }).join('');
    const groups = [];
    courses.forEach((c) => {
      vis.filter((ch) => ch.courseId === c.id).forEach((ch) => {
        const opts = optionsOf(ch);
        if (opts) groups.push(`<optgroup label="${esc(`${c.title} · ${Curriculum.chapterCode(ch)}: ${ch.title}`)}">${opts}</optgroup>`);
      });
    });
    const hidden = chapters
      .filter((ch) => !visIds.has(ch.id))
      .sort((a, b) => ((a.courseId || 0) - (b.courseId || 0)) || ((a.order || 0) - (b.order || 0)) || (a.id - b.id));
    hidden.forEach((ch) => {
      const opts = optionsOf(ch);
      if (!opts) return;
      const c = courses.find((x) => x.id === ch.courseId);
      groups.push(`<optgroup label="${esc(`Đã ẩn khỏi chương trình · ${c ? `${c.title} · ` : ''}${Curriculum.chapterCode(ch)}: ${ch.title}`)}">${opts}</optgroup>`);
    });
    return groups.join('');
  }

  App.ready(async () => {
    try {
      [assignments, lessons, chapters, courses] = await Promise.all([
        Api.list('assignments'), Api.list('lessons'), Api.list('chapters'), Api.list('courses')
      ]);
      document.getElementById('aLesson').innerHTML = lessonOptions();
      document.querySelector('.search-wrap')?.insertAdjacentHTML('afterbegin', icon('search'));
      renderStats();
      renderTable();
    } catch (err) {
      document.getElementById('tableBox').innerHTML = UI.error(err.message, 'retryAssign');
      document.getElementById('retryAssign')?.addEventListener('click', () => location.reload());
    }
  });

  function renderStats() {
    const open = assignments.filter((a) => a.status === 'open').length;
    const drafts = assignments.filter((a) => a.status === 'draft').length;
    const subs = assignments.reduce((s, a) => s + (a.submissions || 0), 0);
    document.getElementById('statCards').innerHTML = `
      <div class="card kpi"><div class="kpi-ic">${icon('clip')}</div><div>
        <div class="kpi-label">Tổng bài tập</div><div class="kpi-value">${assignments.length}</div></div></div>
      <div class="card kpi"><div class="kpi-ic ok">${icon('check')}</div><div>
        <div class="kpi-label">Đang giao</div><div class="kpi-value">${open}</div></div></div>
      <div class="card kpi"><div class="kpi-ic gold">${icon('file')}</div><div>
        <div class="kpi-label">Bản nháp</div><div class="kpi-value">${drafts}</div></div></div>
      <div class="card kpi"><div class="kpi-ic teal">${icon('users')}</div><div>
        <div class="kpi-label">Lượt nộp</div><div class="kpi-value">${subs}</div></div></div>`;
  }

  function renderTable() {
    const key = document.getElementById('search').value.trim().toLowerCase();
    const type = document.getElementById('fType').value;
    const st = document.getElementById('fStatus').value;
    const list = assignments.filter((a) =>
      (type === 'all' || a.type === type) &&
      (st === 'all' || a.status === st) &&
      (!key || a.title.toLowerCase().includes(key)));

    const box = document.getElementById('tableBox');
    if (!list.length) {
      box.innerHTML = UI.empty('Không có bài tập phù hợp', 'Thử bỏ bộ lọc hoặc tạo bài mới.',
        '<button class="btn btn-sm mt-2" type="button" id="emptyCreate">+ Tạo bài tập</button>');
      document.getElementById('emptyCreate')?.addEventListener('click', openCreate);
      return;
    }

    box.innerHTML = `<div class="table-wrap"><table class="table">
      <thead><tr><th>Bài tập</th><th>Loại</th><th>Độ khó</th><th>Hạn nộp</th><th class="num">Nộp</th><th>Trạng thái</th><th style="text-align:right">Hành động</th></tr></thead>
      <tbody>${list.map((a) => {
        const lesson = lessons.find((l) => l.id === a.lessonId);
        const lch = lesson ? chapters.find((c) => c.id === lesson.chapterId) : null;
        const lessonName = lesson ? `Bài ${Curriculum.lessonCode(lch, lesson)} · ${lesson.title}` : 'Chưa gắn bài';
        return `<tr>
          <td><strong>${esc(a.title)}</strong><div class="small muted">${esc(lessonName)}</div></td>
          <td><span class="badge badge-muted">${a.type === 'tu_luan' ? 'Tự luận' : 'Trắc nghiệm'}</span></td>
          <td>${statusBadge('difficulty', a.difficulty)}</td>
          <td class="small">${fmtDate(a.dueDate)}</td>
          <td class="num">${a.submissions || 0}</td>
          <td>${statusBadge('assignment', a.status)}</td>
          <td style="text-align:right;white-space:nowrap">
            <button class="btn btn-sm btn-ghost" type="button" data-edit="${a.id}" title="Sửa">${icon('edit')}</button>
            <button class="btn btn-sm btn-ghost" type="button" data-close-a="${a.id}" title="${a.status === 'closed' ? 'Mở lại' : 'Đóng bài'}">${icon(a.status === 'closed' ? 'play' : 'lock')}</button>
            <button class="btn btn-sm btn-ghost" type="button" data-del="${a.id}" title="Xóa">${icon('trash')}</button>
          </td></tr>`;
      }).join('')}</tbody></table></div>`;

    box.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => openEdit(Number(b.dataset.edit))));
    box.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => removeAssignment(Number(b.dataset.del))));
    box.querySelectorAll('[data-close-a]').forEach((b) => b.addEventListener('click', () => toggleClose(Number(b.dataset.closeA))));
  }

  function openCreate() {
    editingId = null;
    document.getElementById('modalTitle').textContent = 'Tạo bài tập';
    document.getElementById('aTitle').value = '';
    document.getElementById('aType').value = 'trac_nghiem';
    document.getElementById('aDifficulty').value = 'trung_binh';
    document.getElementById('aDue').value = '';
    document.getElementById('aStatus').value = 'draft';
    document.getElementById('aLesson').selectedIndex = 0;
    document.getElementById('fTitle').classList.remove('invalid');
    document.getElementById('fDue').classList.remove('invalid');
    Modal.open('formModal');
  }

  function openEdit(id) {
    const a = assignments.find((x) => x.id === id);
    editingId = id;
    document.getElementById('modalTitle').textContent = 'Sửa bài tập';
    document.getElementById('aTitle').value = a.title;
    document.getElementById('aType').value = a.type;
    document.getElementById('aDifficulty').value = a.difficulty;
    document.getElementById('aDue').value = a.dueDate;
    document.getElementById('aStatus').value = a.status;
    document.getElementById('aLesson').value = a.lessonId;
    document.getElementById('fTitle').classList.remove('invalid');
    document.getElementById('fDue').classList.remove('invalid');
    Modal.open('formModal');
  }

  async function saveAssignment() {
    const title = document.getElementById('aTitle').value.trim();
    const due = document.getElementById('aDue').value;
    let ok = true;
    document.getElementById('fTitle').classList.toggle('invalid', title.length < 5);
    document.getElementById('fDue').classList.toggle('invalid', !due);
    if (title.length < 5 || !due) ok = false;
    if (!ok) return;

    const lessonId = Number(document.getElementById('aLesson').value);
    const pickedLesson = lessons.find((l) => l.id === lessonId);
    const pickedCh = pickedLesson ? chapters.find((c) => c.id === pickedLesson.chapterId) : null;
    const old = editingId ? assignments.find((x) => x.id === editingId) : null;
    const payload = {
      title,
      type: document.getElementById('aType').value,
      difficulty: document.getElementById('aDifficulty').value,
      dueDate: due,
      status: document.getElementById('aStatus').value,
      lessonId,
      // Môn lấy theo chương của bài giảng được chọn (không cố định môn 1)
      courseId: pickedCh ? pickedCh.courseId : (pickedLesson ? pickedLesson.courseId : (old ? old.courseId : 1)),
      // Giữ liên kết câu hỏi của bài tập cũ khi chỉ sửa thông tin
      questionIds: old ? (old.questionIds || []) : [],
      submissions: old ? old.submissions : 0
    };

    const btn = document.getElementById('modalSave');
    btn.disabled = true;
    try {
      if (editingId) {
        const updated = await Api.update('assignments', editingId, payload);
        assignments[assignments.findIndex((a) => a.id === editingId)] = updated;
        toast('Đã cập nhật bài tập.');
      } else {
        const created = await Api.add('assignments', payload);
        assignments.unshift(created);
        toast('Đã tạo bài tập mới.');
      }
      Modal.close('formModal');
      renderStats();
      renderTable();
    } catch (err) {
      toast(err.message, 'danger');
    } finally {
      btn.disabled = false;
    }
  }

  async function toggleClose(id) {
    const a = assignments.find((x) => x.id === id);
    const next = a.status === 'closed' ? 'open' : 'closed';
    await Api.update('assignments', id, { status: next });
    a.status = next;
    renderStats();
    renderTable();
    toast(next === 'closed' ? 'Đã đóng bài tập (sinh viên không nộp được nữa).' : 'Đã mở lại bài tập.', 'warn');
  }

  function removeAssignment(id) {
    const a = assignments.find((x) => x.id === id);
    Confirm.ask(`Xóa vĩnh viễn bài tập "${a.title}"?`, async () => {
      await Api.remove('assignments', id);
      assignments = assignments.filter((x) => x.id !== id);
      renderStats();
      renderTable();
      toast('Đã xóa bài tập.', 'warn');
    }, { title: 'Xóa bài tập', okText: 'Xóa', danger: true });
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('createBtn').addEventListener('click', openCreate);
    document.getElementById('modalSave').addEventListener('click', saveAssignment);
    ['search', 'fType', 'fStatus'].forEach((id) => document.getElementById(id).addEventListener('input', renderTable));
    document.getElementById('fType').addEventListener('change', renderTable);
    document.getElementById('fStatus').addEventListener('change', renderTable);
  });
})();

/* ---------- Thống kê lớp · pages/teacher/class-stats.html (data-page="class-stats") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'class-stats') return;

  let students = [], submissions = [], weekly = null;

  App.ready(async () => {
    try {
      const db = await Api.list('students');
      students = db;
      submissions = await Api.list('submissions');
      weekly = Store.load().weeklyActivity || { labels: [], lessons: [], submissions: [] };

      const classes = [...new Set(students.map((s) => s.className))].sort();
      document.getElementById('fClass').innerHTML += classes
        .map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');

      renderKpis();
      renderCharts();
      renderTable();
    } catch (err) {
      document.getElementById('studentBox').innerHTML = UI.error(err.message, 'retryStats');
      document.getElementById('retryStats')?.addEventListener('click', () => location.reload());
    }
  });

  const graded = () => submissions.filter((s) => s.status === 'graded' && typeof s.score === 'number');
  const avgScore = (arr) => arr.length ? arr.reduce((s, x) => s + x.score, 0) / arr.length : 0;
  const classStudents = () => {
    const c = document.getElementById('fClass').value;
    return c === 'all' ? students : students.filter((s) => s.className === c);
  };

  function renderKpis() {
    const g = graded();
    const avg = avgScore(g);
    const passRate = g.length ? (g.filter((s) => s.score >= 5).length / g.length) * 100 : 0;
    const pending = submissions.filter((s) => s.status === 'pending').length;

    document.getElementById('kpis').innerHTML = `
      <div class="card kpi"><div class="kpi-ic">${icon('users')}</div><div>
        <div class="kpi-label">Sĩ số hiển thị</div><div class="kpi-value">${classStudents().length}</div></div></div>
      <div class="card kpi"><div class="kpi-ic teal">${icon('chart')}</div><div>
        <div class="kpi-label">Điểm trung bình</div><div class="kpi-value">${avg.toFixed(1)}</div></div></div>
      <div class="card kpi"><div class="kpi-ic ok">${icon('check')}</div><div>
        <div class="kpi-label">Tỉ lệ đạt (≥ 5)</div><div class="kpi-value">${Math.round(passRate)}%</div></div></div>
      <div class="card kpi"><div class="kpi-ic gold">${icon('clock')}</div><div>
        <div class="kpi-label">Bài chờ chấm</div><div class="kpi-value">${pending}</div></div></div>`;
  }

  function renderCharts() {
    const buckets = [0, 0, 0, 0, 0];
    graded().forEach((s) => {
      const i = Math.min(4, Math.floor(s.score / 2));
      buckets[i]++;
    });
    Chart.bar(document.getElementById('distChart'), {
      labels: ['0–2', '2–4', '4–6', '6–8', '8–10'],
      values: buckets,
      colors: ['#b91c1c', '#d97706', '#0e7490', '#4338ca', '#047857'],
      showValues: true
    });

    Chart.line(document.getElementById('weekChart'), {
      labels: weekly.labels,
      series: [
        { values: weekly.lessons, color: '#4338ca' },
        { values: weekly.submissions, color: '#0e7490' }
      ]
    });
  }

  function toneClass(avg) {
    return avg >= 7 ? 'ok' : avg >= 5 ? 'warn' : 'danger';
  }

  function renderTable() {
    const onlyWeak = document.getElementById('onlyWeak').checked;
    let list = classStudents().slice().sort((a, b) => a.avg - b.avg);
    if (onlyWeak) list = list.filter((s) => s.weak);

    const box = document.getElementById('studentBox');
    if (!list.length) {
      box.innerHTML = UI.empty('Không có sinh viên nào', onlyWeak
        ? 'Lớp này hiện không có sinh viên bị gắn nhãn cần hỗ trợ.'
        : 'Thử chọn lớp khác.');
      return;
    }

    box.innerHTML = `<div class="table-wrap"><table class="table">
      <thead><tr><th>Sinh viên</th><th>Lớp</th><th style="min-width:160px">Tiến độ</th><th class="num">Điểm TB</th><th>Trạng thái</th><th></th></tr></thead>
      <tbody>${list.map((s) => `
        <tr>
          <td><strong>${esc(s.name)}</strong><div class="small muted">${esc(s.code)}</div></td>
          <td class="small">${esc(s.className)}</td>
          <td>
            <div class="row" style="gap:.6rem;flex-wrap:nowrap">
              <div class="progress ${toneClass(s.avg)}" style="flex:1"><span style="width:${s.progress}%"></span></div>
              <span class="small muted" style="min-width:34px;text-align:right">${s.progress}%</span>
            </div>
          </td>
          <td class="num"><strong>${s.avg.toFixed(1)}</strong></td>
          <td>${s.weak
            ? '<span class="badge badge-danger">Cần hỗ trợ</span>'
            : '<span class="badge badge-ok">Ổn định</span>'}</td>
          <td style="text-align:right">
            <button class="btn btn-sm btn-ghost" type="button" data-remind="${s.id}">Nhắc nhở</button>
          </td>
        </tr>`).join('')}</tbody></table></div>`;

    box.querySelectorAll('[data-remind]').forEach((b) => b.addEventListener('click', () => {
      const s = students.find((x) => x.id === Number(b.dataset.remind));
      toast(`Đã gửi nhắc nhở tới ${s.name}.`, 'ok');
    }));
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('fClass').addEventListener('change', () => {
      renderKpis();
      renderTable();
    });
    document.getElementById('onlyWeak').addEventListener('change', renderTable);
    document.getElementById('remindBtn').addEventListener('click', () => {
      const weak = classStudents().filter((s) => s.weak);
      if (!weak.length) return toast('Không có sinh viên cần hỗ trợ trong lớp này.', 'warn');
      Confirm.ask(`Gửi email nhắc nhở tới ${weak.length} sinh viên cần hỗ trợ?`, () => {
        toast(`Đã gửi nhắc nhở tới ${weak.length} sinh viên.`, 'ok');
      }, { title: 'Gửi nhắc nhở', okText: 'Gửi' });
    });
  });
})();

/* ---------- Chấm bài · pages/teacher/grading.html (data-page="grading") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'grading') return;

  let subs = [], assignments = [], questions = [], students = [], exams = [];
  let tab = 'pending', selectedId = null;

  App.ready(async () => {
    try {
      [subs, assignments, questions, students, exams] = await Promise.all([
        Api.list('submissions'), Api.list('assignments'), Api.list('questions'), Api.list('students'), Api.list('exams')
      ]);
      document.querySelector('.search-wrap')?.insertAdjacentHTML('afterbegin', icon('search'));
      const opts = [...new Set(subs.map((s) => s.assignmentTitle))];
      document.getElementById('fAssignment').innerHTML += opts
        .map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join('');
      renderList();
      renderBadge();
    } catch (err) {
      document.getElementById('subList').innerHTML = UI.error(err.message, 'retrySubs');
      document.getElementById('retrySubs')?.addEventListener('click', () => location.reload());
    }
  });

  function renderBadge() {
    const n = subs.filter((s) => s.status === 'pending').length;
    document.getElementById('pendingBadge').textContent = n ? `${n} bài chờ chấm` : 'Đã chấm hết 🎉';
    document.getElementById('pendingBadge').className = 'badge ' + (n ? 'badge-warn' : 'badge-ok');
  }

  function visibleSubs() {
    const key = document.getElementById('search').value.trim().toLowerCase();
    const a = document.getElementById('fAssignment').value;
    return subs.filter((s) =>
      (tab === 'all' || s.status === tab) &&
      (a === 'all' || s.assignmentTitle === a) &&
      (!key || s.studentName.toLowerCase().includes(key) || s.assignmentTitle.toLowerCase().includes(key)))
      .sort((x, y) => (x.status === 'pending' ? -1 : 1) - (y.status === 'pending' ? -1 : 1));
  }

  function renderList() {
    const list = visibleSubs();
    const box = document.getElementById('subList');
    if (!list.length) {
      box.innerHTML = UI.empty('Không có bài nộp nào', tab === 'pending'
        ? 'Tuyệt vời — bạn đã chấm hết bài đang chờ.'
        : 'Thử đổi bộ lọc hoặc từ khóa tìm kiếm.');
      return;
    }
    box.innerHTML = `<div class="list">${list.map((s) => `
      <div class="list-item li-click ${s.id === selectedId ? 'sel' : ''}" data-sub="${s.id}" role="button" tabindex="0">
        <div class="li-ic">${icon('user')}</div>
        <div style="min-width:0;flex:1">
          <h4>${esc(s.studentName)}</h4>
          <p>${esc(s.assignmentTitle)} · ${fmtDate(s.submittedAt)}</p>
          <div class="mt-1">${statusBadge('submission', s.status)}
            ${isExamSub(s) ? '<span class="badge badge-brand">Bài kiểm tra</span>' : ''}
            ${s.status === 'graded' ? `<span class="badge badge-muted">${Number(s.score).toFixed(1)} điểm</span>` : ''}</div>
        </div>
      </div>`).join('')}</div>`;
    box.querySelectorAll('[data-sub]').forEach((el) => {
      const pick = () => { selectedId = Number(el.dataset.sub); renderList(); renderDetail(); };
      el.addEventListener('click', pick);
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    });
  }

  // Bài nộp của kỳ thi được đánh dấu kind/examId khi nộp ở exam-taking.html
  function isExamSub(s) {
    return s.kind === 'exam' || s.examId != null;
  }

  function examOf(s) {
    return isExamSub(s) ? exams.find((e) => e.id === s.examId) : null;
  }

  // Khớp bài nộp với bài tập: ưu tiên assignmentId, dữ liệu cũ khớp theo tên
  function assignmentOf(s) {
    if (isExamSub(s)) return null;
    const byId = s.assignmentId != null ? assignments.find((a) => a.id === s.assignmentId) : null;
    const byTitle = assignments.find((a) => a.title === s.assignmentTitle) || null;
    if (byId && (!s.assignmentTitle || byId.title === s.assignmentTitle)) return byId;
    return byTitle;
  }

  function referenceQuestions(s) {
    const source = examOf(s) || assignmentOf(s);
    if (!source || !source.questionIds || !source.questionIds.length) return [];
    return source.questionIds.map((qid) => questions.find((q) => q.id === qid)).filter(Boolean);
  }

  function renderDetail() {
    const col = document.getElementById('detailCol');
    const s = subs.find((x) => x.id === selectedId);
    if (!s) return;
    const st = students.find((x) => x.id === s.studentId);
    const refs = referenceQuestions(s);
    const graded = s.status === 'graded';

    col.innerHTML = `<div class="card sticky">
      <div class="card-head">
        <h3 style="font-size:1rem">${esc(s.studentName)}</h3>
        ${statusBadge('submission', s.status)}
      </div>
      <dl class="kv">
        <dt>Mã số</dt><dd>${esc(st ? st.code : '—')}</dd>
        <dt>Lớp</dt><dd>${esc(st ? st.className : '—')}</dd>
        <dt>${isExamSub(s) ? 'Bài kiểm tra' : 'Bài tập'}</dt><dd>${esc(s.assignmentTitle)}</dd>
        <dt>Nộp lúc</dt><dd>${fmtDate(s.submittedAt)}</dd>
      </dl>
      <div class="divider"></div>
      <p class="small muted" style="margin-bottom:.4rem">Bài làm của sinh viên</p>
      <div class="quote-box">${esc(s.answer || '(Không có nội dung)')}</div>

      ${refs.length ? `<div class="divider"></div>
        <p class="small muted" style="margin-bottom:.4rem">Câu hỏi trong đề &amp; đáp án tham khảo</p>
        ${refs.map((q) => `<details class="mt-1">
          <summary class="small" style="cursor:pointer">${esc(q.content)}</summary>
          <div class="small muted mt-1">Đáp án: <strong>${esc(typeof q.answer === 'number' ? q.options[q.answer] : q.answer)}</strong><br>${esc(q.explanation)}</div>
        </details>`).join('')}` : ''}

      <div class="divider"></div>
      <div class="field" id="fScore">
        <label for="score">Điểm (0 – 10)</label>
        <input class="input" id="score" type="number" min="0" max="10" step="0.1" value="${graded ? s.score : ''}" placeholder="VD: 8.5">
        <span class="error-text">Điểm phải là số từ 0 đến 10.</span>
        <div class="row mt-1" id="quickScore">
          ${[5, 7, 8, 9, 10].map((v) => `<button class="chip chip-soft" type="button" data-score="${v}">${v}</button>`).join('')}
        </div>
      </div>
      <div class="field">
        <label for="comment">Nhận xét</label>
        <textarea class="textarea" id="comment" rows="3" placeholder="Nhận xét cho sinh viên...">${esc(s.comment || '')}</textarea>
      </div>
      <button class="btn btn-primary btn-block" type="button" id="gradeBtn">
        ${graded ? 'Cập nhật điểm' : 'Chấm &amp; lưu điểm'}
      </button>
      ${graded ? '<button class="btn btn-ghost btn-block mt-1" type="button" id="undoBtn">Chuyển về chờ chấm</button>' : ''}
    </div>`;

    document.querySelectorAll('#quickScore [data-score]').forEach((b) =>
      b.addEventListener('click', () => { document.getElementById('score').value = b.dataset.score; }));
    document.getElementById('gradeBtn').addEventListener('click', saveGrade);
    document.getElementById('undoBtn')?.addEventListener('click', undoGrade);
  }

  async function saveGrade() {
    const s = subs.find((x) => x.id === selectedId);
    const input = document.getElementById('score');
    const val = Number(input.value);
    const bad = input.value.trim() === '' || isNaN(val) || val < 0 || val > 10;
    document.getElementById('fScore').classList.toggle('invalid', bad);
    if (bad) return;

    const btn = document.getElementById('gradeBtn');
    btn.disabled = true;
    try {
      const updated = await Api.update('submissions', s.id, {
        score: Math.round(val * 10) / 10,
        comment: document.getElementById('comment').value.trim(),
        status: 'graded'
      });
      Object.assign(s, updated);
      toast(`Đã lưu điểm ${s.score} cho ${s.studentName}.`);
      const nextPending = visibleSubs().find((x) => x.status === 'pending' && x.id !== s.id);
      selectedId = nextPending ? nextPending.id : s.id;
      renderBadge();
      renderList();
      renderDetail();
    } catch (err) {
      toast(err.message, 'danger');
    } finally {
      btn.disabled = false;
    }
  }

  async function undoGrade() {
    const s = subs.find((x) => x.id === selectedId);
    Confirm.ask('Chuyển bài này về trạng thái "Chờ chấm"?', async () => {
      const updated = await Api.update('submissions', s.id, { status: 'pending', score: null });
      Object.assign(s, updated);
      renderBadge();
      renderList();
      renderDetail();
      toast('Đã chuyển về chờ chấm.', 'warn');
    }, { title: 'Hoàn tác chấm điểm', okText: 'Đồng ý' });
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('#tabChips [data-tab]').forEach((b) => b.addEventListener('click', () => {
      tab = b.dataset.tab;
      document.querySelectorAll('#tabChips .chip').forEach((c) => c.classList.toggle('active', c === b));
      renderList();
    }));
    document.getElementById('search').addEventListener('input', renderList);
    document.getElementById('fAssignment').addEventListener('change', renderList);
  });
})();

/* ---------- Soạn bài giảng · pages/teacher/lesson-editor.html (data-page="lesson-editor") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'lesson-editor') return;

  let lessons = [], chapters = [], courses = [];
  let editingId = null;
  let editingBlocks = []; // khối nội dung gốc của bài đang sửa (để không làm mất khối công thức/ghi chú)
  let graph = null;

  // Mã chương/bài thống nhất với các màn hình khác: "Chương 1", "1.4" — xem Curriculum trong js/main.js
  const chapterLabel = (ch) => (ch ? `${Curriculum.chapterCode(ch)}: ${ch.title}` : '');
  const chapterHidden = (ch) => !!ch && (Curriculum.isHiddenChapter(ch) || ch.status === 'draft' || ch.status === 'archived');

  function fillCourseFilter() {
    document.getElementById('filterCourse').innerHTML = '<option value="all">Mọi môn học</option>'
      + courses.map((c) => `<option value="${c.id}">${esc(c.title)}</option>`).join('');
  }

  // Chọn chương theo môn: chương đang hiển thị gom theo từng môn; chương đã ẩn khỏi chương trình
  // (lưu trữ) vẫn còn để giảng viên sửa/chuyển các bài cũ, không làm mất liên kết dữ liệu.
  function fillChapterSelect() {
    const vis = Curriculum.visibleChapters(chapters, null);
    const hidden = chapters
      .filter((ch) => !vis.includes(ch))
      .sort((a, b) => ((a.courseId || 0) - (b.courseId || 0)) || ((a.order || 0) - (b.order || 0)) || (a.id - b.id));
    const groups = [];
    courses.forEach((c) => {
      const chs = vis.filter((ch) => ch.courseId === c.id);
      if (!chs.length) return;
      groups.push(`<optgroup label="${esc(c.title)}${c.code ? ` (${esc(c.code)})` : ''}">`
        + chs.map((ch) => `<option value="${ch.id}">${esc(chapterLabel(ch))}</option>`).join('')
        + '</optgroup>');
    });
    if (hidden.length) {
      groups.push('<optgroup label="Chương đã ẩn khỏi chương trình (lưu trữ)">'
        + hidden.map((ch) => {
          const c = courses.find((x) => x.id === ch.courseId);
          const why = Curriculum.isHiddenChapter(ch) ? 'ẩn khỏi chương trình' : (ch.status === 'draft' ? 'chương nháp' : 'lưu trữ');
          return `<option value="${ch.id}">${esc((c ? `${c.code} · ` : '') + chapterLabel(ch))} (${why})</option>`;
        }).join('')
        + '</optgroup>');
    }
    document.getElementById('chapter').innerHTML = groups.join('');
  }

  App.ready(async () => {
    try {
      [lessons, chapters, courses] = await Promise.all([Api.list('lessons'), Api.list('chapters'), Api.list('courses')]);
      fillCourseFilter();
      fillChapterSelect();
      renderTable();
      resetForm();
      initPreview();
    } catch (err) {
      document.getElementById('lessonTable').innerHTML = UI.error(err.message, 'retryEditor');
      document.getElementById('retryEditor')?.addEventListener('click', () => location.reload());
    }
  });

  function initPreview() {
    graph = new Graph(document.getElementById('previewCanvas'), {
      fn: 'sin', x0: 1.2, showTangent: true,
      onStats: (s) => {
        document.getElementById('previewReadout').innerHTML =
          `<span><strong>f(x₀)</strong> = ${s.y0.toFixed(2)}</span><span><strong>f′(x₀)</strong> = ${s.slope.toFixed(2)}</span>`;
      }
    });
    syncPreview();
  }

  function syncPreview() {
    const title = document.getElementById('title').value.trim();
    const summary = document.getElementById('summary').value.trim();
    const chId = Number(document.getElementById('chapter').value);
    const ch = chapters.find((c) => c.id === chId);
    const st = document.getElementById('status').value;
    document.getElementById('previewTitle').textContent = title || 'Tiêu đề bài giảng';
    document.getElementById('previewSummary').textContent = summary || 'Mô tả ngắn sẽ hiện ở đây.';
    const chText = ch ? `${chapterLabel(ch)}${Curriculum.isHiddenChapter(ch) ? ' (đã ẩn khỏi chương trình)' : ''}` : 'Chưa chọn chương';
    document.getElementById('previewMeta').innerHTML =
      `<span class="badge badge-muted">${esc(chText)}</span> ${statusBadge('lesson', st)}`;
    document.getElementById('previewGraphWrap').style.display = document.getElementById('hasGraph').checked ? '' : 'none';
    document.getElementById('graphField').classList.toggle('hidden', !document.getElementById('hasGraph').checked);
    if (graph) graph.set({ fn: document.getElementById('graphFn').value });
  }

  function renderTable() {
    const f = document.getElementById('filterStatus').value;
    const fc = document.getElementById('filterCourse').value;
    const chapterOrder = {};
    const courseOrder = {};
    const chById = {};
    chapters.forEach((c) => { chapterOrder[c.id] = c.order || 0; chById[c.id] = c; });
    courses.forEach((c, i) => { courseOrder[c.id] = i; });
    // Môn của bài lấy theo chương chứa bài (chương là nguồn xác định môn học)
    const courseOf = (l) => {
      const ch = chById[l.chapterId];
      return ch ? ch.courseId : l.courseId;
    };
    // Lọc theo môn học rồi trạng thái; sắp theo môn → thứ tự chương → thứ tự bài, không sắp theo id
    const list = lessons
      .filter((l) => (f === 'all' || l.status === f) && (fc === 'all' || courseOf(l) === Number(fc)))
      .sort((a, b) => ((courseOrder[courseOf(a)] || 0) - (courseOrder[courseOf(b)] || 0)) ||
        ((chapterOrder[a.chapterId] || 0) - (chapterOrder[b.chapterId] || 0)) ||
        ((a.order || 0) - (b.order || 0)));
    const box = document.getElementById('lessonTable');
    if (!list.length) {
      box.innerHTML = UI.empty('Chưa có bài giảng', 'Bấm “Soạn bài mới” để tạo bài đầu tiên.');
      return;
    }
    box.innerHTML = `
      <div class="table-wrap"><table class="table">
        <thead><tr><th>Bài giảng</th><th>Chương</th><th>Đồ thị</th><th>Trạng thái</th><th style="text-align:right">Hành động</th></tr></thead>
        <tbody>
          ${list.map((l) => {
            const ch = chById[l.chapterId];
            const title = ch ? `Bài ${Curriculum.lessonCode(ch, l)} · ${esc(l.title)}` : esc(l.title);
            const chCell = ch
              ? `${esc(chapterLabel(ch))}${chapterHidden(ch)
                ? ` <span class="badge badge-muted">${Curriculum.isHiddenChapter(ch) ? 'Ẩn khỏi chương trình' : (ch.status === 'draft' ? 'Chương nháp' : 'Lưu trữ')}</span>`
                : ''}`
              : '—';
            return `<tr>
              <td><strong>${title}</strong><div class="small muted">${l.duration} phút</div></td>
              <td class="small">${chCell}</td>
              <td>${l.hasGraph ? '<span class="badge badge-brand">Có</span>' : '<span class="badge badge-muted">Không</span>'}</td>
              <td>${statusBadge('lesson', l.status)}</td>
              <td style="text-align:right;white-space:nowrap">
                <button class="btn btn-sm btn-ghost" type="button" data-edit="${l.id}" title="Sửa">${icon('edit')}</button>
                <button class="btn btn-sm btn-ghost" type="button" data-toggle="${l.id}" title="${l.status === 'published' ? 'Chuyển về nháp' : 'Xuất bản'}">
                  ${l.status === 'published' ? icon('lock') : icon('check')}
                </button>
                <button class="btn btn-sm btn-ghost" type="button" data-del="${l.id}" title="Xóa">${icon('trash')}</button>
              </td></tr>`;
          }).join('')}
        </tbody>
      </table></div>`;
    box.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => editLesson(Number(b.dataset.edit))));
    box.querySelectorAll('[data-toggle]').forEach((b) => b.addEventListener('click', () => togglePublish(Number(b.dataset.toggle))));
    box.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => removeLesson(Number(b.dataset.del))));
  }

  function editLesson(id) {
    const l = lessons.find((x) => x.id === id);
    if (!l) return;
    editingId = id;
    editingBlocks = (l.content || []).map((b) => Object.assign({}, b));
    document.getElementById('title').value = l.title;
    document.getElementById('chapter').value = l.chapterId;
    document.getElementById('status').value = l.status;
    document.getElementById('summary').value = l.summary;
    const textBlock = (l.content || []).find((b) => b.type === 'text');
    document.getElementById('body').value = textBlock ? textBlock.text : '';
    document.getElementById('hasGraph').checked = !!l.hasGraph;
    document.getElementById('graphFn').value = l.graphFn || 'sin';
    document.getElementById('formTitle').textContent = `Sửa: ${l.title}`;
    document.getElementById('modeBadge').textContent = 'Đang sửa';
    document.getElementById('modeBadge').className = 'badge badge-warn';
    syncPreview();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetForm() {
    editingId = null;
    editingBlocks = [];
    document.getElementById('title').value = '';
    document.getElementById('summary').value = '';
    document.getElementById('body').value = '';
    document.getElementById('status').value = 'draft';
    document.getElementById('hasGraph').checked = false;
    document.getElementById('graphFn').value = 'sin';
    document.getElementById('chapter').selectedIndex = 0;
    document.getElementById('formTitle').textContent = 'Tạo bài giảng mới';
    document.getElementById('modeBadge').textContent = 'Tạo mới';
    document.getElementById('modeBadge').className = 'badge badge-muted';
    document.getElementById('fTitle').classList.remove('invalid');
    syncPreview();
  }

  async function save() {
    const title = document.getElementById('title').value.trim();
    if (title.length < 5) {
      document.getElementById('fTitle').classList.add('invalid');
      document.getElementById('title').focus();
      return;
    }
    document.getElementById('fTitle').classList.remove('invalid');

    const hasGraph = document.getElementById('hasGraph').checked;
    const bodyText = document.getElementById('body').value.trim();
    const chapterId = Number(document.getElementById('chapter').value);
    const ch = chapters.find((c) => c.id === chapterId);
    const old = editingId ? lessons.find((l) => l.id === editingId) : null;
    const fallbackText = 'Nội dung đang được biên soạn.';

    // Dựng lại nội dung: khi sửa bài cũ thì giữ nguyên các khối công thức/ghi chú,
    // chỉ thay khối văn bản đầu tiên và thêm/bỏ khối đồ thị theo checkbox
    let content = [];
    if (old) {
      let replaced = false;
      editingBlocks.forEach((b) => {
        if (b.type === 'graph') return;
        if (b.type === 'text' && !replaced) {
          replaced = true;
          content.push({ type: 'text', text: bodyText || fallbackText });
        } else {
          content.push(Object.assign({}, b));
        }
      });
      if (!replaced) content.unshift({ type: 'text', text: bodyText || fallbackText });
    } else {
      content.push({ type: 'text', text: bodyText || fallbackText });
    }
    if (hasGraph) content.push({ type: 'graph' });

    const payload = {
      title,
      chapterId,
      // Môn lấy theo chương đã chọn (không cố định môn 1)
      courseId: ch ? ch.courseId : (old ? old.courseId : 1),
      status: document.getElementById('status').value,
      summary: document.getElementById('summary').value.trim() || 'Bài giảng chưa có mô tả.',
      hasGraph,
      graphFn: document.getElementById('graphFn').value,
      duration: old ? old.duration : 20,
      content
    };

    const btn = document.getElementById('saveBtn');
    btn.disabled = true;
    try {
      if (editingId) {
        const updated = await Api.update('lessons', editingId, payload);
        lessons[lessons.findIndex((l) => l.id === editingId)] = updated;
        toast('Đã cập nhật bài giảng.');
      } else {
        // Bài mới xếp cuối chương đang chọn
        const maxOrder = lessons
          .filter((l) => l.chapterId === chapterId)
          .reduce((max, l) => Math.max(max, l.order || 0), 0);
        const created = await Api.add('lessons', { ...payload, order: maxOrder + 1 });
        lessons.push(created);
        toast('Đã tạo bài giảng mới.');
      }
      renderTable();
      resetForm();
    } catch (err) {
      toast(err.message, 'danger');
    } finally {
      btn.disabled = false;
    }
  }

  async function togglePublish(id) {
    const l = lessons.find((x) => x.id === id);
    const next = l.status === 'published' ? 'draft' : 'published';
    await Api.update('lessons', id, { status: next });
    l.status = next;
    renderTable();
    toast(next === 'published' ? 'Đã xuất bản bài giảng.' : 'Đã chuyển bài giảng về nháp.', next === 'published' ? 'ok' : 'warn');
  }

  function removeLesson(id) {
    const l = lessons.find((x) => x.id === id);
    Confirm.ask(`Xóa bài giảng "${l.title}"? Thao tác này không thể hoàn tác.`, async () => {
      await Api.remove('lessons', id);
      lessons = lessons.filter((x) => x.id !== id);
      if (editingId === id) resetForm();
      renderTable();
      toast('Đã xóa bài giảng.', 'warn');
    }, { title: 'Xóa bài giảng', okText: 'Xóa', danger: true });
  }

  document.addEventListener('DOMContentLoaded', () => {
    ['title', 'summary', 'chapter', 'status', 'hasGraph', 'graphFn'].forEach((id) =>
      document.getElementById(id).addEventListener('input', syncPreview));
    document.getElementById('saveBtn').addEventListener('click', save);
    document.getElementById('cancelBtn').addEventListener('click', resetForm);
    document.getElementById('newBtn').addEventListener('click', resetForm);
    document.getElementById('filterStatus').addEventListener('change', renderTable);
    // Lọc theo môn học: danh sách bài + gợi ý chương đầu tiên của môn khi soạn bài mới
    document.getElementById('filterCourse').addEventListener('change', (e) => {
      const val = e.target.value;
      if (val !== 'all') {
        const firstCh = Curriculum.visibleChapters(chapters, Number(val))[0];
        if (firstCh) {
          document.getElementById('chapter').value = String(firstCh.id);
          syncPreview();
        }
      }
      renderTable();
    });
  });
})();

/* ---------- Ngân hàng câu hỏi · pages/teacher/question-bank.html (data-page="question-bank") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'question-bank') return;

  const LETTERS = ['A', 'B', 'C', 'D'];
  const EYEBROW = 'Giảng viên · Nội dung';
  let questions = [];
  let courses = [];
  let chapters = [];
  let lessons = [];
  let view = null;           // bài học đang chọn (StudyNav) hoặc { stage: 'unlinked' }
  let lessonQuestions = [];  // câu hỏi thuộc bài đang chọn (hoặc nhóm "Chưa gắn bài học")
  let canCreate = false;
  let editingId = null;

  App.ready(async () => {
    const loading = document.getElementById('pageLoading');
    try {
      const [qs, cs, chs, ls] = await Promise.all([
        Api.list('questions'), Api.list('courses'), Api.list('chapters'), Api.list('lessons')
      ]);
      questions = qs; courses = cs; chapters = chs; lessons = ls;
      document.querySelector('.search-wrap')?.insertAdjacentHTML('afterbegin', icon('search'));
      route();
    } catch (err) {
      loading.classList.remove('hidden');
      loading.innerHTML = UI.error(err.message, 'retryQ');
      document.getElementById('retryQ')?.addEventListener('click', () => location.reload());
    }
  });

  // Câu hỏi chưa gắn (hoặc gắn tới bài học không còn tồn tại) — không xóa, chỉ gom vào nhóm riêng để quản lý
  function unlinkedQuestions() {
    const ids = new Set(lessons.map((l) => l.id));
    return questions.filter((q) => !ids.has(q.lessonId));
  }

  // Điều hướng theo URL: ?course=&chapter=&lesson= (StudyNav, manage) hoặc ?unlinked=1; ?edit=<id> mở nhanh modal sửa
  function route() {
    const params = new URLSearchParams(location.search);
    const sel = StudyNav.parse();
    const editId = Number(params.get('edit'));
    const pendingEdit = editId && questions.some((q) => q.id === editId) ? editId : null;

    if (params.get('unlinked') === '1') {
      renderUnlinkedStage();
    } else {
      if (pendingEdit && !sel.lessonId) {
        // ?edit=<id>: mở đúng bài học chứa câu hỏi
        const q = questions.find((x) => x.id === pendingEdit);
        const l = lessons.find((x) => x.id === q.lessonId) || null;
        const ch = l ? chapters.find((x) => x.id === l.chapterId) || null : null;
        const c = ch ? courses.find((x) => x.id === ch.courseId) || null : null;
        if (l && ch && c) {
          sel.courseId = c.id;
          sel.chapterId = ch.id;
          sel.lessonId = l.id;
        } else if (!sel.courseId && !sel.chapterId) {
          renderUnlinkedStage();
          openEdit(pendingEdit);
          return;
        }
      }
      view = StudyNav.resolve({ courses, chapters, lessons, sel, manage: true });
      if (view.stage === 'lesson') renderLessonStage(view);
      else renderPickerStage(view);
    }
    if (pendingEdit) openEdit(pendingEdit);
  }

  function questionCountNote(l) {
    const n = questions.filter((q) => q.lessonId === l.id).length;
    return n ? `${fmtNum(n)} câu hỏi` : 'Chưa có câu hỏi';
  }

  // Bước 1–3: chọn Môn học → Chương → Bài học (Giảng viên thấy cả chương ẩn, chương/bài nháp)
  function renderPickerStage(v) {
    view = null;
    canCreate = false;
    let html = StudyNav.renderPicker({
      page: 'question-bank',
      data: { courses, chapters, lessons },
      view: v,
      eyebrow: EYEBROW,
      desc: 'Chọn môn học để xem chương, bài học và danh sách câu hỏi của từng bài.',
      actionLabel: 'Xem chương học',
      note: questionCountNote,
      manage: true
    });
    if (v.stage === 'courses') {
      const orphans = unlinkedQuestions();
      if (orphans.length) {
        html += `<a class="card card-hover study-row mt-3" href="${pageUrl('question-bank', '?unlinked=1')}">
            <span class="badge badge-muted study-code">Chưa gắn</span>
            <div class="study-main">
              <h3 style="margin:0">Câu hỏi chưa gắn bài học</h3>
              <p class="small muted" style="margin:.2rem 0 0">Câu hỏi chưa thuộc môn học, chương hay bài học nào trong dữ liệu.</p>
            </div>
            <span class="badge badge-muted">${fmtNum(orphans.length)} câu hỏi</span>
            <span class="study-go" aria-hidden="true">${icon('arrow')}</span>
          </a>`;
      }
    }
    const box = document.getElementById('pickerStage');
    box.innerHTML = html;
    box.classList.remove('hidden');
    document.getElementById('pageLoading').classList.add('hidden');
    document.getElementById('bankView').classList.add('hidden');
  }

  function showBankView() {
    document.getElementById('pickerStage').classList.add('hidden');
    document.getElementById('pageLoading').classList.add('hidden');
    document.getElementById('bankView').classList.remove('hidden');
  }

  // Bước 4: danh sách câu hỏi của bài học đang chọn (URL có ?course=&chapter=&lesson=)
  function renderLessonStage(v) {
    const { course, chapter, lesson } = v;
    view = v;
    canCreate = true;
    lessonQuestions = questions.filter((q) => q.lessonId === lesson.id);

    document.getElementById('bankCrumb').innerHTML = StudyNav.crumb(StudyNav.trail('question-bank', v));
    const back = document.getElementById('bankBack');
    back.href = StudyNav.url('question-bank', { courseId: course.id, chapterId: chapter.id });
    back.textContent = '← Danh sách bài học';
    document.getElementById('bankDesc').textContent =
      `Bài ${Curriculum.lessonCode(chapter, lesson)}: ${lesson.title} · ${Curriculum.chapterCode(chapter)}: ${chapter.title} (${course.title}).`;
    const st = document.getElementById('lessonState');
    if (lesson.status !== 'published') {
      st.textContent = lesson.status === 'archived' ? 'Lưu trữ' : 'Bản nháp';
      st.classList.remove('hidden');
    } else {
      st.classList.add('hidden');
    }
    document.getElementById('createBtn').classList.remove('hidden');
    showBankView();
    renderTopicFilter();
    renderStats();
    renderList();
  }

  // Nhóm câu hỏi chưa gắn bài học (?unlinked=1): chỉ xem/sửa/xóa, không thêm mới
  function renderUnlinkedStage() {
    view = { stage: 'unlinked' };
    canCreate = false;
    lessonQuestions = unlinkedQuestions();

    document.getElementById('bankCrumb').innerHTML =
      StudyNav.crumb(StudyNav.trail('question-bank').concat([{ label: 'Chưa gắn bài học' }]));
    const back = document.getElementById('bankBack');
    back.href = StudyNav.url('question-bank');
    back.textContent = '← Danh sách môn học';
    document.getElementById('bankDesc').textContent =
      'Những câu hỏi chưa thuộc môn học, chương hay bài học nào trong dữ liệu hiện tại.';
    document.getElementById('lessonState').classList.add('hidden');
    document.getElementById('createBtn').classList.add('hidden');
    showBankView();
    renderTopicFilter();
    renderStats();
    renderList();
  }

  // Cập nhật lại danh sách sau khi thêm/sửa/xóa
  function refresh() {
    if (view && view.stage === 'lesson') lessonQuestions = questions.filter((q) => q.lessonId === view.lesson.id);
    else lessonQuestions = unlinkedQuestions();
    renderTopicFilter();
    renderStats();
    renderList();
  }

  function renderTopicFilter() {
    const sel = document.getElementById('fTopic');
    const cur = sel.value;
    const topics = [...new Set(lessonQuestions.map((q) => q.topic).filter(Boolean))];
    sel.innerHTML = '<option value="all">Mọi chủ đề</option>'
      + topics.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join('');
    sel.value = topics.includes(cur) ? cur : 'all';
  }

  function renderStats() {
    const count = (d) => lessonQuestions.filter((q) => q.difficulty === d).length;
    document.getElementById('statCards').innerHTML = `
      <div class="card kpi"><div class="kpi-ic">${icon('file')}</div><div>
        <div class="kpi-label">Tổng câu hỏi</div><div class="kpi-value">${fmtNum(lessonQuestions.length)}</div></div></div>
      <div class="card kpi"><div class="kpi-ic ok">${icon('check')}</div><div>
        <div class="kpi-label">Dễ / Trung bình</div><div class="kpi-value">${fmtNum(count('de'))} / ${fmtNum(count('trung_binh'))}</div></div></div>
      <div class="card kpi"><div class="kpi-ic" style="background:rgba(185,28,28,.12);color:var(--danger)">${icon('alert')}</div><div>
        <div class="kpi-label">Câu khó</div><div class="kpi-value">${fmtNum(count('kho'))}</div></div></div>`;
  }

  function renderList() {
    const key = document.getElementById('search').value.trim().toLowerCase();
    const topic = document.getElementById('fTopic').value;
    const dif = document.getElementById('fDifficulty').value;
    const type = document.getElementById('fType').value;
    const list = lessonQuestions.filter((q) =>
      (topic === 'all' || q.topic === topic) &&
      (dif === 'all' || q.difficulty === dif) &&
      (type === 'all' || q.type === type) &&
      (!key || q.content.toLowerCase().includes(key)));

    const box = document.getElementById('qList');
    if (!list.length) {
      const hasAny = lessonQuestions.length > 0;
      const title = hasAny
        ? 'Không có câu hỏi phù hợp'
        : (view && view.stage === 'unlinked' ? 'Không có câu hỏi chưa gắn' : 'Bài học chưa có câu hỏi');
      const desc = hasAny
        ? 'Thử bỏ bộ lọc hoặc từ khóa khác.'
        : (canCreate ? 'Soạn câu hỏi mới cho bài học này.' : 'Câu hỏi chưa gắn bài học sẽ hiện ở đây.');
      box.innerHTML = UI.empty(title, desc,
        canCreate ? '<button class="btn btn-sm mt-2" type="button" id="emptyCreate">+ Thêm câu hỏi</button>' : '');
      document.getElementById('emptyCreate')?.addEventListener('click', openCreate);
      return;
    }

    box.innerHTML = `<div class="grid grid-2">${list.map((q) => `
      <div class="card" style="padding:1rem 1.1rem;box-shadow:none;border:1px solid var(--line)">
        <div class="row" style="justify-content:space-between">
          <span class="chip chip-soft">${esc(q.topic)}</span>
          ${statusBadge('difficulty', q.difficulty)}
        </div>
        <p style="font-weight:600;margin:.6rem 0 .5rem">${esc(q.content)}</p>
        ${q.type === 'trac_nghiem'
          ? `<ul class="small" style="margin:0 0 .5rem;padding-left:1.1rem;color:var(--muted)">
              ${q.options.map((o, i) => `<li style="${i === q.answer ? 'color:var(--ok);font-weight:700' : ''}">${LETTERS[i]}. ${esc(o)}${i === q.answer ? ' ✓' : ''}</li>`).join('')}
            </ul>`
          : `<p class="small muted" style="margin:0 0 .5rem">Tự luận · Đáp án: <strong>${esc(q.answer)}</strong></p>`}
        <p class="small muted" style="margin:0 0 .8rem">${esc(q.explanation || '')}</p>
        <div class="row" style="justify-content:flex-end">
          <button class="btn btn-sm btn-ghost" type="button" data-edit="${q.id}">${icon('edit')} Sửa</button>
          <button class="btn btn-sm btn-ghost" type="button" data-del="${q.id}">${icon('trash')} Xóa</button>
        </div>
      </div>`).join('')}</div>`;

    box.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => openEdit(Number(b.dataset.edit))));
    box.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => removeQuestion(Number(b.dataset.del))));
  }

  function syncTypeFields() {
    const tn = document.getElementById('qType').value === 'trac_nghiem';
    document.getElementById('tnFields').style.display = tn ? '' : 'none';
    document.getElementById('tlFields').style.display = tn ? 'none' : '';
  }

  function ensureTopicOption(topic) {
    const sel = document.getElementById('qTopic');
    if (topic && ![...sel.options].some((o) => o.value === topic)) {
      sel.insertAdjacentHTML('beforeend', `<option value="${esc(topic)}">${esc(topic)}</option>`);
    }
  }

  function openCreate() {
    if (!(view && view.stage === 'lesson')) {
      toast('Chọn bài học trước khi thêm câu hỏi.', 'warn');
      return;
    }
    editingId = null;
    document.getElementById('modalTitle').textContent = 'Thêm câu hỏi';
    ['qContent', 'qExplain', 'opt0', 'opt1', 'opt2', 'opt3', 'qFreeAnswer'].forEach((id) => {
      document.getElementById(id).value = '';
    });
    document.getElementById('qTopic').selectedIndex = 0;
    document.getElementById('qType').value = 'trac_nghiem';
    document.getElementById('qDifficulty').value = 'trung_binh';
    document.getElementById('qAnswer').value = '0';
    ['fContent', 'fOptions', 'fFreeAnswer'].forEach((id) => document.getElementById(id).classList.remove('invalid'));
    document.getElementById('optError').style.display = 'none';
    syncTypeFields();
    Modal.open('formModal');
  }

  function openEdit(id) {
    const q = questions.find((x) => x.id === id);
    if (!q) return;
    editingId = id;
    document.getElementById('modalTitle').textContent = 'Sửa câu hỏi';
    document.getElementById('qContent').value = q.content;
    ensureTopicOption(q.topic);
    document.getElementById('qTopic').value = q.topic || document.getElementById('qTopic').options[0].value;
    document.getElementById('qType').value = q.type;
    document.getElementById('qDifficulty').value = q.difficulty;
    document.getElementById('qExplain').value = q.explanation || '';
    if (q.type === 'trac_nghiem') {
      q.options.forEach((o, i) => { document.getElementById('opt' + i).value = o; });
      document.getElementById('qAnswer').value = String(q.answer);
    } else {
      document.getElementById('qFreeAnswer').value = q.answer;
    }
    ['fContent', 'fOptions', 'fFreeAnswer'].forEach((e) => document.getElementById(e)?.classList.remove('invalid'));
    document.getElementById('optError').style.display = 'none';
    syncTypeFields();
    Modal.open('formModal');
  }

  async function saveQuestion() {
    const content = document.getElementById('qContent').value.trim();
    const type = document.getElementById('qType').value;
    const explanation = document.getElementById('qExplain').value.trim();
    const badContent = content.length < 10;
    document.getElementById('fContent').classList.toggle('invalid', badContent);
    if (badContent) return;

    const payload = {
      topic: document.getElementById('qTopic').value,
      type,
      difficulty: document.getElementById('qDifficulty').value,
      content,
      explanation
    };

    if (type === 'trac_nghiem') {
      const opts = [0, 1, 2, 3].map((i) => document.getElementById('opt' + i).value.trim());
      const badOpts = opts.some((o) => !o);
      document.getElementById('fOptions').classList.toggle('invalid', badOpts);
      document.getElementById('optError').style.display = badOpts ? '' : 'none';
      if (badOpts) return;
      payload.options = opts;
      payload.answer = Number(document.getElementById('qAnswer').value);
    } else {
      const ans = document.getElementById('qFreeAnswer').value.trim();
      document.getElementById('fFreeAnswer').classList.toggle('invalid', !ans);
      if (!ans) return;
      payload.options = [];
      payload.answer = ans;
    }

    const btn = document.getElementById('modalSave');
    btn.disabled = true;
    try {
      if (editingId) {
        // Sửa nội dung: liên kết môn/chương/bài giữ nguyên (Api.update chỉ ghép các trường trong payload)
        const updated = await Api.update('questions', editingId, payload);
        questions[questions.findIndex((q) => q.id === editingId)] = updated;
        toast('Đã cập nhật câu hỏi.');
      } else {
        // Thêm mới: gắn câu hỏi vào đúng môn → chương → bài học đang mở
        if (view && view.stage === 'lesson') {
          payload.courseId = view.course.id;
          payload.chapterId = view.chapter.id;
          payload.lessonId = view.lesson.id;
          payload.status = 'published';
        }
        const created = await Api.add('questions', payload);
        questions.unshift(created);
        toast('Đã thêm câu hỏi mới.');
      }
      Modal.close('formModal');
      refresh();
    } catch (err) {
      toast(err.message, 'danger');
    } finally {
      btn.disabled = false;
    }
  }

  function removeQuestion(id) {
    const q = questions.find((x) => x.id === id);
    if (!q) return;
    Confirm.ask(`Xóa câu hỏi "${q.content.slice(0, 50)}…"?`, async () => {
      await Api.remove('questions', id);
      questions = questions.filter((x) => x.id !== id);
      refresh();
      toast('Đã xóa câu hỏi.', 'warn');
    }, { title: 'Xóa câu hỏi', okText: 'Xóa', danger: true });
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('createBtn').addEventListener('click', openCreate);
    document.getElementById('modalSave').addEventListener('click', saveQuestion);
    document.getElementById('qType').addEventListener('change', syncTypeFields);
    ['search', 'fTopic', 'fDifficulty', 'fType'].forEach((id) => {
      document.getElementById(id).addEventListener('input', renderList);
      document.getElementById(id).addEventListener('change', renderList);
    });
  });
})();
