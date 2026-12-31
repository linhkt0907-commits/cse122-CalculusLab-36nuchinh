/* ============================================================
   CalculusLab – Trang chủ & chức năng Sinh viên
   Nạp cuối trang pages/student/student-home.html; dùng chung Api/Store trong
   js/modules/data.js, Auth/App/RoleHome/UI trong js/main.js.
   ============================================================ */
(function () {
  'use strict';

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
