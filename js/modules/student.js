/* ============================================================
   CalculusLab – Trang chủ & chức năng Sinh viên
   Nạp cuối trang các trang pages/student/*.html (student-home, lesson-view, practice,
   exam-taking, flashcards, my-progress); dùng chung js/modules/data.js, js/api.js,
   js/main.js (và js/modules/graph.js, js/modules/charts.js ở trang tương ứng).
   Mỗi khối (function) bên dưới chỉ chạy trên trang có body[data-page] tương ứng.
   ============================================================ */

/* ---------- Trang chủ sinh viên · pages/student/student-home.html (data-page="student-home") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'student-home') return;

  const DONE_KEY = 'cl.done.';
  const isDone = (lessonId) => localStorage.getItem(DONE_KEY + lessonId) === '1';
  const fmtScore = (n) => (typeof n === 'number' ? n.toFixed(1).replace('.', ',') : null);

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
    const box = document.getElementById('studentHome');
    if (!box) return;
    box.innerHTML = UI.error(err && err.message ? err.message : 'Không tải được dữ liệu.', 'retryStudent');
    document.getElementById('retryStudent')?.addEventListener('click', () => location.reload());
  }

  function renderKpis({ courses, open, doneCount, mine }) {
    const activeCourses = courses.filter((c) => c.status === 'active').length;
    const pct = open.length ? Math.round((doneCount / open.length) * 100) : 0;
    const pending = mine.filter((s) => s.status === 'pending').length;
    const graded = mine.filter((s) => typeof s.score === 'number');
    const avg = graded.length ? graded.reduce((sum, s) => sum + s.score, 0) / graded.length : null;

    return [
      kpiCard({
        ic: 'grad',
        label: 'Môn học',
        value: fmtNum(courses.length),
        sub: courses.length ? `${fmtNum(activeCourses)} môn đang mở` : 'Chưa có môn học'
      }),
      kpiCard({
        ic: 'check',
        tone: 'ok',
        label: 'Bài học đã hoàn thành',
        value: `${fmtNum(doneCount)}/${fmtNum(open.length)}`,
        sub: open.length ? `${pct}% bài giảng đang mở đã học` : 'Chưa có bài giảng'
      }),
      kpiCard({
        ic: 'clip',
        tone: 'gold',
        label: 'Bài đã nộp',
        value: fmtNum(mine.length),
        sub: mine.length ? `${fmtNum(pending)} bài đang chờ chấm` : 'Chưa nộp bài nào'
      }),
      kpiCard({
        ic: 'chart',
        tone: 'teal',
        label: 'Điểm trung bình',
        value: avg === null ? '—' : fmtScore(avg),
        sub: graded.length ? `${fmtNum(graded.length)} bài đã được chấm` : 'Chưa có bài nào được chấm'
      })
    ].join('');
  }

  function renderContinue({ courses, chapters, open, nextLesson }) {
    if (!open.length) {
      return `<div class="card">
        <div class="card-head"><h3>Tiếp tục học</h3></div>
        <div class="card-body">${UI.empty('Chưa có bài giảng', 'Bài giảng sẽ xuất hiện ở đây khi được xuất bản.')}</div>
      </div>`;
    }
    if (!nextLesson) {
      return `<div class="card">
        <div class="card-head"><h3>Tiếp tục học</h3><span class="badge badge-ok">Hoàn thành</span></div>
        <div class="card-body">${UI.empty(
          'Bạn đã học xong các bài giảng đang mở',
          'Hãy củng cố kiến thức bằng các bài luyện tập và flashcard.',
          '<a class="btn btn-sm btn-primary mt-2" href="pages/student/practice.html">Luyện tập ngay</a>'
        )}</div>
      </div>`;
    }

    const course = courses.find((c) => c.id === nextLesson.courseId);
    const chapter = chapters.find((c) => c.id === nextLesson.chapterId);
    const code = Curriculum.lessonCode(chapter, nextLesson);
    return `<div class="card">
      <div class="card-head"><h3>Tiếp tục học</h3><span class="badge badge-brand">Đề xuất</span></div>
      <div class="card-body stu-continue">
        <div class="stu-meta">
          <span class="stu-chip">${icon('grad')} ${esc(course ? course.title : 'Môn học')}</span>
          <span class="stu-chip">${icon('layers')} ${esc(chapter ? `${Curriculum.chapterCode(chapter)}: ${chapter.title}` : 'Chương')}</span>
          <span class="stu-chip">${icon('clock')} ${fmtNum(nextLesson.duration || 0)} phút</span>
        </div>
        <h3>Bài ${code} · ${esc(nextLesson.title)}</h3>
        <p class="stu-continue-desc">${esc(nextLesson.summary || '')}</p>
        <div class="stu-continue-actions">
          <a class="btn btn-primary btn-sm" href="pages/student/lesson-view.html?id=${nextLesson.id}">Học tiếp ${icon('arrow')}</a>
          <a class="btn btn-sm" href="pages/student/my-progress.html">Xem tiến độ</a>
        </div>
      </div>
    </div>`;
  }

  function renderActivity(mine) {
    const recent = mine
      .slice()
      .sort((a, b) => toDate(b.submittedAt) - toDate(a.submittedAt))
      .slice(0, 5);

    const body = recent.length
      ? `<div class="list">${recent.map((s) => {
          const score = fmtScore(s.score);
          return `<div class="list-item stu-act">
            <span class="li-ic">${icon('clip')}</span>
            <div class="stu-act-title">
              <h4>${esc(s.assignmentTitle || 'Bài tập')}</h4>
              <p>Nộp lúc ${esc(s.submittedAt)}</p>
            </div>
            <div class="stu-act-end">
              ${statusBadge('submission', s.status)}
              <span class="stu-act-score ${score === null ? 'muted' : ''}">${score === null ? 'Chưa có điểm' : `${score} điểm`}</span>
            </div>
          </div>`;
        }).join('')}</div>`
      : UI.empty('Chưa có hoạt động', 'Các bài bạn nộp sẽ được ghi nhận ở đây.');

    return `<div class="card">
      <div class="card-head">
        <h3>Hoạt động gần đây</h3>
        <a class="role-card-link" href="pages/student/my-progress.html">Bảng điểm &amp; tiến độ ${icon('arrow')}</a>
      </div>
      ${body}
    </div>`;
  }

  // Chương trình học theo cấu trúc Môn học → Chương → Bài học (ẩn chương đã ẩn khỏi chương trình,
  // sắp theo chapter.order rồi lesson.order, không theo id — xem Curriculum trong js/main.js)
  function renderProgram({ courses, chapters, lessons, open }) {
    const blocks = courses.map((c) => {
      const chs = Curriculum.visibleChapters(chapters, c.id);
      const openIds = new Set(open.filter((l) => l.courseId === c.id).map((l) => l.id));
      const total = chs.reduce((n, ch) => n + Curriculum.chapterLessons(lessons, ch.id).length, 0);
      const chHtml = chs.length
        ? chs.map((ch) => {
            const ls = Curriculum.chapterLessons(lessons, ch.id);
            if (!ls.length) return '';
            return `<div class="mt-2">
              <div class="row-between small">
                <span style="font-weight:650">${esc(Curriculum.chapterCode(ch))}: ${esc(ch.title)}</span>
                <span class="muted">${fmtNum(ls.length)} bài</span>
              </div>
              <ul class="outline-list mt-1">
                ${ls.map((l) => {
                  const code = Curriculum.lessonCode(ch, l);
                  const label = `<span class="idx">${isDone(l.id) ? '✓' : code}</span><span style="flex:1">${esc(l.title)}</span>`;
                  if (openIds.has(l.id)) {
                    return `<li><a href="pages/student/lesson-view.html?id=${l.id}" title="Bài ${code}: ${esc(l.title)}">${label}</a></li>`;
                  }
                  return `<li><span class="locked" title="Bài ${code} sắp mở">${label}<span class="badge badge-muted">Sắp mở</span></span></li>`;
                }).join('')}
              </ul>
            </div>`;
          }).join('')
        : `<p class="small muted mt-2">Chương trình của môn này đang được cập nhật.</p>`;

      return `<div class="card card-pad" style="box-shadow:none;border:1px solid var(--line)">
        <div class="row-between" style="align-items:flex-start;gap:.6rem;flex-wrap:wrap">
          <div>
            <h3 style="margin:0">${esc(c.title)}</h3>
            <p class="small muted" style="margin:.15rem 0 0">${esc(c.code || '')}${c.semester ? ` · ${esc(c.semester)}` : ''}</p>
          </div>
          <span class="badge badge-brand">${fmtNum(chs.length)} chương · ${fmtNum(total)} bài</span>
        </div>
        ${chHtml}
      </div>`;
    }).join('');

    return `<div class="card">
      <div class="card-head">
        <h3>Chương trình học</h3>
        <a class="role-card-link" href="${pageUrl('lesson-view')}">Mở khu vực Bài giảng ${icon('arrow')}</a>
      </div>
      <div class="card-body">
        ${courses.length ? `<div class="grid grid-2">${blocks}</div>` : UI.empty('Chưa có môn học', 'Môn học sẽ xuất hiện ở đây khi được mở.')}
      </div>
    </div>`;
  }

  App.ready(async () => {
    RoleHome.mountHeader();
    const dateIcon = document.getElementById('dateIcon');
    if (dateIcon) dateIcon.innerHTML = icon('clock');
    mountIcons();

    const box = document.getElementById('studentHome');
    if (!box) return;

    try {
      const [lessons, courses, chapters, submissions] = await Promise.all([
        Api.list('lessons'),
        Api.list('courses'),
        Api.list('chapters'),
        Api.list('submissions')
      ]);

      const user = Auth.user() || App.user || {};
      const mine = submissions.filter((s) => s.studentId === user.id);

      // Bài đang mở theo cấu trúc môn học: bỏ chương đã ẩn khỏi chương trình, sắp chapter.order → lesson.order
      const open = Curriculum.openLessons(lessons, chapters);
      const doneCount = open.filter((l) => isDone(l.id)).length;
      const nextLesson = open.find((l) => !isDone(l.id)) || null;

      const kpis = renderKpis({ courses, open, doneCount, mine });
      const continueCard = renderContinue({ courses, chapters, open, nextLesson });
      const activityCard = renderActivity(mine);
      const programCard = renderProgram({ courses, chapters, lessons, open });

      box.innerHTML = `
        <div class="grid grid-4">${kpis}</div>
        <div class="grid grid-2">${continueCard}${activityCard}</div>
        ${programCard}`;
    } catch (err) {
      showError(err);
    }
  });
})();

/* ---------- Xem bài giảng · pages/student/lesson-view.html (data-page="lesson-view") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'lesson-view') return;

  const params = new URLSearchParams(location.search);
  // Link cũ dạng ?id=<bài> vẫn mở thẳng bài đó (kèm breadcrumb nội bộ);
  // vào từ sidebar (không có id) sẽ bắt đầu ở danh sách môn học.
  const legacyId = Number(params.get('id') || 0);
  let lesson = null, chapter = null, course = null, graph = null;
  let chapters = [], lessons = [], courses = [];

  function showPicker(html) {
    const box = document.getElementById('picker');
    box.innerHTML = html;
    box.classList.remove('hidden');
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('content').classList.add('hidden');
  }

  App.ready(async () => {
    try {
      const [ls, chs, cs] = await Promise.all([Api.list('lessons'), Api.list('chapters'), Api.list('courses')]);
      lessons = ls; chapters = chs; courses = cs;
      let view;
      if (legacyId) {
        const found = ls.find((l) => l.id === legacyId);
        if (!found) {
          showPicker(StudyNav.notice({
            eyebrow: 'Sinh viên · Bài giảng', title: 'Bài giảng',
            crumbs: [{ label: 'Môn học', href: StudyNav.url('lesson-view') }],
            emptyTitle: 'Không tìm thấy bài giảng', message: 'Bài giảng có thể đã bị gỡ.',
            back: { label: 'Danh sách môn học', href: StudyNav.url('lesson-view') }
          }));
          return;
        }
        // Kiểm tra bài theo đúng quy tắc hiển thị: chương ẩn/nháp, bài nháp/lưu trữ
        view = StudyNav.resolve({ courses: cs, chapters: chs, lessons: ls, sel: { courseId: found.courseId, chapterId: found.chapterId, lessonId: found.id } });
      } else {
        view = StudyNav.resolve({ courses: cs, chapters: chs, lessons: ls, sel: StudyNav.parse() });
      }
      if (view.stage !== 'lesson') {
        showPicker(StudyNav.renderPicker({ page: 'lesson-view', data: { courses: cs, chapters: chs, lessons: ls }, view, eyebrow: 'Sinh viên · Bài giảng', actionLabel: 'Xem chương học' }));
        return;
      }
      lesson = view.lesson; chapter = view.chapter; course = view.course;
      render();
      document.getElementById('loading').classList.add('hidden');
      document.getElementById('content').classList.remove('hidden');
    } catch (err) {
      document.getElementById('loading').innerHTML = UI.error(err.message, 'retryLesson');
      document.getElementById('retryLesson')?.addEventListener('click', () => location.reload());
    }
  });

  const doneKey = (id) => `cl.done.${id}`;
  const isDone = (id) => localStorage.getItem(doneKey(id)) === '1';

  // Bài đang mở của môn hiện tại: bỏ chương đã ẩn, chương nháp/lưu trữ; bài nháp chưa mở.
  // Thứ tự: chapter.order rồi lesson.order (không sắp theo id) — xem Curriculum trong js/main.js
  function orderedCourseLessons() {
    return Curriculum.openLessons(lessons, chapters, lesson.courseId);
  }

  function render() {
    const code = Curriculum.lessonCode(chapter, lesson);
    // Breadcrumb nội bộ Sinh viên: Môn học / Môn / Chương / Bài (bấm để quay lại cấp trước)
    document.getElementById('crumb').innerHTML = StudyNav.crumb(StudyNav.trail('lesson-view', { course, chapter, lesson }));
    document.getElementById('backList').href = StudyNav.url('lesson-view', { courseId: course.id, chapterId: chapter.id });
    document.getElementById('lessonTitle').textContent = lesson.title;
    document.getElementById('lessonMeta').innerHTML = `
      <span class="badge badge-brand">Bài ${code}</span>
      <span class="badge badge-muted">${icon('clock')} ${lesson.duration} phút</span>
      ${lesson.hasGraph ? '<span class="badge badge-brand">Có đồ thị tương tác</span>' : ''}
      ${isDone(lesson.id) ? '<span class="badge badge-ok">Đã học</span>' : '<span class="badge badge-warn">Chưa học</span>'}`;

    // Nội dung bài giảng
    const body = document.getElementById('lessonBody');
    let graphRendered = false;
    const blocks = lesson.content || [];
    body.innerHTML = (blocks.length ? blocks : [{ type: 'text', text: lesson.summary }]).map((b) => {
      if (b.type === 'formula') return `<p class="formula">${esc(b.text)}</p>`;
      if (b.type === 'callout') return `<div class="callout mb-0" style="margin:1rem 0">${icon('spark')} ${esc(b.text)}</div>`;
      if (b.type === 'graph') {
        if (graphRendered || !lesson.hasGraph) return '';
        graphRendered = true;
        return graphBlockHTML();
      }
      return `<p>${esc(b.text)}</p>`;
    }).join('');

    const fnName = lesson.graphFn || 'sin';
    if (graphRendered) initGraph(fnName);
    else if (lesson.hasGraph) {
      // bài có đồ thị nhưng chưa chèn khối -> chèn cuối bài
      body.insertAdjacentHTML('beforeend', graphBlockHTML());
      initGraph(fnName);
    }

    // Nút đánh dấu
    updateDoneBtn();

    // Điều hướng bài trước/sau theo thứ tự chương → thứ tự bài (đúng cả khi chuyển chương)
    const ordered = orderedCourseLessons();
    const idx = ordered.findIndex((l) => l.id === lesson.id);
    const prev = idx > 0 ? ordered[idx - 1] : null;
    const next = (idx > -1 && idx < ordered.length - 1) ? ordered[idx + 1] : null;
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    prevBtn.textContent = '← Bài trước';
    nextBtn.textContent = 'Bài sau →';
    if (prev) {
      prevBtn.disabled = false;
      prevBtn.onclick = () => location.href = StudyNav.url('lesson-view', { courseId: prev.courseId, chapterId: prev.chapterId, lessonId: prev.id });
    } else {
      // Bài đầu tiên của môn
      prevBtn.disabled = true;
      prevBtn.onclick = null;
    }
    if (next) {
      nextBtn.disabled = false;
      nextBtn.onclick = () => location.href = StudyNav.url('lesson-view', { courseId: next.courseId, chapterId: next.chapterId, lessonId: next.id });
    } else {
      // Bài cuối cùng của môn: chuyển sang luyện tập của chính bài này
      nextBtn.textContent = 'Làm bài tập →';
      nextBtn.onclick = () => location.href = StudyNav.url('practice', { courseId: course.id, chapterId: chapter.id, lessonId: lesson.id });
    }

    renderOutline();
    renderProgress();
    document.getElementById('noteBox').value = localStorage.getItem(`cl.note.${lesson.id}`) || '';
  }

  function graphBlockHTML() {
    return `
      <div class="card" style="margin:1.2rem 0;overflow:hidden">
        <div class="card-head">
          <h3 style="display:flex;align-items:center;gap:.4rem">${icon('chart')} Đồ thị tương tác</h3>
          <span class="badge badge-brand" id="gFnLabel">f(x) = sin x</span>
        </div>
        <div class="card-body">
          <div class="graph-wrap" style="aspect-ratio:16/9">
            <canvas id="lessonCanvas"></canvas>
            <div class="graph-tooltip">x = 0, f(x) = 0</div>
          </div>
          <div class="graph-legend mt-2">
            <span class="legend-item"><span class="legend-swatch"></span> y = f(x)</span>
            <span class="legend-item"><span class="legend-swatch gold"></span> tiếp tuyến</span>
            <span class="legend-item"><span class="legend-swatch" style="background:rgba(14,116,144,.5)"></span> tổng Riemann</span>
          </div>
          <div class="grid grid-2 mt-2" style="gap:.8rem">
            <div class="control-row">
              <div class="ctl-head"><span>Tiếp điểm x₀</span><output id="lx0">1.0</output></div>
              <input type="range" id="lx0Range" min="-6" max="6" step="0.1" value="1">
            </div>
            <div class="control-row">
              <div class="ctl-head"><span>Số hình chữ nhật n</span><output id="lnOut">8</output></div>
              <input type="range" id="lnRange" min="1" max="50" value="8">
            </div>
          </div>
          <div class="row" style="gap:1rem">
            <label class="check"><input type="checkbox" id="lcTangent" checked> Tiếp tuyến</label>
            <label class="check"><input type="checkbox" id="lcRiemann"> Tổng Riemann</label>
            <label class="check"><input type="checkbox" id="lcArea"> Miền tích phân</label>
          </div>
          <div class="formula-readout mt-2" id="lReadout"></div>
        </div>
      </div>`;
  }

  function initGraph(fnName) {
    const canvas = document.getElementById('lessonCanvas');
    if (!canvas) return;
    if (graph) graph.destroy();
    graph = new Graph(canvas, {
      fn: fnName, x0: 1, a: -1.5, b: 1.5, n: 8, showTangent: true,
      onStats: (s) => {
        document.getElementById('lReadout').innerHTML = [
          `<span><strong>f(${s.x0.toFixed(2)})</strong> = ${s.y0.toFixed(2)}</span>`,
          `<span><strong>f′(${s.x0.toFixed(2)})</strong> = ${s.slope === null ? '—' : s.slope.toFixed(2)}</span>`,
          `<span><strong>Tiếp tuyến:</strong> y = ${s.slope === null ? '—' : s.slope.toFixed(2)}(x − ${s.x0.toFixed(2)}) + ${s.y0.toFixed(2)}</span>`,
          s.riemann !== null ? `<span><strong>Σ Riemann</strong> = ${s.riemann.toFixed(3)}</span>` : '',
          s.exact ? `<span><strong>∫ chính xác</strong> ≈ ${(Math.abs(s.exact) < 1e-9 ? 0 : s.exact).toFixed(3)}</span>` : ''
        ].join('');
        document.getElementById('gFnLabel').textContent = s.fnLabel;
      }
    });
    const sync = () => {
      document.getElementById('lx0').textContent = Number(document.getElementById('lx0Range').value).toFixed(1);
      document.getElementById('lnOut').textContent = document.getElementById('lnRange').value;
      graph.set({
        x0: Number(document.getElementById('lx0Range').value),
        n: Number(document.getElementById('lnRange').value),
        showTangent: document.getElementById('lcTangent').checked,
        showRiemann: document.getElementById('lcRiemann').checked,
        showArea: document.getElementById('lcArea').checked
      });
    };
    ['lx0Range', 'lnRange', 'lcTangent', 'lcRiemann', 'lcArea'].forEach((id) =>
      document.getElementById(id).addEventListener('input', sync));
    sync();
  }

  function updateDoneBtn() {
    const btn = document.getElementById('doneBtn');
    const done = isDone(lesson.id);
    btn.innerHTML = done ? `${icon('check')} Đã đánh dấu học` : `${icon('check')} Đánh dấu đã học`;
    btn.classList.toggle('btn-outline', done);
    btn.onclick = () => {
      localStorage.setItem(doneKey(lesson.id), done ? '0' : '1');
      toast(done ? 'Đã bỏ đánh dấu bài học.' : 'Đã ghi nhận hoàn thành bài học.');
      render();
    };
  }

  function renderOutline() {
    const box = document.getElementById('outline');
    // Chương sắp theo chapter.order; bỏ chương đã ẩn khỏi chương trình và chương nháp/lưu trữ
    const chs = Curriculum.visibleChapters(chapters, lesson.courseId);
    box.innerHTML = chs.map((ch) => {
      const ls = Curriculum.chapterLessons(lessons, ch.id);
      if (!ls.length) return '';
      return `
        <div class="sb-title" style="padding:0 0 .3rem">${esc(Curriculum.chapterCode(ch))}: ${esc(ch.title)}</div>
        <ul class="outline-list" style="margin-bottom:.9rem">
          ${ls.map((l) => {
            const code = Curriculum.lessonCode(ch, l);
            if (Curriculum.isOpenLesson(l)) {
              return `<li>
                <a href="${StudyNav.url('lesson-view', { courseId: lesson.courseId, chapterId: ch.id, lessonId: l.id })}" class="${l.id === lesson.id ? 'current' : ''}" title="Bài ${code}: ${esc(l.title)}">
                  <span class="idx">${isDone(l.id) ? '✓' : code}</span>
                  <span style="flex:1">${esc(l.title)}</span>
                </a></li>`;
            }
            // Bài nháp: vẫn hiện trong khung chương trình với nhãn "Sắp mở", chưa mở cho sinh viên
            return `<li>
              <span class="locked" title="Bài ${code} sắp mở">
                <span class="idx">${code}</span>
                <span style="flex:1">${esc(l.title)}</span>
                <span class="badge badge-muted">Sắp mở</span>
              </span></li>`;
          }).join('')}
        </ul>`;
    }).join('');
  }

  function renderProgress() {
    const courseLessons = orderedCourseLessons();
    const done = courseLessons.filter((l) => isDone(l.id)).length;
    const pct = courseLessons.length ? Math.round((done / courseLessons.length) * 100) : 0;
    document.getElementById('progPct').textContent = `${pct}%`;
    document.getElementById('progBar').style.width = `${pct}%`;
    document.getElementById('progText').textContent = `Đã học ${done}/${courseLessons.length} bài trong ${course.title}.`;
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('saveNote').addEventListener('click', () => {
      if (!lesson) return;
      localStorage.setItem(`cl.note.${lesson.id}`, document.getElementById('noteBox').value);
      toast('Đã lưu ghi chú trên thiết bị này.');
    });
  });
})();

/* ---------- Luyện tập · pages/student/practice.html (data-page="practice") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'practice') return;

  // Câu hỏi luyện tập của bài đang chọn (lọc theo lessonId — không đổi câu hỏi hay liên kết nào)
  let questions = [];
  let idx = 0;
  let selected = null;
  let checked = false;
  let revealed = 0;      // số bước đã mở
  let showSolution = false;

  App.ready(async () => {
    try {
      const [cs, chs, ls, all] = await Promise.all([
        Api.list('courses'), Api.list('chapters'), Api.list('lessons'), Api.list('questions')
      ]);
      const view = StudyNav.resolve({ courses: cs, chapters: chs, lessons: ls, sel: StudyNav.parse() });
      document.getElementById('pageLoading').classList.add('hidden');

      if (view.stage !== 'lesson') {
        const stage = document.getElementById('pickerStage');
        stage.innerHTML = StudyNav.renderPicker({
          page: 'practice',
          data: { courses: cs, chapters: chs, lessons: ls },
          view,
          eyebrow: 'Sinh viên · Luyện tập',
          actionLabel: 'Xem chương học',
          note: (l) => {
            const n = all.filter((q) => q.lessonId === l.id).length;
            return n ? `${n} câu luyện tập` : 'Chưa có bài luyện tập';
          }
        });
        stage.classList.remove('hidden');
        return;
      }

      const { course, chapter, lesson } = view;
      questions = all.filter((q) => q.lessonId === lesson.id);
      const backHref = StudyNav.url('practice', { courseId: course.id, chapterId: chapter.id });
      document.getElementById('quizCrumb').innerHTML = StudyNav.crumb(StudyNav.trail('practice', view));
      document.getElementById('quizBack').href = backHref;
      document.getElementById('quizDesc').textContent =
        `Bài ${Curriculum.lessonCode(chapter, lesson)}: ${lesson.title} · Làm bài, kiểm tra đáp án, rồi đi qua từng bước lập luận bằng nút Tiếp / Lùi.`;
      document.getElementById('quizView').classList.remove('hidden');

      if (!questions.length) {
        document.getElementById('quizPicker').classList.add('hidden');
        document.getElementById('quizArea').innerHTML =
          `<div class="card">${UI.empty('Bài học chưa có bài luyện tập', 'Nội dung luyện tập cho bài này đang được cập nhật.', `<a class="btn btn-sm mt-2" href="${backHref}">← Danh sách bài học</a>`)}</div>`;
        return;
      }
      renderPicker();
      renderQuestion();
    } catch (err) {
      ['pickerStage', 'quizView'].forEach((id) => document.getElementById(id).classList.add('hidden'));
      const box = document.getElementById('pageLoading');
      box.classList.remove('hidden');
      box.innerHTML = UI.error(err.message, 'retryPractice');
      document.getElementById('retryPractice')?.addEventListener('click', () => location.reload());
    }
  });

  function renderPicker() {
    document.getElementById('quizPicker').innerHTML = `
      <span class="small muted">Câu luyện tập:</span>
      ${questions.map((q, i) => `<button class="chip ${i === idx ? 'active' : ''}" type="button" data-pick="${i}">
        ${i + 1}. ${esc(q.topic)}</button>`).join('')}`;
    document.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => {
      idx = Number(b.dataset.pick);
      selected = null; checked = false; revealed = 0; showSolution = false;
      renderPicker();
      renderQuestion();
    }));
  }

  function renderQuestion() {
    const q = questions[idx];
    const area = document.getElementById('quizArea');
    document.getElementById('progressPill').innerHTML = `<span class="badge badge-muted">Câu ${idx + 1}/${questions.length}</span>`;

    const answerHTML = q.options.length
      ? `<div class="option-list" id="options">
           ${q.options.map((op, i) => `
             <button class="option ${selected === i ? 'selected' : ''} ${checked ? (i === q.answer ? 'correct' : (selected === i ? 'wrong' : '')) : ''}"
               type="button" data-opt="${i}" ${checked ? 'disabled' : ''}>
               <span class="opt-key">${'ABCD'[i]}</span><span>${esc(op)}</span>
             </button>`).join('')}
         </div>`
      : `<div class="field" style="margin:0">
           <label for="freeAnswer">Bài làm của bạn</label>
           <textarea class="textarea" id="freeAnswer" placeholder="Trình bày các bước tính..."></textarea>
           <span class="hint">Bài tự luận: bạn tự gõ lời giải, sau đó đối chiếu với lời giải mẫu.</span>
         </div>`;

    area.innerHTML = `
      <div class="card">
        <div class="card-head">
          <h3>${esc(q.topic)}</h3>
          <div class="qmeta">
            ${statusBadge('difficulty', q.difficulty)}
            <span class="badge badge-muted">${q.type === 'tu_luan' ? 'Tự luận' : 'Trắc nghiệm'}</span>
          </div>
        </div>
        <div class="card-body">
          <p style="font-size:1rem;color:var(--ink)"><strong>Đề bài.</strong> ${esc(q.content)}</p>
          ${answerHTML}
          <div id="feedback" class="mt-2"></div>
          <div class="row mt-2">
            ${q.options.length ? `<button class="btn btn-primary" type="button" id="checkBtn" ${!checked && selected === null ? 'disabled' : ''}>
              ${checked ? 'Đã kiểm tra' : 'Kiểm tra đáp án'}</button>` : ''}
            <button class="btn ${q.options.length ? '' : 'btn-primary'}" type="button" id="solutionBtn">
              ${showSolution ? 'Ẩn lời giải' : 'Xem lời giải từng bước'}
            </button>
            <button class="btn btn-ghost" type="button" id="resetBtn">Làm lại</button>
          </div>
        </div>
      </div>

      <div id="solutionCard"></div>`;

    // Sự kiện chọn đáp án
    area.querySelectorAll('[data-opt]').forEach((b) => b.addEventListener('click', () => {
      if (checked) return;
      selected = Number(b.dataset.opt);
      area.querySelectorAll('[data-opt]').forEach((x, i) => x.classList.toggle('selected', i === selected));
      document.getElementById('checkBtn').disabled = false;
    }));

    document.getElementById('checkBtn')?.addEventListener('click', () => {
      checked = true;
      const ok = selected === q.answer;
      area.querySelectorAll('[data-opt]').forEach((b, i) => {
        b.disabled = true;
        b.classList.toggle('correct', i === q.answer);
        if (i === selected && i !== q.answer) b.classList.add('wrong');
      });
      const checkBtn = document.getElementById('checkBtn');
      checkBtn.textContent = 'Đã kiểm tra';
      checkBtn.disabled = true;
      document.getElementById('feedback').innerHTML = `
        <div class="alert ${ok ? 'alert-ok' : 'alert-danger'}">
          <span>${icon(ok ? 'check' : 'alert')}</span>
          <div><strong>${ok ? 'Chính xác!' : 'Chưa đúng.'}</strong>
          Đáp án đúng là <strong>${'ABCD'[q.answer]}. ${esc(q.options[q.answer])}</strong>.<br>
          <span class="small">${esc(q.explanation)}</span></div>
        </div>`;
      if (ok) toast('Chính xác! Xem lời giải chi tiết bên dưới.');
    });

    document.getElementById('solutionBtn').addEventListener('click', () => {
      showSolution = !showSolution;
      revealed = showSolution ? 1 : 0;
      document.getElementById('solutionBtn').textContent = showSolution ? 'Ẩn lời giải' : 'Xem lời giải từng bước';
      renderSolution();
    });
    document.getElementById('resetBtn').addEventListener('click', () => {
      selected = null; checked = false; revealed = 0; showSolution = false;
      renderQuestion();
    });

    if (showSolution) renderSolution();
  }

  function renderSolution() {
    const q = questions[idx];
    const sol = SEED.solutions[q.id];
    const box = document.getElementById('solutionCard');
    if (!showSolution) { box.innerHTML = ''; return; }
    if (!sol) {
      box.innerHTML = `<div class="card">${UI.empty('Chưa có lời giải mẫu', 'Bài này chưa được soạn lời giải từng bước.')}</div>`;
      return;
    }

    const total = sol.steps.length;
    box.innerHTML = `
      <div class="card">
        <div class="card-head">
          <div>
            <h3 style="margin:0">Lời giải từng bước</h3>
            <p class="small muted" style="margin:0">${esc(sol.problem)}</p>
          </div>
          <span class="badge badge-brand" id="stepCount">Bước ${revealed}/${total}</span>
        </div>
        <div class="card-body">
          <div class="step-list" id="stepList">
            ${sol.steps.map((s, i) => `
              <div class="step ${i < revealed ? 'revealed' : ''} ${i === revealed - 1 ? 'current' : ''} ${i < revealed - 1 ? 'done' : ''}">
                <div class="step-num">${i < revealed - 1 ? '✓' : i + 1}</div>
                <div>
                  <h4>${esc(s.title)}</h4>
                  <p>${esc(s.text)}</p>
                  <div class="formula">${esc(s.formula)}</div>
                </div>
              </div>`).join('')}
          </div>
          <div class="row-between mt-3">
            <div class="step-dots">
              ${sol.steps.map((_, i) => `<span class="${i < revealed ? 'on' : ''}"></span>`).join('')}
            </div>
            <div class="step-controls">
              <button class="btn btn-sm" type="button" id="stepPrev" ${revealed <= 1 ? 'disabled' : ''}>← Lùi</button>
              <button class="btn btn-sm btn-primary" type="button" id="stepNext" ${revealed >= total ? 'disabled' : ''}>
                ${revealed >= total ? 'Hết các bước' : 'Tiếp →'}
              </button>
            </div>
          </div>
          <p class="hint mt-1">Mẹo: dùng phím ← → để chuyển bước nhanh.</p>
        </div>
      </div>`;

    document.getElementById('stepNext').addEventListener('click', () => {
      if (revealed < total) { revealed++; renderSolution(); }
      if (revealed === total) toast('Đã xem hết các bước. Thử làm lại mà không cần gợi ý!');
    });
    document.getElementById('stepPrev').addEventListener('click', () => {
      if (revealed > 1) { revealed--; renderSolution(); }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!showSolution || !questions.length) return;
    const sol = SEED.solutions[questions[idx].id];
    if (!sol) return; // câu chưa có lời giải mẫu: không xử lý phím mũi tên
    if (e.key === 'ArrowRight') { e.preventDefault(); if (revealed < sol.steps.length) { revealed++; renderSolution(); } }
    if (e.key === 'ArrowLeft') { e.preventDefault(); if (revealed > 1) { revealed--; renderSolution(); } }
  });
})();

/* ---------- Làm bài kiểm tra · pages/student/exam-taking.html (data-page="exam-taking") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'exam-taking') return;

  let exam = null;
  let questions = [];
  let answers = [];
  let current = 0;
  let remain = 0;
  let tick = null;
  let submitted = false;

  let allExams = [], allQuestions = [], allCourses = [], allChapters = [], allLessons = [];

  // Đề đang làm được chọn theo ?id=<đề> (chỉ khi bấm vào một đề trong danh sách đề của bài học)
  const params = new URLSearchParams(location.search);
  const examId = Number(params.get('id') || 0);

  document.getElementById('timerIcon').innerHTML = icon('clock');

  const isOpenExam = (e) => !!e && (!e.status || e.status === 'open');

  // Đề kiểm tra của một bài học: đề có chứa câu hỏi thuộc bài đó
  // (dữ liệu đề chỉ có courseId + questionIds; câu hỏi mới có lessonId — không đổi dữ liệu)
  function lessonExams(lesson) {
    const ids = new Set(allQuestions.filter((q) => q.lessonId === lesson.id).map((q) => q.id));
    return allExams.filter((e) => (e.questionIds || []).some((id) => ids.has(id)));
  }

  function showPick(html) {
    const box = document.getElementById('pickerStage');
    box.innerHTML = html;
    box.classList.remove('hidden');
    document.getElementById('examView').classList.add('hidden');
    document.getElementById('pageLoading').classList.add('hidden');
  }

  App.ready(async () => {
    try {
      const [exams, qs, cs, chs, ls] = await Promise.all([
        Api.list('exams'), Api.list('questions'), Api.list('courses'), Api.list('chapters'), Api.list('lessons')
      ]);
      allExams = exams; allQuestions = qs; allCourses = cs; allChapters = chs; allLessons = ls;
      const view = StudyNav.resolve({ courses: cs, chapters: chs, lessons: ls, sel: StudyNav.parse() });
      document.getElementById('pageLoading').classList.add('hidden');

      if (examId) { startExam(exams, qs, view); return; }

      if (view.stage !== 'lesson') {
        showPick(StudyNav.renderPicker({
          page: 'exam-taking',
          data: { courses: cs, chapters: chs, lessons: ls },
          view,
          eyebrow: 'Sinh viên · Kiểm tra',
          actionLabel: 'Xem chương học',
          note: (l) => {
            const n = lessonExams(l).filter((e) => e.status !== 'draft' && isOpenExam(e)).length;
            return n ? `${n} đề kiểm tra đang mở` : 'Chưa có đề kiểm tra';
          }
        }));
        return;
      }

      // Đã chọn bài học: hiển thị danh sách đề kiểm tra của bài (không tự vào làm bài)
      showPick(renderLessonExams(view, lessonExams(view.lesson)));
    } catch (err) {
      ['pickerStage', 'examView'].forEach((id) => document.getElementById(id).classList.add('hidden'));
      const box = document.getElementById('pageLoading');
      box.classList.remove('hidden');
      box.innerHTML = UI.error(err.message, 'retryExam');
      document.getElementById('retryExam')?.addEventListener('click', () => location.reload());
    }
  });

  function renderLessonExams(view, list) {
    const { course, chapter, lesson } = view;
    const back = { label: 'Danh sách bài học', href: StudyNav.url('exam-taking', { courseId: course.id, chapterId: chapter.id }) };
    const visible = list.filter((e) => e.status !== 'draft');
    const rows = visible.map((e) => {
      const n = (e.questionIds || []).length;
      const meta = `${icon('file')} ${n} câu · ${icon('clock')} ${e.duration} phút${e.openAt ? ` · Mở lúc ${esc(e.openAt)}` : ''}`;
      if (isOpenExam(e)) {
        return `<a class="card card-hover study-row" href="${StudyNav.url('exam-taking', { courseId: course.id, chapterId: chapter.id, lessonId: lesson.id, examId: e.id })}">
            <span class="badge badge-ok study-code">Đang mở</span>
            <div class="study-main">
              <h3 style="margin:0">${esc(e.title)}</h3>
              <p class="small muted study-meta" style="margin:.35rem 0 0">${meta}</p>
            </div>
            <span class="study-go" aria-hidden="true">${icon('arrow')}</span>
          </a>`;
      }
      return `<div class="card study-row study-locked">
          <span class="badge badge-muted study-code">Đã đóng</span>
          <div class="study-main">
            <h3 style="margin:0;color:var(--muted)">${esc(e.title)}</h3>
            <p class="small muted study-meta" style="margin:.35rem 0 0">${meta}</p>
          </div>
          <span class="muted" aria-hidden="true">${icon('lock')}</span>
        </div>`;
    }).join('');
    const body = visible.length
      ? `<div class="stack">${rows}</div>`
      : `<div class="card">${UI.empty('Bài học chưa có đề kiểm tra', 'Đề kiểm tra cho bài này đang được cập nhật.', StudyNav.backBtn(back))}</div>`;
    return `${StudyNav.head({
        eyebrow: 'Sinh viên · Kiểm tra',
        title: `Đề kiểm tra của Bài ${Curriculum.lessonCode(chapter, lesson)}`,
        desc: `${lesson.title} · ${chapter.title} (${course.title})`,
        crumbs: StudyNav.trail('exam-taking', view),
        back
      })}${body}`;
  }

  function startExam(exams, qs, view) {
    exam = exams.find((e) => e.id === examId) || null;

    // Chỉ cho làm đề đang mở (bản ghi cũ chưa có status vẫn được tính là mở)
    if (!exam || !isOpenExam(exam)) {
      const msg = exam ? 'Đề kiểm tra này đã đóng hoặc chưa mở.' : 'Không tìm thấy đề kiểm tra này.';
      const inLesson = view.stage === 'lesson';
      const listHref = inLesson
        ? StudyNav.url('exam-taking', { courseId: view.course.id, chapterId: view.chapter.id, lessonId: view.lesson.id })
        : StudyNav.url('exam-taking');
      showPick(StudyNav.notice({
        eyebrow: 'Sinh viên · Kiểm tra',
        title: 'Bài kiểm tra',
        crumbs: inLesson ? StudyNav.trail('exam-taking', view) : [{ label: 'Môn học', href: StudyNav.url('exam-taking') }],
        emptyTitle: 'Không thể làm bài kiểm tra',
        message: msg,
        back: inLesson
          ? { label: 'Danh sách đề kiểm tra', href: listHref }
          : { label: 'Danh sách môn học', href: StudyNav.url('exam-taking') }
      }));
      return;
    }

    // Breadcrumb nội bộ: Môn học / Môn / Chương / Bài / Làm bài (nếu URL có đủ ngữ cảnh bài học)
    let crumbs;
    if (view.stage === 'lesson') {
      crumbs = [...StudyNav.trail('exam-taking', view, { linkLesson: true }), { label: 'Làm bài' }];
    } else {
      const ec = allCourses.find((c) => c.id === exam.courseId) || null;
      crumbs = [{ label: 'Môn học', href: StudyNav.url('exam-taking') }];
      if (ec) crumbs.push({ label: ec.title, href: StudyNav.url('exam-taking', { courseId: ec.id }) });
      crumbs.push({ label: 'Làm bài' });
    }
    document.getElementById('examCrumb').innerHTML = StudyNav.crumb(crumbs);
    document.getElementById('examView').classList.remove('hidden');
    document.getElementById('pickerStage').classList.add('hidden');

    questions = (exam.questionIds || []).map((id) => qs.find((q) => q.id === id)).filter(Boolean);
    if (!questions.length) {
      const listHref = view.stage === 'lesson'
        ? StudyNav.url('exam-taking', { courseId: view.course.id, chapterId: view.chapter.id, lessonId: view.lesson.id })
        : StudyNav.url('exam-taking');
      document.getElementById('examLoading').innerHTML = UI.empty('Đề kiểm tra chưa có câu hỏi',
        'Giảng viên chưa cập nhật câu hỏi cho đề này.',
        `<a class="btn btn-sm mt-2" href="${listHref}">← Danh sách đề kiểm tra</a>`);
      document.getElementById('examTitle').textContent = exam.title;
      document.getElementById('examSub').textContent = 'Chưa có câu hỏi để làm.';
      return;
    }
    answers = new Array(questions.length).fill(null);
    remain = exam.duration * 60;

    document.getElementById('examLoading').classList.add('hidden');
    document.getElementById('examArea').classList.remove('hidden');
    document.getElementById('examTitle').textContent = exam.title;
    document.getElementById('examSub').textContent =
      `${questions.length} câu · ${exam.duration} phút · Sinh viên: ${Auth.user().name}`;
    document.getElementById('submitTop').disabled = false;

    startTimer();
    render();
  }

  function startTimer() {
    const paint = () => {
      const m = String(Math.floor(remain / 60)).padStart(2, '0');
      const s = String(remain % 60).padStart(2, '0');
      document.getElementById('timerText').textContent = `${m}:${s}`;
      document.getElementById('timer').classList.toggle('low', remain <= 60);
    };
    paint();
    tick = setInterval(() => {
      remain--;
      paint();
      if (remain <= 0) { clearInterval(tick); toast('Hết giờ! Bài được nộp tự động.', 'warn'); doSubmit(); }
    }, 1000);
  }

  function render() {
    const q = questions[current];
    const card = document.getElementById('questionCard');
    card.innerHTML = `
      <div class="card-head">
        <h3 style="margin:0">Câu ${current + 1} / ${questions.length}</h3>
        <div class="qmeta">
          ${statusBadge('difficulty', q.difficulty)}
          <span class="badge badge-muted">${esc(q.topic)}</span>
        </div>
      </div>
      <div class="card-body">
        <p style="font-size:1rem;color:var(--ink);margin-bottom:1rem"><strong>Câu ${current + 1}.</strong> ${esc(q.content)}</p>
        <div class="option-list">
          ${q.options.map((op, i) => `
            <button class="option ${answers[current] === i ? 'selected' : ''}" type="button" data-opt="${i}">
              <span class="opt-key">${'ABCD'[i]}</span><span>${esc(op)}</span>
            </button>`).join('')}
        </div>
      </div>
      <div class="card-foot row-between">
        <button class="btn btn-sm" type="button" id="prevQ" ${current === 0 ? 'disabled' : ''}>← Câu trước</button>
        <button class="btn btn-sm btn-primary" type="button" id="nextQ" ${current === questions.length - 1 ? 'disabled' : ''}>Câu sau →</button>
      </div>`;

    card.querySelectorAll('[data-opt]').forEach((b) => b.addEventListener('click', () => {
      answers[current] = Number(b.dataset.opt);
      render();
    }));
    document.getElementById('prevQ')?.addEventListener('click', () => { if (current > 0) { current--; render(); } });
    document.getElementById('nextQ')?.addEventListener('click', () => { if (current < questions.length - 1) { current++; render(); } });

    // Navigator
    const answered = answers.filter((a) => a !== null).length;
    document.getElementById('qnav').innerHTML = questions.map((_, i) =>
      `<button type="button" data-jump="${i}" class="${answers[i] !== null ? 'answered' : ''} ${i === current ? 'current' : ''}">${i + 1}</button>`
    ).join('');
    document.querySelectorAll('[data-jump]').forEach((b) => b.addEventListener('click', () => {
      current = Number(b.dataset.jump); render();
    }));
    document.getElementById('answeredCount').textContent = `${answered}/${questions.length}`;
    document.getElementById('answeredBar').style.width = `${(answered / questions.length) * 100}%`;
  }

  function openConfirm() {
    const answered = answers.filter((a) => a !== null).length;
    const left = questions.length - answered;
    document.getElementById('confirmBody').innerHTML = `
      <p>Bạn đã trả lời <strong>${answered}/${questions.length}</strong> câu.</p>
      ${left ? `<div class="alert alert-warn">${icon('alert')}<div>Còn <strong>${left}</strong> câu chưa trả lời. Câu bỏ trống sẽ tính là sai.</div></div>` : '<div class="alert alert-ok">' + icon('check') + '<div>Bạn đã trả lời tất cả các câu. Sẵn sàng nộp!</div></div>'}
      <p class="small muted" style="margin-bottom:0">Sau khi nộp, bạn sẽ thấy kết quả và đáp án đúng ngay.</p>`;
    Modal.open('confirmModal');
  }

  async function doSubmit() {
    if (submitted) return;
    submitted = true;
    clearInterval(tick);
    Modal.closeAll();

    const correct = questions.reduce((s, q, i) => s + (answers[i] === q.answer ? 1 : 0), 0);
    const score = Math.round((correct / questions.length) * 100) / 10;

    // Ghi lại bài nộp để trang Chấm bài / Bảng điểm cập nhật
    try {
      await Api.add('submissions', {
        studentId: Auth.user().id,
        studentName: Auth.user().name,
        // Đánh dấu đây là bài kiểm tra để không lẫn với bài tập
        kind: 'exam',
        examId: exam.id,
        assignmentId: null,
        assignmentTitle: exam.title,
        submittedAt: nowText(),
        score: Math.round(score * 10) / 10,
        status: 'graded',
        answer: `Trắc nghiệm ${questions.length} câu, đúng ${correct} câu.`,
        comment: 'Chấm tự động bởi hệ thống.'
      });
    } catch (e) { /* bài thi vẫn hiện kết quả dù lưu lỗi */ }

    document.getElementById('examArea').classList.add('hidden');
    document.getElementById('submitTop').disabled = true;
    document.getElementById('examSub').textContent = 'Đã hoàn thành bài kiểm tra.';
    const box = document.getElementById('resultArea');
    box.classList.remove('hidden');
    box.innerHTML = `
      <div class="card card-pad" style="text-align:center">
        <p class="eyebrow">Kết quả</p>
        <div style="font-size:3rem;font-weight:800;letter-spacing:-.03em;color:${score >= 5 ? 'var(--brand)' : 'var(--danger)'}">${score.toFixed(1)}<span style="font-size:1.2rem;color:var(--muted)">/10</span></div>
        <p class="muted">Đúng ${correct}/${questions.length} câu · Nộp lúc ${new Date().toLocaleTimeString('vi-VN')}</p>
        <div class="progress mt-1" style="max-width:420px;margin:0 auto"><span style="width:${score * 10}%"></span></div>
        <div class="row mt-3" style="justify-content:center">
          <a class="btn btn-primary" href="pages/student/my-progress.html">Xem bảng điểm</a>
          <button class="btn" type="button" data-reload>Làm lại</button>
        </div>
      </div>
      <div class="card mt-2">
        <div class="card-head"><h3>Xem lại từng câu</h3></div>
        <div class="list">
          ${questions.map((q, i) => {
            const ok = answers[i] === q.answer;
            return `<div class="list-item">
              <span class="li-ic" style="color:${ok ? 'var(--ok)' : 'var(--danger)'}">${icon(ok ? 'check' : 'x')}</span>
              <div style="flex:1">
                <h4>Câu ${i + 1}: ${esc(q.content)}</h4>
                <p>Bạn chọn: <strong>${answers[i] === null ? '(bỏ trống)' : 'ABCD'[answers[i]] + '. ' + esc(q.options[answers[i]])}</strong>
                   · Đáp án: <strong>${'ABCD'[q.answer]}. ${esc(q.options[q.answer])}</strong></p>
                <p class="small">${esc(q.explanation)}</p>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>`;
    box.querySelector('[data-reload]')?.addEventListener('click', () => location.reload());
    toast(`Đã nộp bài. Kết quả: ${score.toFixed(1)}/10`);
    box.scrollIntoView({ behavior: 'smooth' });
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('submitTop').addEventListener('click', openConfirm);
    document.getElementById('submitSide').addEventListener('click', openConfirm);
    document.getElementById('confirmSubmit').addEventListener('click', doSubmit);
    document.getElementById('quitBtn').addEventListener('click', () => {
      if (confirm('Thoát bài thi? Tiến độ đã chọn sẽ không được lưu.')) location.href = pageUrl('my-progress');
    });
  });
})();

/* ---------- Flashcard · pages/student/flashcards.html (data-page="flashcards") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'flashcards') return;

  const KNOWN_KEY = 'cl.flash.known';
  // Thẻ của bài đang chọn (lọc theo lessonId — giữ nguyên ID thẻ và khóa tiến độ cl.flash.known)
  let cards = [];
  let deck = [];
  let pos = 0;
  let flipped = false;
  let tag = 'all';
  let known = new Set(JSON.parse(localStorage.getItem(KNOWN_KEY) || '[]'));

  App.ready(async () => {
    document.getElementById('tipIcon').innerHTML = icon('spark');
    try {
      const [cs, chs, ls, all] = await Promise.all([
        Api.list('courses'), Api.list('chapters'), Api.list('lessons'), Api.list('flashcards')
      ]);
      const view = StudyNav.resolve({ courses: cs, chapters: chs, lessons: ls, sel: StudyNav.parse() });
      document.getElementById('pageLoading').classList.add('hidden');

      if (view.stage !== 'lesson') {
        const box = document.getElementById('pickerStage');
        box.innerHTML = StudyNav.renderPicker({
          page: 'flashcards',
          data: { courses: cs, chapters: chs, lessons: ls },
          view,
          eyebrow: 'Sinh viên · Flashcard',
          actionLabel: 'Xem chương học',
          note: (l) => {
            const n = all.filter((c) => c.lessonId === l.id).length;
            return n ? `${n} thẻ ghi nhớ` : 'Chưa có flashcard';
          }
        });
        box.classList.remove('hidden');
        return;
      }

      const { course, chapter, lesson } = view;
      cards = all.filter((c) => c.lessonId === lesson.id);
      const backHref = StudyNav.url('flashcards', { courseId: course.id, chapterId: chapter.id });
      document.getElementById('flashCrumb').innerHTML = StudyNav.crumb(StudyNav.trail('flashcards', view));
      document.getElementById('flashBack').href = backHref;
      document.getElementById('flashDesc').textContent =
        `Bài ${Curriculum.lessonCode(chapter, lesson)}: ${lesson.title} · Lật thẻ để xem đáp án và ví dụ. Đánh dấu “Đã thuộc” để theo dõi tiến bộ ôn tập.`;
      document.getElementById('deckView').classList.remove('hidden');

      if (!cards.length) {
        document.getElementById('deckBody').classList.add('hidden');
        const empty = document.getElementById('deckEmpty');
        empty.innerHTML = `<div class="card">${UI.empty('Bài học chưa có flashcard', 'Bộ thẻ ghi nhớ cho bài này đang được cập nhật.', `<a class="btn btn-sm mt-2" href="${backHref}">← Danh sách bài học</a>`)}</div>`;
        empty.classList.remove('hidden');
        document.getElementById('knownBadge').textContent = 'Đã thuộc 0/0';
        return;
      }
      buildTags();
      applyFilter();
      renderQuiz();
    } catch (err) {
      ['pickerStage', 'deckView'].forEach((id) => document.getElementById(id).classList.add('hidden'));
      const box = document.getElementById('pageLoading');
      box.classList.remove('hidden');
      box.innerHTML = UI.error(err.message, 'retryFlash');
      document.getElementById('retryFlash')?.addEventListener('click', () => location.reload());
    }
  });

  function buildTags() {
    const tags = ['all', ...new Set(cards.map((c) => c.tag))];
    document.getElementById('tagFilter').innerHTML = tags.map((t) =>
      `<button class="chip ${t === tag ? 'active' : ''}" type="button" data-tag="${esc(t)}">
        ${t === 'all' ? 'Tất cả' : esc(t)}</button>`).join('');
    document.querySelectorAll('[data-tag]').forEach((b) => b.addEventListener('click', () => {
      tag = b.dataset.tag; pos = 0; flipped = false;
      buildTags(); applyFilter();
    }));
  }

  function applyFilter() {
    deck = tag === 'all' ? cards : cards.filter((c) => c.tag === tag);
    if (pos >= deck.length) pos = 0;
    renderCard();
  }

  function renderCard() {
    const c = deck[pos];
    const card = document.getElementById('flipCard');
    card.classList.toggle('flipped', flipped);
    if (!c) {
      document.getElementById('frontText').textContent = '—';
      return;
    }
    document.getElementById('frontTag').textContent = c.tag;
    document.getElementById('frontText').textContent = c.front;
    document.getElementById('backText').textContent = c.back;
    document.getElementById('backExample').textContent = c.example;
    document.getElementById('deckPos').textContent = `Thẻ ${pos + 1}/${deck.length}`;

    const knownCount = cards.filter((x) => known.has(x.id)).length;
    document.getElementById('knownBadge').textContent = `Đã thuộc ${knownCount}/${cards.length}`;
    document.getElementById('knownBar').style.width = `${(knownCount / cards.length) * 100}%`;
    document.getElementById('knownText').textContent = `${knownCount}/${cards.length} thẻ đã thuộc`;
    document.getElementById('knownBtn').classList.toggle('btn-primary', !known.has(c.id));
    document.getElementById('knownBtn').innerHTML = known.has(c.id) ? '✓ Đã thuộc' : '✓ Đánh dấu đã thuộc';
  }

  function flip() {
    flipped = !flipped;
    document.getElementById('flipCard').classList.toggle('flipped', flipped);
  }

  function move(step) {
    if (!deck.length) return;
    pos = (pos + step + deck.length) % deck.length;
    flipped = false;
    renderCard();
  }

  function markKnown(flag) {
    const c = deck[pos];
    if (!c) return;
    if (flag) { known.add(c.id); toast('Đã đánh dấu thuộc. Tiếp tục phát huy!'); }
    else { known.delete(c.id); toast('Đã chuyển sang danh sách ôn lại.', 'warn'); }
    localStorage.setItem(KNOWN_KEY, JSON.stringify([...known]));
    renderCard();
  }

  function renderQuiz() {
    // chọn ngẫu nhiên 1 câu trắc nghiệm trong ngân hàng
    const pool = [
      { q: 'Đạo hàm của cos x là:', options: ['sin x', '−sin x', 'tan x', '−cos x'], answer: 1, why: '(cos x)′ = −sin x.' },
      { q: '∫ eˣ dx bằng:', options: ['eˣ + C', 'x·eˣ + C', 'eˣ/x + C', 'ln x + C'], answer: 0, why: 'Nguyên hàm của eˣ là eˣ.' },
      { q: 'Chuỗi Σ 1/n phân kỳ hay hội tụ?', options: ['Hội tụ', 'Phân kỳ', 'Bằng 0', 'Bằng 1'], answer: 1, why: 'Chuỗi điều hoà p = 1 nên phân kỳ.' }
    ];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const box = document.getElementById('quizBox');
    box.innerHTML = `
      <p style="font-weight:600;color:var(--ink)">${esc(pick.q)}</p>
      <div class="option-list" id="quizOptions">
        ${pick.options.map((op, i) => `<button class="option" type="button" data-qopt="${i}">
          <span class="opt-key">${'ABCD'[i]}</span><span>${esc(op)}</span></button>`).join('')}
      </div>
      <div id="quizFeedback" class="mt-2"></div>`;
    box.querySelectorAll('[data-qopt]').forEach((b) => b.addEventListener('click', () => {
      if (b.disabled) return;
      const i = Number(b.dataset.qopt);
      box.querySelectorAll('[data-qopt]').forEach((x, j) => {
        x.disabled = true;
        if (j === pick.answer) x.classList.add('correct');
        else if (j === i) x.classList.add('wrong');
      });
      document.getElementById('quizFeedback').innerHTML = i === pick.answer
        ? `<div class="alert alert-ok small">${icon('check')}<div>Chính xác! ${esc(pick.why)}</div></div>`
        : `<div class="alert alert-danger small">${icon('alert')}<div>Chưa đúng. ${esc(pick.why)}</div></div>`;
    }));
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('flipCard').addEventListener('click', flip);
    document.getElementById('flipBtn').addEventListener('click', flip);
    document.getElementById('prevCard').addEventListener('click', () => move(-1));
    document.getElementById('nextCard').addEventListener('click', () => move(1));
    document.getElementById('knownBtn').addEventListener('click', () => markKnown(true));
    document.getElementById('reviewBtn').addEventListener('click', () => { markKnown(false); move(1); });
    document.getElementById('resetDeck').addEventListener('click', () => {
      known = new Set(); localStorage.setItem(KNOWN_KEY, '[]'); renderCard(); toast('Đã đặt lại tiến độ ôn tập.');
    });
    document.addEventListener('keydown', (e) => {
      if (!deck.length) return; // đang ở màn hình chọn môn/chương/bài: không bắt phím
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      if (e.key === ' ') { e.preventDefault(); flip(); }
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft') move(-1);
    });
  });
})();

/* ---------- Bảng điểm & tiến độ · pages/student/my-progress.html (data-page="my-progress") ---------- */
(function () {
  'use strict';
  if (document.body.dataset.page !== 'my-progress') return;

  App.ready(async () => {
    const user = Auth.user();
    document.getElementById('adviceIcon').innerHTML = icon('spark');
    try {
      const [subs, lessons, chapters, courses] = await Promise.all([
        Api.list('submissions'), Api.list('lessons'), Api.list('chapters'), Api.list('courses')
      ]);
      const mine = subs.filter((s) => s.studentId === user.id)
        .sort((a, b) => toDate(a.submittedAt) - toDate(b.submittedAt));
      const graded = mine.filter((s) => s.score !== null && s.score !== undefined);

      /* --- KPI --- */
      const avg = graded.length ? graded.reduce((s, x) => s + x.score, 0) / graded.length : 0;
      // Bài đang mở của Giải tích 1 theo cấu trúc môn học (bỏ chương đã ẩn khỏi chương trình) — xem Curriculum trong js/main.js
      const courseLessons = Curriculum.openLessons(lessons, chapters, 1);
      const doneCount = courseLessons.filter((l) => localStorage.getItem(`cl.done.${l.id}`) === '1').length;
      const prog = courseLessons.length ? Math.round((doneCount / courseLessons.length) * 100) : 0;
      const best = graded.length ? Math.max(...graded.map((g) => g.score)) : 0;

      document.getElementById('kpis').innerHTML = `
        <div class="card kpi"><div class="kpi-ic">${icon('chart')}</div>
          <div><div class="kpi-label">Điểm trung bình</div>
          <div class="kpi-value">${avg.toFixed(1)}<span class="small muted">/10</span></div>
          <div class="kpi-sub">${graded.length} bài đã chấm</div></div></div>
        <div class="card kpi"><div class="kpi-ic ok">${icon('clip')}</div>
          <div><div class="kpi-label">Bài đã nộp</div>
          <div class="kpi-value">${mine.length}</div>
          <div class="kpi-sub">${mine.filter((s) => s.status === 'pending').length} bài chờ chấm</div></div></div>
        <div class="card kpi"><div class="kpi-ic teal">${icon('book')}</div>
          <div><div class="kpi-label">Hoàn thành bài giảng</div>
          <div class="kpi-value">${prog}%</div>
          <div class="kpi-sub">${doneCount}/${courseLessons.length} bài</div></div></div>
        <div class="card kpi"><div class="kpi-ic gold">${icon('spark')}</div>
          <div><div class="kpi-label">Điểm cao nhất</div>
          <div class="kpi-value">${best.toFixed(1)}</div>
          <div class="kpi-sub">Xếp loại: ${avg >= 8 ? 'Giỏi' : avg >= 6.5 ? 'Khá' : avg >= 5 ? 'Trung bình' : 'Cần cố gắng'}</div></div></div>`;

      /* --- Biểu đồ đường --- */
      const lineData = graded.slice(-6);
      if (lineData.length) {
        Chart.line(document.getElementById('scoreChart'), {
          labels: lineData.map((s) => {
            const d = toDate(s.submittedAt);
            return Number.isNaN(d.getTime()) ? s.submittedAt.slice(0, 10) : d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
          }),
          series: [{ name: 'Điểm', values: lineData.map((s) => s.score), color: getComputedStyle(document.documentElement).getPropertyValue('--brand').trim() }],
          yMax: 10
        });
      } else {
        document.getElementById('scoreChart').parentElement.innerHTML = UI.empty('Chưa có điểm', 'Hoàn thành bài tập để xem biểu đồ.');
      }

      /* --- Biểu đồ cột --- */
      if (lineData.length) {
        Chart.bar(document.getElementById('barChart'), {
          labels: lineData.map((s) => s.assignmentTitle.split(' ').slice(0, 2).join(' ')),
          values: lineData.map((s) => Math.round(s.score * 10) / 10),
          suffix: '',
          showValues: true
        });
      } else {
        document.getElementById('barChart').parentElement.innerHTML = UI.empty('Chưa có dữ liệu', 'Cần ít nhất 1 bài đã chấm.');
      }

      /* --- Lịch sử --- */
      const hist = document.getElementById('historyBox');
      hist.innerHTML = mine.length ? `
        <div class="table-wrap"><table class="table">
          <thead><tr><th>Bài</th><th>Nộp lúc</th><th class="num">Điểm</th><th>Trạng thái</th></tr></thead>
          <tbody>
            ${mine.slice().reverse().map((s) => `<tr>
              <td>${esc(s.assignmentTitle)}</td>
              <td class="small muted">${esc(s.submittedAt)}</td>
              <td class="num">${s.score === null ? '—' : s.score.toFixed(1)}</td>
              <td>${statusBadge('submission', s.status)}</td>
            </tr>`).join('')}
          </tbody>
        </table></div>` : UI.empty('Chưa nộp bài nào', 'Bài tập đã nộp sẽ được ghi lại ở đây.');

      /* --- Tiến độ chương --- */
      // Chương hiển thị sắp theo chapter.order; tính trên các bài đang mở của chương
      const chs = Curriculum.visibleChapters(chapters, 1);
      const chHtml = chs.map((ch) => {
        const ls = courseLessons.filter((l) => l.chapterId === ch.id);
        if (!ls.length) return '';
        const done = ls.filter((l) => localStorage.getItem(`cl.done.${l.id}`) === '1').length;
        const pct = Math.round((done / ls.length) * 100);
        return `<div style="margin-bottom:.9rem">
          <div class="row-between small"><span style="font-weight:600">${esc(Curriculum.chapterCode(ch))}: ${esc(ch.title)}</span><span class="muted">${done}/${ls.length}</span></div>
          <div class="progress thin mt-1 ${pct === 100 ? 'ok' : ''}"><span style="width:${pct}%"></span></div>
        </div>`;
      }).join('');
      document.getElementById('chapterBox').innerHTML = chHtml
        || UI.empty('Chưa có bài học đang mở', 'Tiến độ chương sẽ hiện ở đây khi bài giảng được xuất bản.');

      /* --- Gợi ý --- */
      const weakTopic = graded.length && graded.some((g) => g.score < 6);
      document.getElementById('advice').innerHTML = weakTopic
        ? `<div class="alert alert-warn">${icon('alert')}<div>Có bài dưới 6 điểm. Nên ôn lại phần <strong>Tích phân</strong> và làm lại bài luyện tập.</div></div>
           <a class="btn btn-sm btn-primary mt-2" href="pages/student/practice.html">Luyện lại ngay</a>`
        : `<div class="alert alert-ok">${icon('check')}<div>Kết quả ổn định. Hãy thử <strong>đề kiểm tra giữa kỳ</strong> để đo tiến bộ.</div></div>
           <a class="btn btn-sm btn-primary mt-2" href="pages/student/exam-taking.html">Làm đề kiểm tra</a>`;
    } catch (err) {
      document.getElementById('kpis').innerHTML = `<div style="grid-column:1/-1">${UI.error(err.message, 'retryProgress')}</div>`;
      document.getElementById('retryProgress')?.addEventListener('click', () => location.reload());
    }
  });
})();
