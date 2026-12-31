/* ============================================================
   CalculusLab – Trang chủ Khách
   Nạp cuối trang pages/guest/index.html; dùng chung Api/Store trong
   js/modules/data.js, Auth/App/UI trong js/main.js, Graph trong js/modules/graph.js.
   ============================================================ */
(function () {
  'use strict';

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
