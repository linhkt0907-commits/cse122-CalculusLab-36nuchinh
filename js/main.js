/* ============================================================
   CalculusLab – Lõi dùng chung cho mọi trang
   ------------------------------------------------------------
   Gồm: icon SVG, đăng nhập mô phỏng, phân quyền theo vai trò,
   dựng topbar/sidebar, toast, modal và vài hàm tiện ích.
   Nạp file này trong <head> để áp theme + chặn quyền sớm.
   ============================================================ */

/* ---------- 1. Bảng cấu hình trang ---------- */
const PAGE_META = {
  index: { role: 'guest', title: 'Trang chủ' },
  courses: { role: 'guest', title: 'Khóa học' },
  gallery: { role: 'guest', title: 'Gallery đồ thị' },
  login: { role: 'guest', title: 'Đăng nhập', bare: true },
  register: { role: 'guest', title: 'Đăng ký', bare: true },
  'forgot-password': { role: 'guest', title: 'Quên mật khẩu', bare: true },
  403: { role: 'guest', title: 'Không có quyền', bare: true },
  404: { role: 'guest', title: 'Không tìm thấy trang', bare: true },

  'student-home': { role: 'student', title: 'Trang chủ', section: 'Tổng quan' },
  'lesson-view': { role: 'student', title: 'Bài giảng', section: 'Học tập' },
  practice: { role: 'student', title: 'Luyện tập', section: 'Học tập' },
  'exam-taking': { role: 'student', title: 'Làm bài kiểm tra', section: 'Học tập' },
  flashcards: { role: 'student', title: 'Flashcard công thức', section: 'Học tập' },
  'my-progress': { role: 'student', title: 'Bảng điểm & tiến độ', section: 'Tiến độ' },

  'teacher-home': { role: 'teacher', title: 'Trang chủ', section: 'Tổng quan' },
  'lesson-editor': { role: 'teacher', title: 'Soạn bài giảng', section: 'Giảng dạy' },
  'assignment-manager': { role: 'teacher', title: 'Bài tập & đề kiểm tra', section: 'Giảng dạy' },
  grading: { role: 'teacher', title: 'Chấm bài', section: 'Giảng dạy' },
  'question-bank': { role: 'teacher', title: 'Ngân hàng câu hỏi', section: 'Giảng dạy' },
  'class-stats': { role: 'teacher', title: 'Thống kê lớp học', section: 'Giảng dạy' },

  'admin-home': { role: 'admin', title: 'Trang chủ', section: 'Tổng quan' },
  'admin-dashboard': { role: 'admin', title: 'Bảng điều khiển', section: 'Quản trị' },
  'admin-users': { role: 'admin', title: 'Quản lý tài khoản', section: 'Quản trị' },
  'admin-courses': { role: 'admin', title: 'Khóa học & chương', section: 'Quản trị' },

  profile: { role: 'any', title: 'Hồ sơ cá nhân', section: 'Tài khoản' },
  settings: { role: 'any', title: 'Cài đặt', section: 'Tài khoản' },
  notifications: { role: 'any', title: 'Thông báo', section: 'Tài khoản' }
};

const ROLE_LABEL = { guest: 'Khách', student: 'Sinh viên', teacher: 'Giảng viên', admin: 'Quản trị viên' };

/* ---------- 1b. Đường dẫn trang theo vai trò ---------- */
/* Trang Khách/Sinh viên/Giảng viên/Quản trị viên nằm trong pages/guest|student|teacher|admin/,
   trang dùng chung (role 'any') nằm trực tiếp trong pages/. Mọi trang đều có <base> trỏ về gốc
   dự án nên ROOT_URL luôn là gốc; pageUrl() trả URL tuyệt đối dùng được cho cả href lẫn location.href. */
const ROLE_DIR = { guest: 'pages/guest/', student: 'pages/student/', teacher: 'pages/teacher/', admin: 'pages/admin/', any: 'pages/' };
const ROOT_URL = new URL('.', document.baseURI).href;
const pageFile = (page) => `${ROLE_DIR[(PAGE_META[page] && PAGE_META[page].role) || 'guest']}${page}.html`;
const rootPath = (path) => ROOT_URL + path;
const pageUrl = (page, suffix = '') => rootPath(pageFile(page) + suffix);

/* ---------- 1c. Cấu trúc hiển thị môn học → chương → bài học ---------- */
/* Giải tích 1 (MATH111) chỉ hiển thị Chương 1 với 6 bài theo định hướng Giai đoạn 2.
   Các chương cũ math111.2–math111.5 vẫn nằm nguyên trong dữ liệu (không xóa, không đổi id)
   nhưng được ẩn khỏi mọi màn hình học tập; quản trị viên vẫn thấy trong trang quản trị.
   Nhận diện chương ẩn theo key ổn định, không theo id. */
const Curriculum = {
  HIDDEN_CHAPTER_KEYS: ['chapter.math111.2', 'chapter.math111.3', 'chapter.math111.4', 'chapter.math111.5'],

  isHiddenChapter(ch) {
    return !!ch && this.HIDDEN_CHAPTER_KEYS.includes(ch.key);
  },

  // Bài đang mở cho sinh viên (bài nháp/lưu trữ chưa mở)
  isOpenLesson(l) {
    return !!l && l.status !== 'draft' && l.status !== 'archived';
  },

  // Chương hiển thị: bỏ chương ẩn và chương nháp/lưu trữ, sắp theo chapter.order
  visibleChapters(chapters, courseId) {
    return chapters
      .filter((ch) => (courseId == null || ch.courseId === courseId)
        && !this.isHiddenChapter(ch) && ch.status !== 'draft' && ch.status !== 'archived')
      .sort((a, b) => ((a.courseId || 0) - (b.courseId || 0)) || ((a.order || 0) - (b.order || 0)) || (a.id - b.id));
  },

  // Toàn bộ bài của một chương hiển thị (kể cả bài nháp để hiện nhãn "Sắp mở"), sắp theo lesson.order
  chapterLessons(lessons, chapterId) {
    return lessons
      .filter((l) => l.chapterId === chapterId && l.status !== 'archived')
      .sort((a, b) => ((a.order || 0) - (b.order || 0)) || (a.id - b.id));
  },

  // Bài đang mở trong cấu trúc hiển thị: sắp theo môn → chapter.order → lesson.order, không theo id
  openLessons(lessons, chapters, courseId) {
    const order = {};
    this.visibleChapters(chapters, courseId).forEach((ch) => { order[ch.id] = ch.order || 0; });
    return lessons
      .filter((l) => Object.prototype.hasOwnProperty.call(order, l.chapterId) && this.isOpenLesson(l))
      .sort((a, b) => ((a.courseId || 0) - (b.courseId || 0))
        || ((order[a.chapterId] || 0) - (order[b.chapterId] || 0))
        || ((a.order || 0) - (b.order || 0)));
  },

  // Mã chương/bài hiển thị thống nhất giữa các màn hình: "Chương 1", "1.4"
  chapterCode(ch) {
    return `Chương ${ch && ch.order ? ch.order : 1}`;
  },
  lessonCode(ch, lesson) {
    const c = ch && ch.order ? ch.order : 1;
    const n = lesson && lesson.order ? lesson.order : 1;
    return `${c}.${n}`;
  }
};

/* ---------- 1d. Điều hướng theo cấu trúc Môn học → Chương → Bài học ---------- */
/* Dùng chung cho Bài giảng, Luyện tập, Kiểm tra, Flashcard (Sinh viên) và Ngân hàng câu hỏi (Giảng viên).
   Chỉ là lớp hiển thị dựa trên Curriculum (không tạo dữ liệu, không tạo Curriculum thứ hai):
   bước đang xem nằm trên URL (?course=&chapter=&lesson=); quay lại bằng nút quay lại,
   breadcrumb hoặc nút Back của trình duyệt. Mặc định theo đúng Curriculum (chương ẩn/nháp và bài
   chưa mở bị khoá như cũ); riêng trang quản lý của Giảng viên truyền manage: true để thấy toàn bộ
   chương/bài (kể cả chương ẩn, chương/bài nháp) hầu quản lý được mọi câu hỏi. */
const StudyNav = {
  // Đọc lựa chọn môn/chương/bài từ URL; chỉ nhận số nguyên dương
  parse(search = location.search) {
    const p = new URLSearchParams(search);
    const num = (key) => {
      const v = Number(p.get(key));
      return Number.isInteger(v) && v > 0 ? v : null;
    };
    return { courseId: num('course'), chapterId: num('chapter'), lessonId: num('lesson') };
  },

  // URL trang Sinh viên kèm lựa chọn hiện tại (chỉ thêm cấp con khi có cấp cha)
  url(page, sel = {}) {
    const q = new URLSearchParams();
    if (sel.courseId) {
      q.set('course', String(sel.courseId));
      if (sel.chapterId) {
        q.set('chapter', String(sel.chapterId));
        if (sel.lessonId) q.set('lesson', String(sel.lessonId));
      }
    }
    if (sel.examId) q.set('id', String(sel.examId));
    const s = q.toString();
    return pageUrl(page, s ? `?${s}` : '');
  },

  // Bước hiện tại theo đúng quy tắc hiển thị của Curriculum
  // stage: courses | course-missing | chapters | chapter-missing | lessons | lesson-missing | lesson-closed | lesson
  // manage=true (Giảng viên): thấy toàn bộ chương/bài của môn, kể cả chương ẩn và chương/bài nháp/lưu trữ
  resolve({ courses = [], chapters = [], lessons = [], sel = {}, manage = false }) {
    if (!sel.courseId) return { stage: 'courses' };
    const course = courses.find((c) => c.id === sel.courseId) || null;
    if (!course) return { stage: 'course-missing' };
    const visChapters = manage ? this.allChapters(chapters, course.id) : Curriculum.visibleChapters(chapters, course.id);
    if (!sel.chapterId) return { stage: 'chapters', course, visChapters };
    const chapter = visChapters.find((ch) => ch.id === sel.chapterId) || null;
    if (!chapter) return { stage: 'chapter-missing', course };
    const chLessons = manage ? this.allLessons(lessons, chapter.id) : Curriculum.chapterLessons(lessons, chapter.id);
    if (!sel.lessonId) return { stage: 'lessons', course, chapter, chLessons };
    const lesson = chLessons.find((l) => l.id === sel.lessonId) || null;
    if (!lesson) return { stage: 'lesson-missing', course, chapter };
    if (!manage && !Curriculum.isOpenLesson(lesson)) return { stage: 'lesson-closed', course, chapter, lesson };
    return { stage: 'lesson', course, chapter, lesson, chLessons };
  },

  // Giảng viên (manage): tất cả chương của môn, kể cả chương ẩn/nháp/lưu trữ; sắp theo order như Curriculum
  allChapters(chapters, courseId) {
    return chapters
      .filter((ch) => ch.courseId === courseId)
      .sort((a, b) => ((a.order || 0) - (b.order || 0)) || (a.id - b.id));
  },

  // Giảng viên (manage): tất cả bài của chương, kể cả bài nháp/lưu trữ; sắp theo order như Curriculum
  allLessons(lessons, chapterId) {
    return lessons
      .filter((l) => l.chapterId === chapterId)
      .sort((a, b) => ((a.order || 0) - (b.order || 0)) || (a.id - b.id));
  },

  // Breadcrumb: mục không có href là mục hiện tại
  crumb(items = []) {
    return items.map((it, i) => {
      const sep = i ? '<span class="study-sep" aria-hidden="true">/</span>' : '';
      return it.href
        ? `${sep}<a href="${it.href}">${esc(it.label)}</a>`
        : `${sep}<span class="study-here" aria-current="page">${esc(it.label)}</span>`;
    }).join('');
  },

  // Đường dẫn Môn học → Chương → Bài của một trang; linkLesson=true để "Bài x.y" dẫn về chính bài đó
  trail(page, { course = null, chapter = null, lesson = null } = {}, { linkLesson = false } = {}) {
    const items = [{ label: 'Môn học', href: this.url(page) }];
    if (course) items.push({ label: course.title, href: this.url(page, { courseId: course.id }) });
    if (course && chapter) {
      items.push({
        label: `${Curriculum.chapterCode(chapter)}: ${chapter.title}`,
        href: this.url(page, { courseId: course.id, chapterId: chapter.id })
      });
    }
    if (course && chapter && lesson) {
      items.push({
        label: `Bài ${Curriculum.lessonCode(chapter, lesson)}`,
        href: linkLesson ? this.url(page, { courseId: course.id, chapterId: chapter.id, lessonId: lesson.id }) : null
      });
    }
    return items;
  },

  head({ eyebrow = 'Sinh viên · Học tập', title, desc = '', crumbs = [], back = null }) {
    return `<div class="page-head">
        <div>
          ${crumbs.length ? `<p class="small muted study-crumb">${this.crumb(crumbs)}</p>` : ''}
          <p class="eyebrow">${esc(eyebrow)}</p>
          <h1>${esc(title)}</h1>
          ${desc ? `<p>${esc(desc)}</p>` : ''}
        </div>
        ${back ? `<div class="row"><a class="btn btn-sm" href="${back.href}">← ${esc(back.label)}</a></div>` : ''}
      </div>`;
  },

  backBtn(back) {
    return `<a class="btn btn-sm mt-2" href="${back.href}">← ${esc(back.label)}</a>`;
  },

  // Trạng thái không hợp lệ / rỗng, kèm nút quay lại
  notice({ eyebrow = 'Sinh viên · Học tập', title = 'Học tập', desc = '', crumbs = [], emptyTitle, message, back = null }) {
    return `${this.head({ eyebrow, title, desc, crumbs })}<div class="card">${UI.empty(emptyTitle, message, back ? this.backBtn(back) : '')}</div>`;
  },

  // Bước 1: danh sách môn học
  renderCourses({ page, courses = [], chapters = [], lessons = [], eyebrow, desc = 'Chọn môn học để xem các chương và bài học.', actionLabel = 'Xem chương học', manage = false }) {
    const cards = courses.map((c) => {
      const vis = manage ? this.allChapters(chapters, c.id) : Curriculum.visibleChapters(chapters, c.id);
      const chLs = (ch) => (manage ? this.allLessons(lessons, ch.id) : Curriculum.chapterLessons(lessons, ch.id));
      const total = vis.reduce((n, ch) => n + chLs(ch).length, 0);
      const openN = manage
        ? vis.reduce((n, ch) => n + chLs(ch).filter((l) => Curriculum.isOpenLesson(l)).length, 0)
        : Curriculum.openLessons(lessons, chapters, c.id).length;
      return `<a class="card card-hover study-card" href="${this.url(page, { courseId: c.id })}">
          <div class="row-between">
            <span class="brand-mark study-mark">${esc(c.icon || '∫')}</span>
            ${statusBadge('course', c.status)}
          </div>
          <div>
            <h3 style="margin:0">${esc(c.title)}</h3>
            <p class="small muted" style="margin:.2rem 0 0">${esc(c.code || '')}${c.semester ? ` · ${esc(c.semester)}` : ''}</p>
          </div>
          ${c.description ? `<p class="small muted" style="margin:0">${esc(c.description)}</p>` : ''}
          <div class="study-foot">
            <span class="small muted">${fmtNum(vis.length)} chương · ${fmtNum(total)} bài · ${fmtNum(openN)} bài đang mở</span>
            <span class="study-cta">${esc(actionLabel)} <span class="study-go" aria-hidden="true">${icon('arrow')}</span></span>
          </div>
        </a>`;
    }).join('');
    const body = courses.length
      ? `<div class="grid grid-auto">${cards}</div>`
      : `<div class="card">${UI.empty('Chưa có môn học', 'Môn học sẽ xuất hiện ở đây khi được mở.')}</div>`;
    return `${this.head({ eyebrow, title: 'Chọn môn học', desc, crumbs: [{ label: 'Môn học' }] })}${body}`;
  },

  // Nhãn trạng thái chương/bài ở chế độ Giảng viên (manage): chỉ hiện khi chương bị ẩn hoặc nháp/lưu trữ
  manageBadge(ch) {
    if (Curriculum.isHiddenChapter(ch)) return ` ${UI.badge('Ẩn khỏi chương trình', 'muted')}`;
    if (ch.status === 'draft') return ` ${UI.badge('Chương nháp', 'muted')}`;
    if (ch.status === 'archived') return ` ${UI.badge('Lưu trữ', 'muted')}`;
    return '';
  },

  // Bước 2: danh sách chương của môn (bỏ chương ẩn/nháp/lưu trữ theo Curriculum; manage: hiện tất cả kèm nhãn)
  renderChapters({ page, course, visChapters = [], lessons = [], eyebrow, manage = false }) {
    const back = { label: 'Danh sách môn học', href: this.url(page) };
    const rows = visChapters.map((ch) => {
      const ls = manage ? this.allLessons(lessons, ch.id) : Curriculum.chapterLessons(lessons, ch.id);
      const openN = ls.filter((l) => Curriculum.isOpenLesson(l)).length;
      return `<a class="card card-hover study-row" href="${this.url(page, { courseId: course.id, chapterId: ch.id })}">
          <span class="badge badge-brand study-code">${esc(Curriculum.chapterCode(ch))}</span>
          <div class="study-main">
            <h3 style="margin:0">${esc(ch.title)}${manage ? this.manageBadge(ch) : ''}</h3>
            ${ch.description ? `<p class="small muted" style="margin:.2rem 0 0">${esc(ch.description)}</p>` : ''}
            <p class="small muted study-meta" style="margin:.35rem 0 0">${icon('book')} ${fmtNum(ls.length)} bài giảng · ${fmtNum(openN)} bài đang mở</p>
          </div>
          <span class="study-go" aria-hidden="true">${icon('arrow')}</span>
        </a>`;
    }).join('');
    const body = visChapters.length
      ? `<div class="stack">${rows}</div>`
      : `<div class="card">${UI.empty('Chưa có chương học', 'Chương trình của môn này đang được cập nhật.', this.backBtn(back))}</div>`;
    return `${this.head({
        eyebrow,
        title: 'Chọn chương học',
        desc: `${course.title}${course.code ? ` · ${course.code}` : ''}`,
        crumbs: this.trail(page, { course }),
        back
      })}${body}`;
  },

  // Bước 3: danh sách bài của chương; bài nháp/lưu trữ hiện "Sắp mở" và không mở được.
  // manage=true (Giảng viên): mọi bài đều mở được, bài nháp/lưu trữ có nhãn trạng thái.
  // note(lesson) → chữ mô tả thêm theo khu vực (VD: "2 câu luyện tập").
  renderLessons({ page, course, chapter, chLessons = [], eyebrow, note = null, manage = false }) {
    const back = { label: 'Danh sách chương', href: this.url(page, { courseId: course.id }) };
    const rows = chLessons.map((l) => {
      const code = Curriculum.lessonCode(chapter, l);
      if (manage || Curriculum.isOpenLesson(l)) {
        const stBadge = manage && l.status !== 'published'
          ? ` ${UI.badge(l.status === 'archived' ? 'Lưu trữ' : 'Bản nháp', 'muted')}`
          : '';
        return `<a class="card card-hover study-row" href="${this.url(page, { courseId: course.id, chapterId: chapter.id, lessonId: l.id })}">
            <span class="badge badge-brand study-code">Bài ${esc(code)}</span>
            <div class="study-main">
              <h3 style="margin:0">${esc(l.title)}${stBadge}</h3>
              ${l.summary ? `<p class="small muted" style="margin:.2rem 0 0">${esc(l.summary)}</p>` : ''}
              <p class="small muted study-meta" style="margin:.35rem 0 0">${icon('clock')} ${fmtNum(l.duration || 0)} phút${note ? ` · ${note(l)}` : ''}</p>
            </div>
            <span class="study-go" aria-hidden="true">${icon('arrow')}</span>
          </a>`;
      }
      return `<div class="card study-row study-locked">
          <span class="badge badge-muted study-code">Bài ${esc(code)}</span>
          <div class="study-main">
            <h3 style="margin:0;color:var(--muted)">${esc(l.title)}</h3>
            <p class="small muted study-meta" style="margin:.35rem 0 0">${icon('lock')} Bài học chưa mở cho sinh viên.</p>
          </div>
          <span class="badge badge-muted">Sắp mở</span>
        </div>`;
    }).join('');
    const body = chLessons.length
      ? `<div class="stack">${rows}</div>`
      : `<div class="card">${UI.empty('Chưa có bài học', 'Nội dung chương này đang được cập nhật.', this.backBtn(back))}</div>`;
    return `${this.head({
        eyebrow,
        title: 'Chọn bài học',
        desc: `${Curriculum.chapterCode(chapter)}: ${chapter.title}`,
        crumbs: this.trail(page, { course, chapter }),
        back
      })}${body}`;
  },

  // HTML cho các bước chọn môn/chương/bài và trạng thái không hợp lệ; trả null khi đã tới bài hợp lệ
  renderPicker({ page, data, view, eyebrow, desc = null, actionLabel, note = null, manage = false }) {
    const { courses = [], chapters = [], lessons = [] } = data;
    switch (view.stage) {
      case 'courses':
        return this.renderCourses({ page, courses, chapters, lessons, eyebrow, desc: desc || undefined, actionLabel, manage });
      case 'chapters':
        return this.renderChapters({ page, course: view.course, visChapters: view.visChapters, lessons, eyebrow, manage });
      case 'lessons':
        return this.renderLessons({ page, course: view.course, chapter: view.chapter, chLessons: view.chLessons, eyebrow, note, manage });
      case 'course-missing':
        return this.notice({
          eyebrow,
          title: 'Chọn môn học',
          crumbs: [{ label: 'Môn học' }],
          emptyTitle: 'Không tìm thấy môn học',
          message: manage
            ? 'Môn học này không tồn tại trong dữ liệu.'
            : 'Môn học này không tồn tại hoặc đã bị gỡ khỏi chương trình.',
          back: { label: 'Danh sách môn học', href: this.url(page) }
        });
      case 'chapter-missing':
        if (manage) {
          return this.notice({
            eyebrow,
            title: 'Chọn chương học',
            desc: view.course.title,
            crumbs: this.trail(page, { course: view.course }),
            emptyTitle: 'Không tìm thấy chương học',
            message: 'Chương này không tồn tại hoặc không thuộc môn học đã chọn. Hãy chọn chương khác.',
            back: { label: 'Danh sách chương', href: this.url(page, { courseId: view.course.id }) }
          });
        }
        return this.notice({
          eyebrow,
          title: 'Chọn chương học',
          desc: view.course.title,
          crumbs: this.trail(page, { course: view.course }),
          emptyTitle: 'Chương học không thuộc chương trình hiện tại',
          message: 'Chương này đã được ẩn, đang biên soạn hoặc không thuộc môn học đã chọn. Hãy chọn chương khác.',
          back: { label: 'Danh sách chương', href: this.url(page, { courseId: view.course.id }) }
        });
      case 'lesson-missing':
        return this.notice({
          eyebrow,
          title: 'Chọn bài học',
          desc: `${Curriculum.chapterCode(view.chapter)}: ${view.chapter.title}`,
          crumbs: this.trail(page, { course: view.course, chapter: view.chapter }),
          emptyTitle: 'Không tìm thấy bài học',
          message: 'Bài học này không tồn tại hoặc không thuộc chương đã chọn. Hãy chọn bài khác.',
          back: { label: 'Danh sách bài học', href: this.url(page, { courseId: view.course.id, chapterId: view.chapter.id }) }
        });
      case 'lesson-closed':
        return this.notice({
          eyebrow,
          title: 'Chọn bài học',
          desc: `${Curriculum.chapterCode(view.chapter)}: ${view.chapter.title}`,
          crumbs: this.trail(page, { course: view.course, chapter: view.chapter }),
          emptyTitle: 'Bài học chưa được xuất bản',
          message: 'Bài học này đang được biên soạn hoặc chưa mở cho sinh viên. Hãy chọn bài học khác.',
          back: { label: 'Danh sách bài học', href: this.url(page, { courseId: view.course.id, chapterId: view.chapter.id }) }
        });
      default:
        return null;
    }
  }
};

/* ---------- 2. Tiện ích ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const initials = (name) => String(name || '?').replace(/(TS\.|ThS\.)/g, '').trim().split(/\s+/).slice(-2).map((w) => w[0]).join('').toUpperCase();
const fmtDate = (iso) => {
  if (!iso || iso === '—') return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('vi-VN');
};
const fmtNum = (n) => Number(n ?? 0).toLocaleString('vi-VN');
const nowText = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};
const toDate = (s) => new Date(String(s || '').replace(' ', 'T'));

/* ---------- 3. Icon SVG ---------- */
const ICONS = {
  home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  check: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4 12 14.01l-3-3"/>',
  clip: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/>',
  alert: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.14.36.44.66.8.8H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a7 7 0 0 1 7-7h2a7 7 0 0 1 7 7v1"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
  layers: '<path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>',
  spark: '<path d="M12 3l1.9 4.9L19 9.8l-4.3 1.9L12 18l-1.9-4.3L6 11.9l4.1-1.9z"/><path d="M19 15l.9 2.1 2.1.9-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  arrow: '<path d="M5 12h14"/><path d="M12 5l7 7-7 7"/>',
  menu: '<path d="M3 6h18"/><path d="M3 12h18"/><path d="M3 18h18"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
  edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z"/>',
  plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
  x: '<path d="M18 6 6 18"/><path d="M6 6l12 12"/>',
  grad: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.2 2.7 3 6 3s6-1.8 6-3v-5"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
  play: '<path d="M5 3l14 9-14 9V3z"/>',
  filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>',
  down: '<path d="M6 9l6 6 6-6"/>'
};

const icon = (name, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;

/* ---------- 4. Theme ---------- */
const Theme = {
  get() { return localStorage.getItem('cl.theme') || 'light'; },
  apply(t) {
    document.documentElement.dataset.theme = t;
    localStorage.setItem('cl.theme', t);
  },
  toggle() {
    this.apply(this.get() === 'dark' ? 'light' : 'dark');
    $$('[data-theme-icon]').forEach((el) => { el.innerHTML = icon(this.get() === 'dark' ? 'sun' : 'moon'); });
  }
};
Theme.apply(Theme.get());

/* ---------- 5. Đăng nhập mô phỏng ---------- */
const USER_KEY = 'calculuslab.user.v1';
const Auth = {
  user() {
    try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch { return null; }
  },
  login(user) {
    localStorage.setItem(USER_KEY, JSON.stringify({
      id: user.id, name: user.name, email: user.email, role: user.role, code: user.code
    }));
  },
  logout() {
    localStorage.removeItem(USER_KEY);
  },
  home(role) {
    const page = { student: 'student-home', teacher: 'teacher-home', admin: 'admin-home' }[role] || 'index';
    return pageUrl(page);
  }
};

/* ---------- 6. Toast + Modal ---------- */
function toast(message, type = 'ok') {
  let box = $('#toasts');
  if (!box) {
    box = document.createElement('div');
    box.id = 'toasts';
    document.body.appendChild(box);
  }
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  const ic = type === 'danger' ? 'alert' : type === 'warn' ? 'clock' : 'check';
  el.innerHTML = `${icon(ic)}<div>${esc(message)}</div>`;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3600);
}

/* ---------- 6b. Thông báo dữ liệu (di trú lỗi / dựng lại từ SEED) ---------- */
/* Chỉ hiện một khung duy nhất cho mỗi trang, có nút đóng, không chặn thao tác.
   Nội dung lấy từ Store.migrationError do js/data.js đặt ra khi xử lý dữ liệu. */
function showDataNotice(message) {
  if (!document.body || !message) return;
  let box = document.getElementById('clDataNotice');
  if (!box) {
    box = document.createElement('div');
    box.id = 'clDataNotice';
    box.className = 'container';
    box.setAttribute('role', 'alert');
    box.style.paddingTop = '1rem';
    const topbar = document.getElementById('topbar');
    if (topbar && topbar.parentNode) topbar.insertAdjacentElement('afterend', box);
    else document.body.insertBefore(box, document.body.firstChild);
  }
  box.innerHTML = `
    <div class="alert alert-warn">
      ${icon('alert')}
      <div style="flex:1">${esc(message)}</div>
      <button type="button" class="icon-btn" aria-label="Đóng thông báo" style="flex:none">${icon('x')}</button>
    </div>`;
  box.querySelector('button').addEventListener('click', () => box.remove());
}

if (typeof Store !== 'undefined') Store.onNotice = showDataNotice;

const Modal = {
  open(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.add('open');
    document.body.style.overflow = 'hidden';
  },
  close(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.remove('open');
    document.body.style.overflow = '';
  },
  closeAll() {
    $$('.modal-backdrop.open').forEach((m) => m.classList.remove('open'));
    document.body.style.overflow = '';
  }
};

document.addEventListener('click', (e) => {
  const closer = e.target.closest('[data-close]');
  if (closer) Modal.close(closer.getAttribute('data-close') || closer.closest('.modal-backdrop')?.id);
  if (e.target.classList.contains('modal-backdrop')) Modal.closeAll();
  // đóng dropdown khi bấm ra ngoài
  if (!e.target.closest('.menu-wrap')) $$('.dropdown.open').forEach((d) => d.classList.remove('open'));
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') Modal.closeAll(); });

/* Hộp thoại xác nhận dùng lại cho các thao tác xoá / đóng */
const Confirm = {
  ask(message, onOk, { title = 'Xác nhận thao tác', okText = 'Đồng ý', danger = false } = {}) {
    let box = document.getElementById('clConfirm');
    if (!box) {
      box = document.createElement('div');
      box.id = 'clConfirm';
      box.className = 'modal-backdrop';
      document.body.appendChild(box);
    }
    box.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true">
        <div class="modal-head"><h3>${esc(title)}</h3>
          <button class="icon-btn" type="button" data-close="clConfirm" aria-label="Đóng">✕</button></div>
        <div class="modal-body"><p style="margin:0">${esc(message)}</p></div>
        <div class="modal-foot">
          <button class="btn" type="button" data-close="clConfirm">Hủy</button>
          <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" type="button" id="clConfirmOk">${esc(okText)}</button>
        </div>
      </div>`;
    Modal.open('clConfirm');
    document.getElementById('clConfirmOk').onclick = () => {
      Modal.close('clConfirm');
      onOk();
    };
  }
};

/* ---------- 7. Cấu hình điều hướng ---------- */
const NAV = {
  student: [
    { group: 'Tổng quan', links: [{ page: 'student-home', label: 'Trang chủ', ic: 'home' }] },
    { group: 'Học tập', links: [
      { page: 'lesson-view', label: 'Bài giảng', ic: 'book' },
      { page: 'practice', label: 'Luyện tập', ic: 'pen' },
      { page: 'exam-taking', label: 'Kiểm tra', ic: 'clock' },
      { page: 'flashcards', label: 'Flashcard', ic: 'layers' }
    ] },
    { group: 'Tiến độ', links: [{ page: 'my-progress', label: 'Bảng điểm & tiến độ', ic: 'chart' }] },
    { group: 'Tài khoản', links: [
      { page: 'notifications', label: 'Thông báo', ic: 'bell' },
      { page: 'profile', label: 'Hồ sơ', ic: 'user' },
      { page: 'settings', label: 'Cài đặt', ic: 'gear' }
    ] }
  ],
  teacher: [
    { group: 'Tổng quan', links: [{ page: 'teacher-home', label: 'Trang chủ', ic: 'home' }] },
    { group: 'Giảng dạy', links: [
      { page: 'lesson-editor', label: 'Soạn bài giảng', ic: 'edit' },
      { page: 'assignment-manager', label: 'Bài tập & đề', ic: 'clip' },
      { page: 'grading', label: 'Chấm bài', ic: 'check' },
      { page: 'question-bank', label: 'Ngân hàng câu hỏi', ic: 'layers' },
      { page: 'class-stats', label: 'Thống kê lớp', ic: 'chart' }
    ] },
    { group: 'Tài khoản', links: [
      { page: 'notifications', label: 'Thông báo', ic: 'bell' },
      { page: 'profile', label: 'Hồ sơ', ic: 'user' },
      { page: 'settings', label: 'Cài đặt', ic: 'gear' }
    ] }
  ],
  admin: [
    { group: 'Quản trị', links: [
      { page: 'admin-home', label: 'Trang chủ', ic: 'home' },
      { page: 'admin-dashboard', label: 'Bảng điều khiển', ic: 'grid' },
      { page: 'admin-users', label: 'Quản lý tài khoản', ic: 'users' },
      { page: 'admin-courses', label: 'Khóa học & chương', ic: 'layers' }
    ] },
    { group: 'Tài khoản', links: [
      { page: 'notifications', label: 'Thông báo', ic: 'bell' },
      { page: 'profile', label: 'Hồ sơ', ic: 'user' },
      { page: 'settings', label: 'Cài đặt', ic: 'gear' }
    ] }
  ]
};

/* ---------- 8. Dựng giao diện ---------- */
const pageHref = (l) => pageUrl(l.page);

function buildTopbar(page, meta, user) {
  const isGuestPage = meta.role === 'guest';
  const themeBtn = `<button class="icon-btn" type="button" data-theme-toggle aria-label="Đổi giao diện sáng/tối"><span data-theme-icon>${icon(Theme.get() === 'dark' ? 'sun' : 'moon')}</span></button>`;

  let right;
  if (user) {
    const unread = Store.load().notifications.filter((n) => !n.read && (n.role === user.role || n.role === 'all')).length;
    right = `
      <a class="icon-btn" href="${pageUrl('notifications')}" aria-label="Thông báo" style="position:relative">
        ${icon('bell')}
        ${unread ? `<span style="position:absolute;top:-4px;right:-4px;background:var(--danger);color:#fff;font-size:.64rem;font-weight:800;border-radius:99px;min-width:16px;height:16px;display:grid;place-items:center;padding:0 3px">${unread}</span>` : ''}
      </a>
      ${themeBtn}
      <div class="menu-wrap">
        <button class="user-chip" type="button" data-menu-toggle>
          <span class="avatar">${esc(initials(user.name))}</span>
          <span class="uname">${esc(user.name)}</span>
          ${icon('down')}
        </button>
        <div class="dropdown" id="userMenu">
          <div class="dd-head">
            <strong>${esc(user.name)}</strong>
            <span>${ROLE_LABEL[user.role]} · ${esc(user.code || '')}</span>
          </div>
          <div class="sep"></div>
          <a href="${Auth.home(user.role)}">${icon('grid')} Vào lớp học</a>
          <a href="${pageUrl('profile')}">${icon('user')} Hồ sơ cá nhân</a>
          <a href="${pageUrl('settings')}">${icon('gear')} Cài đặt</a>
          <div class="sep"></div>
          <button type="button" data-logout>${icon('logout')} Đăng xuất</button>
        </div>
      </div>`;
  } else {
    right = `${themeBtn}
      <a class="btn btn-ghost btn-sm" href="${pageUrl('login')}">Đăng nhập</a>
      <a class="btn btn-primary btn-sm" href="${pageUrl('register')}">Đăng ký</a>`;
  }

  const links = isGuestPage ? `
    <nav class="nav-links" id="navLinks">
      <a href="${pageUrl('index')}" class="${page === 'index' ? 'active' : ''}">Trang chủ</a>
      <a href="${pageUrl('courses')}" class="${page === 'courses' ? 'active' : ''}">Khóa học</a>
      <a href="${pageUrl('gallery')}" class="${page === 'gallery' ? 'active' : ''}">Gallery đồ thị</a>
      ${user ? `<a href="${Auth.home(user.role)}">Lớp học</a>` : ''}
    </nav>` : `<div class="topbar-spacer"></div>
    <div class="crumbs">
      <span class="badge badge-brand">${esc(meta.section || '')}</span>
      <span class="muted small">/ ${esc(meta.title)}</span>
    </div>`;

  return `
    <div class="topbar-inner">
      <a class="brand" href="${pageUrl('index')}">
        <span class="brand-mark">∫</span>
        <span class="brand-name">CalculusLab</span>
      </a>
      ${isGuestPage ? `<button class="icon-btn nav-toggle" type="button" data-nav-toggle aria-label="Mở menu">${icon('menu')}</button>` : ''}
      ${links}
      ${isGuestPage ? '<div class="topbar-spacer"></div>' : ''}
      ${right}
    </div>`;
}

function buildSidebar(page, user) {
  const groups = NAV[user.role] || [];
  const blocks = groups.map((g) => `
    <div class="sb-group">
      <div class="sb-title">${esc(g.group)}</div>
      ${g.links.map((l) => `<a class="sb-link ${page === l.page ? 'active' : ''}" href="${pageHref(l)}">${icon(l.ic)} ${esc(l.label)}</a>`).join('')}
    </div>`).join('');
  return `
    <div class="sb-role">
      <span class="avatar">${esc(initials(user.name))}</span>
      <div><strong>${esc(user.name)}</strong><span>${ROLE_LABEL[user.role]}</span></div>
    </div>
    ${blocks}
    <div class="sb-foot">
      <a href="${pageUrl('index')}">← Về trang công khai</a>
    </div>`;
}

function buildFooter() {
  return `
    <div class="container footer-grid">
      <div>
        <strong style="color:var(--ink)">CalculusLab</strong> — Hệ thống hỗ trợ dạy &amp; học Toán cao cấp.
      </div>
      <div class="row" style="gap:1.2rem">
        <a href="${pageUrl('index')}">Trang chủ</a>
        <a href="${pageUrl('courses')}">Khóa học</a>
        <a href="${pageUrl('gallery')}">Gallery</a>
        <a href="${pageUrl('login')}">Đăng nhập</a>
      </div>
    </div>`;
}

/* ---------- 9. Phân quyền + khởi động ---------- */
const pageFromUrl = () => {
  const file = location.pathname.split('/').pop().replace(/\.html$/i, '');
  return file || 'index';
};

const App = {
  page: pageFromUrl(),
  meta: {},
  user: null,
  allowed: false,

  ready(cb) {
    if (!this.allowed) return;
    this._queue.push(cb);
  },
  _queue: []
};

(function boot() {
  const page = App.page;
  const meta = PAGE_META[page] || { role: 'guest', title: page };
  App.meta = meta;
  const user = Auth.user();
  App.user = user;

  // Chặn quyền trước khi trang kịp hiển thị nội dung
  if (meta.role !== 'guest') {
    if (!user) {
      const next = pageUrl(page);
      location.replace(`${pageUrl('login')}?next=${encodeURIComponent(next)}`);
      return;
    }
    if (meta.role !== 'any' && user.role !== meta.role) {
      location.replace(pageUrl('403'));
      return;
    }
  }
  App.allowed = true;

  document.addEventListener('DOMContentLoaded', () => {
    const topbar = document.getElementById('topbar');
    if (topbar && !meta.bare) {
      topbar.className = 'topbar';
      topbar.innerHTML = buildTopbar(page, meta, user);
    }
    const sidebar = document.getElementById('sidebar');
    if (sidebar && user) sidebar.className = 'sidebar', sidebar.innerHTML = buildSidebar(page, user);
    const footer = document.getElementById('footer');
    if (footer) footer.className = 'footer', footer.innerHTML = buildFooter();
    document.title = `${meta.title} · CalculusLab`;

    // Theme toggle
    $$('[data-theme-toggle]').forEach((b) => b.addEventListener('click', () => Theme.toggle()));
    // Menu người dùng
    $$('[data-menu-toggle]').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      $('#userMenu')?.classList.toggle('open');
    }));
    // Menu mobile
    $$('[data-nav-toggle]').forEach((b) => b.addEventListener('click', () => $('#navLinks')?.classList.toggle('open')));
    // Đăng xuất
    $$('[data-logout]').forEach((b) => b.addEventListener('click', () => {
      Auth.logout();
      toast('Đã đăng xuất khỏi CalculusLab.');
      setTimeout(() => location.href = pageUrl('index'), 450);
    }));

    App._queue.forEach((cb) => cb());
  });
})();

/* ---------- 10. Mẫu HTML trạng thái dùng lại ---------- */
const UI = {
  skeleton(rows = 3) {
    return `<div class="stack">${Array.from({ length: rows }).map(() => '<div class="skeleton" style="height:56px"></div>').join('')}</div>`;
  },
  empty(title = 'Chưa có dữ liệu', desc = 'Nội dung sẽ xuất hiện khi có dữ liệu mới.', action = '') {
    return `<div class="empty"><div class="empty-mark">∅</div><h3>${esc(title)}</h3><p class="small">${esc(desc)}</p>${action}</div>`;
  },
  error(msg = 'Không tải được dữ liệu.', retryId = 'retryBtn') {
    return `<div class="empty"><div class="empty-mark" style="color:var(--danger)">!</div>
      <h3>Đã xảy ra lỗi</h3><p class="small">${esc(msg)}</p>
      <button class="btn btn-sm" type="button" id="${retryId}">${icon('gear')} Thử lại</button></div>`;
  },
  badge(text, tone = 'muted') { return `<span class="badge badge-${tone}">${esc(text)}</span>`; },
  pct(v) { return `${Math.round(v)}%`; }
};

/* Bảng ánh xạ trạng thái -> nhãn + màu */
const STATUS = {
  user: {
    active: { text: 'Đang hoạt động', tone: 'ok' },
    pending: { text: 'Chờ duyệt', tone: 'warn' },
    locked: { text: 'Đã khóa', tone: 'muted' },
    rejected: { text: 'Bị từ chối', tone: 'danger' }
  },
  lesson: {
    published: { text: 'Đã xuất bản', tone: 'ok' },
    draft: { text: 'Bản nháp', tone: 'muted' }
  },
  assignment: {
    open: { text: 'Đang mở', tone: 'ok' },
    closed: { text: 'Đã đóng', tone: 'muted' },
    draft: { text: 'Bản nháp', tone: 'warn' }
  },
  submission: {
    pending: { text: 'Chờ chấm', tone: 'warn' },
    graded: { text: 'Đã chấm', tone: 'ok' }
  },
  course: {
    active: { text: 'Đang mở', tone: 'ok' },
    archived: { text: 'Lưu trữ', tone: 'muted' }
  },
  difficulty: {
    de: { text: 'Dễ', tone: 'ok' },
    trung_binh: { text: 'Trung bình', tone: 'warn' },
    kho: { text: 'Khó', tone: 'danger' }
  }
};

function statusBadge(kind, key) {
  const s = STATUS[kind]?.[key];
  if (!s) return UI.badge(key || '—', 'muted');
  return UI.badge(s.text, s.tone);
}

/* ---------- 11. Trang chủ theo vai trò: lời chào + ngày tháng dùng chung ---------- */
const RoleHome = {
  greeting(date = new Date()) {
    const h = date.getHours();
    if (h >= 5 && h < 12) return 'Chào buổi sáng!';
    if (h >= 12 && h < 18) return 'Chào buổi chiều!';
    if (h >= 18 && h < 22) return 'Chào buổi tối!';
    return 'Chúc bạn nghỉ ngơi tốt!';
  },

  dateText(date = new Date()) {
    const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    return `${days[date.getDay()]}, ngày ${date.getDate()} tháng ${date.getMonth() + 1} năm ${date.getFullYear()}`;
  },

  userName(user = Auth.user()) {
    return user && user.name ? user.name : 'bạn';
  },

  mountHeader({ greetId = 'greetText', dateId = 'todayText', nameId = 'userName', user = Auth.user() } = {}) {
    const greetEl = document.getElementById(greetId);
    const dateEl = document.getElementById(dateId);
    const nameEl = document.getElementById(nameId);
    if (nameEl) nameEl.textContent = RoleHome.userName(user);
    const paint = () => {
      const now = new Date();
      if (greetEl) greetEl.textContent = RoleHome.greeting(now);
      if (dateEl) dateEl.textContent = RoleHome.dateText(now);
    };
    paint();
    const timer = setInterval(paint, 30000);
    window.addEventListener('beforeunload', () => clearInterval(timer));
    return timer;
  }
};

/* ---------- 12. Hiển thị công thức toán bằng KaTeX (tải qua CDN) ---------- */
/* Chỉ chạy trên các trang có hiển thị nội dung công thức. Các trang này thay
   nội dung liên tục (tải bất đồng bộ, đổi câu hỏi, lật flashcard, mở modal,
   xem trước) nên sau khi KaTeX sẵn sàng, ta theo dõi thay đổi DOM để vẽ lại
   công thức mới. Công thức viết dạng $...$ (trong dòng) hoặc $$...$$ (khối).
   - CDN lỗi hoặc quá 6 giây: giữ nguyên mã LaTeX gốc (còn nguyên dấu $, $$),
     hiện thông báo một lần, không thử lại.
   - Không vẽ vào ô nhập liệu (textarea/input) nên dữ liệu gốc không đổi. */
const KaTeXRender = {
  VERSION: '0.16.47',
  CDN: 'https://cdn.jsdelivr.net/npm/katex@0.16.47/dist/',
  // Các trang có thể chứa công thức (bài giảng, câu hỏi, lời giải, flashcard, chấm bài)
  PAGES: ['lesson-view', 'practice', 'exam-taking', 'flashcards', 'question-bank', 'lesson-editor', 'grading'],
  state: 'idle', // idle → loading → ready | failed
  timer: null,
  scanTimer: null,

  start() {
    if (!App.allowed) return;
    const page = (document.body && document.body.dataset.page) || App.page;
    if (!this.PAGES.includes(page)) return; // trang không có công thức: không tải gì
    this.state = 'loading';
    this.loadCss();
    this.loadScript('katex.min.js', () => {
      this.loadScript('contrib/auto-render.min.js', () => this.onReady());
    });
    // Hết thời gian chờ mà chưa tải xong → giữ mã gốc, báo một lần
    this.timer = setTimeout(() => this.fail(), 6000);
  },

  loadCss() {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = this.CDN + 'katex.min.css';
    link.setAttribute('data-katex', '1');
    document.head.appendChild(link);
  },

  loadScript(path, onLoad) {
    const s = document.createElement('script');
    s.src = this.CDN + path;
    s.async = true;
    s.setAttribute('data-katex', '1');
    s.onload = onLoad;
    s.onerror = () => this.fail();
    document.head.appendChild(s);
  },

  fail() {
    if (this.state !== 'loading') return;
    clearTimeout(this.timer);
    this.state = 'failed';
    this.showNotice();
  },

  // Thông báo một lần, có nút đóng, không chặn thao tác
  showNotice() {
    if (document.getElementById('clMathNotice')) return;
    const box = document.createElement('div');
    box.id = 'clMathNotice';
    box.className = 'container';
    box.setAttribute('role', 'status');
    box.style.paddingTop = '1rem';
    box.innerHTML = `
      <div class="alert alert-warn">
        ${icon('alert')}
        <div style="flex:1">${esc('Không tải được trình hiển thị công thức toán (KaTeX). Công thức vẫn được hiển thị dạng mã LaTeX gốc.')}</div>
        <button type="button" class="icon-btn" aria-label="Đóng thông báo" style="flex:none">${icon('x')}</button>
      </div>`;
    box.querySelector('button').addEventListener('click', () => box.remove());
    const topbar = document.getElementById('topbar');
    if (topbar && topbar.parentNode) topbar.insertAdjacentElement('afterend', box);
    else document.body.insertBefore(box, document.body.firstChild);
  },

  onReady() {
    if (this.state !== 'loading') return;
    if (typeof katex === 'undefined' || typeof renderMathInElement !== 'function') { this.fail(); return; }
    clearTimeout(this.timer);
    this.state = 'ready';
    this.addStyle();
    this.renderAll();
    // Nội dung có thể đổi sau khi tải xong (bất đồng bộ, đổi câu, lật thẻ, modal, xem trước)
    new MutationObserver(() => this.schedule()).observe(document.body, {
      childList: true, subtree: true, characterData: true
    });
  },

  // Gom nhiều thay đổi liên tiếp trong 40ms rồi vẽ công thức một lần
  schedule() {
    clearTimeout(this.scanTimer);
    this.scanTimer = setTimeout(() => this.renderAll(), 40);
  },

  addStyle() {
    const st = document.createElement('style');
    st.setAttribute('data-katex', '1');
    // Công thức khối quá rộng thì cuộn ngang thay vì tràn trang
    st.textContent = '.katex-display{overflow-x:auto;overflow-y:hidden;padding:.15rem 0}';
    document.head.appendChild(st);
  },

  renderAll() {
    if (this.state !== 'ready') return;
    renderMathInElement(document.body, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false }
      ],
      throwOnError: false,
      strict: 'ignore',
      // Không vẽ vào ô nhập liệu / mã nguồn / phần đã vẽ xong
      ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option', 'select', 'input'],
      ignoredClasses: ['katex', 'katex-display', 'katex-error', 'no-math'],
      errorCallback: () => {} // công thức sai cú pháp: giữ nguyên mã gốc, không in lỗi ra console
    });
  }
};

document.addEventListener('DOMContentLoaded', () => KaTeXRender.start());
