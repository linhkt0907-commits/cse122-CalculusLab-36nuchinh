/* ============================================================
   CalculusLab – Cài đặt
   Nạp cuối trang pages/settings.html; dùng chung data.js, api.js, main.js.
   ============================================================ */
(function () {
  'use strict';

  const PREF_KEY = 'cl.prefs';

  function syncThemeChips() {
    const t = Theme.get();
    document.querySelectorAll('[data-theme-choice]').forEach((b) =>
      b.classList.toggle('active', b.dataset.themeChoice === t));
  }

  function loadPrefs() {
    let prefs = { assign: true, grade: true, weekly: false };
    try { prefs = { ...prefs, ...JSON.parse(localStorage.getItem(PREF_KEY) || '{}') }; } catch (e) { /* dùng mặc định */ }
    document.getElementById('prefAssign').checked = prefs.assign;
    document.getElementById('prefGrade').checked = prefs.grade;
    document.getElementById('prefWeekly').checked = prefs.weekly;
  }

  App.ready(() => {
    syncThemeChips();
    loadPrefs();
  });

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('themeChoices').addEventListener('click', (e) => {
      const b = e.target.closest('[data-theme-choice]');
      if (!b) return;
      Theme.apply(b.dataset.themeChoice);
      $$('[data-theme-icon]').forEach((el) => {
        el.innerHTML = icon(Theme.get() === 'dark' ? 'sun' : 'moon');
      });
      syncThemeChips();
      toast(`Đã chuyển sang giao diện ${b.dataset.themeChoice === 'dark' ? 'tối' : 'sáng'}.`);
    });

    ['prefAssign', 'prefGrade', 'prefWeekly'].forEach((id) => {
      document.getElementById(id).addEventListener('change', () => {
        localStorage.setItem(PREF_KEY, JSON.stringify({
          assign: document.getElementById('prefAssign').checked,
          grade: document.getElementById('prefGrade').checked,
          weekly: document.getElementById('prefWeekly').checked
        }));
        toast('Đã lưu tùy chọn thông báo.');
      });
    });

    document.getElementById('resetData').addEventListener('click', () => {
      Confirm.ask('Khôi phục toàn bộ dữ liệu về trạng thái ban đầu? Các thay đổi demo sẽ mất.', () => {
        Store.reset();
        toast('Đã khôi phục dữ liệu mẫu.');
        setTimeout(() => location.reload(), 600);
      }, { title: 'Khôi phục dữ liệu', okText: 'Khôi phục', danger: true });
    });

    document.getElementById('clearProgress').addEventListener('click', () => {
      Confirm.ask('Xóa tiến độ bài học, ghi chú và flashcard đã thuộc?', () => {
        Object.keys(localStorage).filter((k) => k.startsWith('cl.done.') || k.startsWith('cl.note.') || k === 'cl.flash.known')
          .forEach((k) => localStorage.removeItem(k));
        toast('Đã xóa tiến độ và ghi chú của bạn.', 'warn');
      }, { title: 'Xóa tiến độ', okText: 'Xóa', danger: true });
    });

    document.getElementById('logoutBtn').addEventListener('click', () => {
      Auth.logout();
      location.href = pageUrl('index');
    });
  });
})();
