/* ============================================================
   CalculusLab – Dữ liệu giả lập (mock data)
   ------------------------------------------------------------
   • Toàn bộ dữ liệu nằm trong 1 object SEED.
   • Lần chạy đầu, dữ liệu được ghi vào localStorage.
   • Api.* (js/api.js) hoạt động giống gọi API thật: trả Promise + có độ trễ,
     nên trang hiển thị được trạng thái "đang tải".
   • Khi SEED_VERSION tăng, dữ liệu cũ trong localStorage được tự
     di trú (có sao lưu + xác minh, xem Store.migrate).
   • Muốn dựng lại dữ liệu: mở pages/settings.html hoặc gõ
     localStorage.removeItem('calculuslab.db.v1') trong Console.
   ============================================================ */

const STORE_KEY = 'calculuslab.db.v1';
const SEED_VERSION = 5; // tăng khi cấu trúc/dữ liệu SEED thay đổi cần di trú

// Tên chương/bài của SEED phiên bản 1–2 (trước khi điều chỉnh theo tài liệu Word).
// Dùng để nhận diện bản ghi SEED cũ chưa có key khi di trú lên phiên bản mới.
const LEGACY_CHAPTER_TITLES = {
  'chapter.math111.1': 'Giới hạn & liên tục',
  'chapter.math111.2': 'Đạo hàm & ứng dụng',
  'chapter.math111.3': 'Tích phân',
  'chapter.math111.5': 'Chuỗi số',
  'chapter.math122.2': 'Tích phân bội',
  'chapter.math122.ptvp': 'Phương trình vi phân'
};
const LEGACY_LESSON_TITLES = {
  'lesson.math111.1.4': 'Giới hạn hàm số',
  'lesson.math111.1.6': 'Hàm số liên tục',
  'lesson.math111.2.1': 'Định nghĩa đạo hàm',
  'lesson.math111.2.2': 'Quy tắc tính đạo hàm',
  'lesson.math111.2.4': 'Tiếp tuyến & vi phân',
  'lesson.math111.3.3': 'Tích phân xác định',
  'lesson.math111.3.2': 'Tích phân từng phần',
  'lesson.math111.5.2': 'Chuỗi số & tiêu chuẩn hội tụ',
  'lesson.math122.2.1': 'Tích phân hai lớp',
  'lesson.math122.ptvp1': 'Phương trình vi phân cấp 1'
};

// Khung bài học theo tài liệu Word: chỉ có tiêu đề, chương và thứ tự.
// Bài mới ở trạng thái nháp, các trường nội dung để rỗng chờ biên soạn.
function lessonStub(id, key, courseId, chapterId, order, title) {
  return {
    id, key, courseId, chapterId, order, title, status: 'draft',
    hasGraph: false, duration: 0,
    objectives: [], formulas: [], examples: [], commonMistakes: [], exercises: [],
    summary: '', content: []
  };
}

const SEED = {
  seedVersion: SEED_VERSION,

  users: [
    { id: 1, name: 'Phạm Quốc Hưng', email: 'admin@calculuslab.edu.vn', password: '123456', role: 'admin', status: 'active', code: 'ADMIN01', joinedAt: '2025-08-12', lastLogin: '2026-11-30 08:12' },
    { id: 2, name: 'TS. Nguyễn Minh Anh', email: 'teacher@calculuslab.edu.vn', password: '123456', role: 'teacher', status: 'active', code: 'GV0042', joinedAt: '2025-08-15', lastLogin: '2026-11-30 07:45' },
    { id: 3, name: 'Trần Bảo Long', email: 'student@calculuslab.edu.vn', password: '123456', role: 'student', status: 'active', code: '2551100001', joinedAt: '2026-09-05', lastLogin: '2026-11-30 21:03' },
    { id: 4, name: 'Lê Thu Hà', email: 'thuha@student.edu.vn', password: '123456', role: 'student', status: 'active', code: '2551100012', joinedAt: '2026-09-05', lastLogin: '2026-11-29 19:40' },
    { id: 5, name: 'Võ Gia Hân', email: 'giahan@student.edu.vn', password: '123456', role: 'student', status: 'pending', code: '2551100026', joinedAt: '2026-11-28', lastLogin: '—' },
    { id: 6, name: 'Đặng Nhật Nam', email: 'nhatnam@student.edu.vn', password: '123456', role: 'student', status: 'active', code: '2551100033', joinedAt: '2026-09-06', lastLogin: '2026-11-30 16:22' },
    { id: 7, name: 'Bùi Khánh Vy', email: 'khanhvy@student.edu.vn', password: '123456', role: 'student', status: 'pending', code: '2551100047', joinedAt: '2026-11-29', lastLogin: '—' },
    { id: 8, name: 'Hoàng Anh Tuấn', email: 'anhtuan@student.edu.vn', password: '123456', role: 'student', status: 'locked', code: '2551100055', joinedAt: '2026-09-07', lastLogin: '2026-11-10 09:02' },
    { id: 9, name: 'Ngô Thị Mai', email: 'thimai@student.edu.vn', password: '123456', role: 'student', status: 'active', code: '2551100061', joinedAt: '2026-09-08', lastLogin: '2026-11-27 20:10' },
    { id: 10, name: 'ThS. Trần Văn Hòa', email: 'vanhoa@calculuslab.edu.vn', password: '123456', role: 'teacher', status: 'rejected', code: 'GV0051', joinedAt: '2026-11-25', lastLogin: '—' }
  ],

  courses: [
    { id: 1, key: 'course.math111', code: 'MATH111', title: 'Giải tích 1', semester: 'Học kỳ I · 2026–2027', status: 'active', lessonCount: 28, studentCount: 1, description: 'Hàm một biến: giới hạn, liên tục, đạo hàm, tích phân, ứng dụng tích phân và chuỗi. Học liệu có đồ thị tương tác.', chapters: 5, icon: '∫' },
    { id: 2, key: 'course.math122', code: 'MATH122', title: 'Giải tích 2', semester: 'Học kỳ II · 2026–2027', status: 'active', lessonCount: 23, studentCount: 1, description: 'Hàm nhiều biến: đạo hàm riêng, gradient, tích phân bội, tích phân đường – mặt và các định lý Green, Stokes, Gauss.', chapters: 3, icon: '∂' }
  ],

  // 5 chương Giải tích 1 (MATH111) + 3 chương Giải tích 2 (MATH122) theo tài liệu Word.
  // Chương PTVP cũ (id 6) giữ lại ở trạng thái nháp để không hiện với sinh viên.
  chapters: [
    { id: 1, key: 'chapter.math111.1', courseId: 1, title: 'Số thực, hàm số, đồ thị, giới hạn và liên tục', description: 'Chương này xây dựng ngôn ngữ và công cụ nền tảng để nghiên cứu sự biến thiên của hàm số.', order: 1, status: 'published' },
    { id: 2, key: 'chapter.math111.2', courseId: 1, title: 'Đạo hàm và vi phân hàm một biến', description: 'Đạo hàm là công cụ mô tả tốc độ thay đổi, tối ưu hóa và khảo sát đồ thị.', order: 2, status: 'published' },
    { id: 3, key: 'chapter.math111.3', courseId: 1, title: 'Nguyên hàm và tích phân', description: 'Chương này nghiên cứu phép toán ngược của đạo hàm và công cụ tính tổng tích lũy.', order: 3, status: 'published' },
    { id: 7, key: 'chapter.math111.4', courseId: 1, title: 'Ứng dụng tích phân xác định', description: 'Tích phân được dùng để đo diện tích, thể tích, độ dài và diện tích bề mặt.', order: 4, status: 'published' },
    { id: 4, key: 'chapter.math111.5', courseId: 1, title: 'Chuỗi', description: 'Chương cuối giới thiệu tổng vô hạn và cách biểu diễn hàm bằng chuỗi lũy thừa.', order: 5, status: 'published' },
    { id: 8, key: 'chapter.math122.1', courseId: 2, title: 'Không gian ba chiều và hàm nhiều biến', description: 'Chương này mở rộng các khái niệm của Giải tích 1 từ hàm một biến sang hàm nhiều biến và hình học không gian.', order: 1, status: 'published' },
    { id: 5, key: 'chapter.math122.2', courseId: 2, title: 'Tích phân bội', description: 'Tích phân bội mở rộng tích phân một biến để tính toán trên miền phẳng và miền không gian.', order: 2, status: 'published' },
    { id: 9, key: 'chapter.math122.3', courseId: 2, title: 'Tích phân đường và tích phân mặt', description: 'Chương này kết nối tích phân nhiều biến với trường vectơ, công, thông lượng và các định lý Green, Stokes, Gauss.', order: 3, status: 'published' },
    { id: 6, key: 'chapter.math122.ptvp', courseId: 2, title: 'Phương trình vi phân', description: 'Chương cũ trước khi điều chỉnh theo tài liệu, chỉ giữ lại để tham khảo.', order: 4, status: 'draft' }
  ],

  // 51 bài học theo tài liệu Word (28 bài Giải tích 1 + 23 bài Giải tích 2).
  // Thứ tự hiển thị luôn tính theo chapter.order rồi lesson.order, không theo id.
  lessons: [
    /* ----- Giải tích 1 · Chương 1: Số thực, hàm số, đồ thị, giới hạn và liên tục (6 bài) ----- */
    {
      id: 11, key: 'lesson.math111.1.1', courseId: 1, chapterId: 1, order: 1, title: 'Số thực, trục số và mặt phẳng tọa độ', status: 'draft',
      hasGraph: false, duration: 15,
      objectives: [
        'Nhận biết các tập số và quan hệ bao hàm giữa chúng.',
        'Nhận biết khoảng, đoạn, nửa khoảng.',
        'Biểu diễn điểm trên trục số và mặt phẳng tọa độ.'
      ],
      formulas: [
        '$$|x - a|$$',
        '$$m = \\frac{y_2 - y_1}{x_2 - x_1} \\quad (x_1 \\neq x_2)$$',
        '$$y = mx + b$$'
      ],
      examples: [
        {
          problem: 'Giải $|x - 3| < 2$.',
          steps: [
            '$|x - 3| < 2$ tương đương $-2 < x - 3 < 2$.',
            'Cộng $3$ vào ba vế: $1 < x < 5$.'
          ],
          answer: '$1 < x < 5$.'
        }
      ],
      commonMistakes: [
        'Không nhầm dấu ngoặc tròn (không lấy đầu mút) với ngoặc vuông (có lấy đầu mút).'
      ],
      exercises: [
        { prompt: 'Giải $|2x + 1| \\le 5$.', answer: '$-3 \\le x \\le 2$.' },
        { prompt: 'Viết khoảng biểu diễn các số $x$ thỏa $x > -2$ và $x \\le 4$.', answer: '' }
      ],
      summary: 'Tập số thực, khoảng – đoạn – nửa khoảng, khoảng cách trên trục số và tọa độ trên mặt phẳng Oxy.',
      content: [
        { type: 'callout', text: 'Khởi động thực tế: Một ứng dụng giao hàng hiển thị vị trí cửa hàng bằng tọa độ và khoảng cách đến khách hàng.' },
        { type: 'text', text: 'Khám phá vấn đề: Ta cần một cách biểu diễn số, khoảng cách và vị trí để mô tả dữ liệu định lượng trên trục số và mặt phẳng.' },
        { type: 'text', text: 'Mục tiêu học tập: Nhận biết tập số, khoảng và biểu diễn điểm trên trục số/mặt phẳng.' },
        { type: 'text', text: 'Nội dung cốt lõi:' },
        { type: 'text', text: '• Tập số tự nhiên $\\mathbb{N}$, nguyên $\\mathbb{Z}$, hữu tỉ $\\mathbb{Q}$, vô tỉ và thực $\\mathbb{R}$; quan hệ $\\mathbb{N} \\subset \\mathbb{Z} \\subset \\mathbb{Q} \\subset \\mathbb{R}$.' },
        { type: 'text', text: '• Khoảng $(a, b)$, đoạn $[a, b]$, nửa khoảng; giá trị tuyệt đối $|x|$ biểu diễn khoảng cách từ $x$ đến $0$.' },
        { type: 'text', text: '• Mặt phẳng tọa độ gồm trục $Ox$, $Oy$; điểm có tọa độ $(x, y)$. Hệ số góc cho biết độ dốc của đường thẳng.' },
        { type: 'text', text: 'Công thức cần nhớ:' },
        { type: 'text', text: '• $|x - a|$ là khoảng cách từ $x$ đến $a$.' },
        { type: 'text', text: '• Đường thẳng qua hai điểm $(x_1, y_1)$, $(x_2, y_2)$ có hệ số góc:' },
        { type: 'formula', text: '$$m = \\frac{y_2 - y_1}{x_2 - x_1} \\quad (x_1 \\neq x_2)$$' },
        { type: 'text', text: '• Dạng phương trình đường thẳng theo hệ số góc:' },
        { type: 'formula', text: '$$y = mx + b$$' },
        { type: 'text', text: 'Ví dụ minh họa:' },
        { type: 'text', text: 'Ví dụ: Giải $|x - 3| < 2$.' },
        { type: 'text', text: 'Hướng giải: $|x - 3| < 2$ tương đương $-2 < x - 3 < 2$.' },
        { type: 'text', text: 'Kết quả: suy ra $1 < x < 5$.' },
        { type: 'text', text: 'Lỗi thường gặp và cách tránh:' },
        { type: 'text', text: '• Không nhầm dấu ngoặc tròn (không lấy đầu mút) với ngoặc vuông (có lấy đầu mút).' },
        { type: 'text', text: 'Thử thách tư duy: Trên bản đồ ô vuông, hai địa điểm $A(1, 2)$ và $B(5, 5)$. Hãy xác định độ chênh tọa độ và tính khoảng cách $AB$.' },
        { type: 'text', text: 'Tự luyện:' },
        { type: 'text', text: '1. Giải $|2x + 1| \\le 5$.' },
        { type: 'text', text: 'Đáp án câu 1 (theo tài liệu): $-3 \\le x \\le 2$.' },
        { type: 'text', text: '2. Viết khoảng biểu diễn các số $x$ thỏa $x > -2$ và $x \\le 4$.' },
        { type: 'text', text: 'Đáp án câu 2: Tài liệu chưa cung cấp đáp án cho bài này.' },
        { type: 'callout', text: 'Ghi nhớ: Số thực mô tả đại lượng; khoảng biểu diễn miền giá trị; tọa độ xác định vị trí; hệ số góc mô tả độ dốc.' }
      ]
    },
    {
      id: 12, key: 'lesson.math111.1.2', courseId: 1, chapterId: 1, order: 2, title: 'Khái niệm hàm số, miền xác định và tập giá trị', status: 'draft',
      hasGraph: false, duration: 15,
      objectives: [
        'Xác định một hàm số và miền xác định của nó.',
        'Đọc giá trị của hàm số tại một điểm.'
      ],
      formulas: [
        '$$f(x) = \\frac{P(x)}{Q(x)} \\Rightarrow Q(x) \\neq 0$$',
        '$$f(x) = \\sqrt{g(x)} \\Rightarrow g(x) \\ge 0$$',
        '$$f(x) = \\ln g(x) \\Rightarrow g(x) > 0$$'
      ],
      examples: [
        {
          problem: 'Tìm miền xác định của $f(x) = \\frac{\\sqrt{5 - x}}{x - 1}$.',
          steps: [
            'Biểu thức dưới căn bậc hai phải không âm: $5 - x \\ge 0$, tức $x \\le 5$.',
            'Mẫu phải khác $0$: $x - 1 \\neq 0$, tức $x \\neq 1$.',
            'Lấy giao của tất cả điều kiện.'
          ],
          answer: '$D = (-\\infty, 5] \\setminus \\{1\\}$.'
        }
      ],
      commonMistakes: [
        'Phải lấy giao của tất cả điều kiện, không chỉ kiểm tra từng điều kiện riêng lẻ.'
      ],
      exercises: [
        { prompt: 'Tìm miền xác định của $y = \\frac{\\sqrt{x + 2}}{x - 3}$.', answer: '$D = [-2, \\infty) \\setminus \\{3\\}$.' },
        { prompt: 'Xét tính chẵn/lẻ của $f(x) = x^3 - 2x$.', answer: '' }
      ],
      summary: 'Hàm số y = f(x), miền xác định, tập giá trị và điều kiện xác định của biểu thức.',
      content: [
        { type: 'callout', text: 'Khởi động thực tế: Tiền điện phụ thuộc vào lượng điện tiêu thụ; không phải mọi đầu vào đều hợp lệ trong mọi mô hình.' },
        { type: 'text', text: 'Khám phá vấn đề: Xác định đầu vào, đầu ra và điều kiện để công thức có nghĩa trước khi tính toán.' },
        { type: 'text', text: 'Mục tiêu học tập: Xác định một hàm số, miền xác định và cách đọc giá trị hàm.' },
        { type: 'text', text: 'Nội dung cốt lõi:' },
        { type: 'text', text: '• Hàm số $y = f(x)$ gán cho mỗi $x$ thuộc miền xác định đúng một giá trị $y$.' },
        { type: 'text', text: '• Miền xác định là tập giá trị đầu vào hợp lệ; tập giá trị là các kết quả đầu ra.' },
        { type: 'text', text: '• Xét điều kiện mẫu khác $0$, biểu thức dưới căn bậc chẵn không âm, đối số logarit dương.' },
        { type: 'text', text: '• Hàm chẵn thỏa $f(-x) = f(x)$; hàm lẻ thỏa $f(-x) = -f(x)$.' },
        { type: 'text', text: 'Công thức cần nhớ:' },
        { type: 'formula', text: '$$f(x) = \\frac{P(x)}{Q(x)} \\Rightarrow Q(x) \\neq 0$$' },
        { type: 'formula', text: '$$f(x) = \\sqrt{g(x)} \\Rightarrow g(x) \\ge 0$$' },
        { type: 'formula', text: '$$f(x) = \\ln g(x) \\Rightarrow g(x) > 0$$' },
        { type: 'text', text: 'Ví dụ minh họa:' },
        { type: 'text', text: 'Ví dụ: Tìm miền xác định của $f(x) = \\frac{\\sqrt{5 - x}}{x - 1}$.' },
        { type: 'text', text: 'Hướng giải: Điều kiện $5 - x \\ge 0$ (căn bậc hai) và $x - 1 \\neq 0$ (mẫu khác $0$), tức $x \\le 5$ và $x \\neq 1$.' },
        { type: 'text', text: 'Kết quả: $D = (-\\infty, 5] \\setminus \\{1\\}$.' },
        { type: 'text', text: 'Lỗi thường gặp và cách tránh:' },
        { type: 'text', text: '• Phải lấy giao của tất cả điều kiện, không chỉ kiểm tra từng điều kiện riêng lẻ.' },
        { type: 'text', text: 'Thử thách tư duy: Một mô hình chi phí $C(x) = 5000x + 12000$ mô tả chi phí theo số sản phẩm $x$. Nêu biến đầu vào, đầu ra và miền đầu vào phù hợp.' },
        { type: 'text', text: 'Tự luyện:' },
        { type: 'text', text: '1. Tìm miền xác định của $y = \\frac{\\sqrt{x + 2}}{x - 3}$.' },
        { type: 'text', text: 'Đáp án câu 1 (theo tài liệu): $D = [-2, \\infty) \\setminus \\{3\\}$.' },
        { type: 'text', text: '2. Xét tính chẵn/lẻ của $f(x) = x^3 - 2x$.' },
        { type: 'text', text: 'Đáp án câu 2: Tài liệu chưa cung cấp đáp án cho bài này.' },
        { type: 'callout', text: 'Ghi nhớ: Hàm số gán mỗi đầu vào đúng một đầu ra; luôn kiểm tra điều kiện mẫu, căn và logarit.' }
      ]
    },
    {
      id: 13, key: 'lesson.math111.1.3', courseId: 1, chapterId: 1, order: 3, title: 'Các dạng hàm số cơ bản và phép biến đổi đồ thị', status: 'draft',
      hasGraph: false, duration: 18,
      objectives: [
        'Nhận dạng các hàm sơ cấp thường gặp.',
        'Dự đoán hình dạng đồ thị của hàm số.'
      ],
      formulas: [
        '$$y = f(x) + k \\quad (k > 0)$$',
        '$$y = f(x - a) \\quad (a > 0)$$',
        '$$y = -f(x), \\qquad y = f(-x)$$'
      ],
      examples: [
        {
          problem: 'Xét đồ thị $y = (x - 2)^2 + 1$.',
          steps: [
            'Đồ thị cơ sở là parabol $y = x^2$.',
            'Thay $x$ bởi $x - 2$: tịnh tiến sang phải $2$ đơn vị.',
            'Cộng thêm $1$: tịnh tiến lên trên $1$ đơn vị.',
            'Đỉnh parabol mới tại $(2, 1)$.'
          ],
          answer: 'Parabol $y = x^2$ tịnh tiến sang phải $2$ và lên $1$; đỉnh $(2, 1)$.'
        }
      ],
      commonMistakes: [
        'Khi biến đổi đồ thị, phân biệt $f(x - a)$ với $f(x) + a$.'
      ],
      exercises: [
        { prompt: 'Mô tả phép biến đổi từ $y = |x|$ thành $y = -|x + 1| + 2$.', answer: 'Tịnh tiến trái $1$, đối xứng qua $Ox$, lên $2$.' },
        { prompt: 'Tìm giao điểm với trục tọa độ của $y = x^2 - 4$.', answer: '' }
      ],
      summary: 'Các họ hàm sơ cấp thường gặp và phép tịnh tiến, co giãn, đối xứng đồ thị.',
      content: [
        { type: 'callout', text: 'Khởi động thực tế: Đồ thị doanh thu theo sản lượng có thể dịch chuyển khi chi phí cố định hoặc mức giá thay đổi.' },
        { type: 'text', text: 'Khám phá vấn đề: Nhận dạng dạng hàm và xem phép thay đổi tham số làm đồ thị dịch chuyển, co giãn hay đối xứng như thế nào.' },
        { type: 'text', text: 'Mục tiêu học tập: Nhận dạng các hàm sơ cấp thường gặp và dự đoán hình dạng đồ thị.' },
        { type: 'text', text: 'Nội dung cốt lõi:' },
        { type: 'text', text: '• Hàm đa thức, phân thức, lũy thừa, căn, mũ, logarit, lượng giác và hàm từng đoạn.' },
        { type: 'text', text: '• Tịnh tiến ngang/dọc, co giãn và đối xứng đồ thị giúp suy ra đồ thị mới từ đồ thị cơ sở.' },
        { type: 'text', text: '• Đồ thị cho biết miền xác định, tập giá trị, giao trục, khoảng tăng giảm và tính đối xứng.' },
        { type: 'text', text: 'Công thức cần nhớ:' },
        { type: 'text', text: '• Tịnh tiến đồ thị lên trên $k$ đơn vị nếu $k > 0$:' },
        { type: 'formula', text: '$$y = f(x) + k$$' },
        { type: 'text', text: '• Tịnh tiến đồ thị sang phải $a$ đơn vị nếu $a > 0$:' },
        { type: 'formula', text: '$$y = f(x - a)$$' },
        { type: 'text', text: '• Phép đối xứng đồ thị: $y = -f(x)$ đối xứng qua trục $Ox$; $y = f(-x)$ đối xứng qua trục $Oy$:' },
        { type: 'formula', text: '$$y = -f(x), \\qquad y = f(-x)$$' },
        { type: 'text', text: 'Ví dụ minh họa:' },
        { type: 'text', text: 'Ví dụ: Xét đồ thị $y = (x - 2)^2 + 1$.' },
        { type: 'text', text: 'Hướng giải: Đây là parabol $y = x^2$ tịnh tiến sang phải $2$ đơn vị (thay $x$ bởi $x - 2$) và lên trên $1$ đơn vị (cộng thêm $1$).' },
        { type: 'text', text: 'Kết quả: Đồ thị có đỉnh tại $(2, 1)$.' },
        { type: 'text', text: 'Lỗi thường gặp và cách tránh:' },
        { type: 'text', text: '• Khi biến đổi đồ thị, phân biệt $f(x - a)$ với $f(x) + a$.' },
        { type: 'text', text: 'Thử thách tư duy: So sánh $y = x^2$ và $y = (x - 2)^2 + 3$: đỉnh parabol thay đổi ra sao và có thể diễn giải thành dịch chuyển vị trí như thế nào?' },
        { type: 'text', text: 'Tự luyện:' },
        { type: 'text', text: '1. Mô tả phép biến đổi từ $y = |x|$ thành $y = -|x + 1| + 2$.' },
        { type: 'text', text: 'Đáp án câu 1 (theo tài liệu): tịnh tiến trái $1$, đối xứng qua $Ox$, lên $2$.' },
        { type: 'text', text: '2. Tìm giao điểm với trục tọa độ của $y = x^2 - 4$.' },
        { type: 'text', text: 'Đáp án câu 2: Tài liệu chưa cung cấp đáp án cho bài này.' },
        { type: 'callout', text: 'Ghi nhớ: Nhận dạng hàm cơ sở trước; phân biệt biến đổi bên trong $f(x - a)$ với biến đổi bên ngoài $f(x) + a$.' }
      ]
    },
    {
      id: 1, key: 'lesson.math111.1.4', courseId: 1, chapterId: 1, order: 4, title: 'Giới hạn hàm số và giới hạn một phía', status: 'published',
      hasGraph: true, graphFn: 'sin', duration: 18,
      objectives: [
        'Hiểu ý nghĩa giới hạn của hàm số tại một điểm.',
        'Tính giới hạn bằng các quy tắc cơ bản.'
      ],
      formulas: [
        '$$\\lim_{x \\to a} [f(x) \\pm g(x)] = A \\pm B$$',
        '$$\\lim_{x \\to a} f(x)g(x) = AB$$',
        '$$\\lim_{x \\to a} \\frac{f(x)}{g(x)} = \\frac{A}{B} \\quad (B \\neq 0)$$'
      ],
      examples: [
        {
          problem: 'Tính $\\lim_{x \\to 2} \\frac{x^2 - 4}{x - 2}$.',
          steps: [
            'Thay $x = 2$ được dạng vô định $\\frac{0}{0}$.',
            'Phân tích tử: $x^2 - 4 = (x - 2)(x + 2)$.',
            'Với $x \\neq 2$, rút gọn: $\\frac{(x - 2)(x + 2)}{x - 2} = x + 2$.',
            'Lấy giới hạn: $\\lim_{x \\to 2} (x + 2) = 4$.'
          ],
          answer: '$4$.'
        }
      ],
      commonMistakes: [
        'Không thay trực tiếp khi nhận được $\\frac{0}{0}$; đó là dạng vô định chứ không phải kết quả bằng $0$.',
        'Nếu giới hạn trái và phải khác nhau thì giới hạn hai phía không tồn tại.'
      ],
      exercises: [
        { prompt: 'Tính $\\lim_{x \\to 3} \\frac{x^2 - 9}{x - 3}$.', answer: '' },
        { prompt: 'Tính $\\lim_{x \\to 0} \\frac{\\sin 3x}{x}$.', answer: '' }
      ],
      summary: 'Hiểu giới hạn qua đồ thị: khi x tiến gần a thì f(x) tiến về đâu.',
      content: [
        { type: 'text', text: 'Giới hạn mô tả hành vi của hàm số khi biến tiến gần một điểm. Thay vì tính giá trị tại điểm đó, ta quan sát xu hướng.' },
        { type: 'formula', text: 'lim(x→a) f(x) = L' },
        { type: 'text', text: 'Trên đồ thị, nếu hai phía trái và phải của a cùng "hội tụ" về một độ cao L thì giới hạn tồn tại và bằng L.' },
        { type: 'graph' },
        { type: 'callout', text: 'Khởi động thực tế: Khi xe tiến gần vạch dừng, vị trí của xe tiến gần một giá trị dù chưa nhất thiết chạm đúng vạch.' },
        { type: 'text', text: 'Khám phá vấn đề: Mô tả giá trị hàm khi đầu vào tiến sát một điểm, xét riêng hai phía nếu cần.' },
        { type: 'text', text: 'Mục tiêu học tập: Hiểu ý nghĩa giới hạn và tính giới hạn bằng các quy tắc cơ bản.' },
        { type: 'text', text: 'Nội dung cốt lõi:' },
        { type: 'text', text: '• $\\lim_{x \\to a} f(x) = L$ nghĩa là $f(x)$ tiến gần $L$ khi $x$ tiến gần $a$, không nhất thiết $f(a) = L$.' },
        { type: 'text', text: '• Giới hạn trái và phải xét $x$ tiến tới $a$ từ hai phía; giới hạn hai phía tồn tại khi hai giới hạn một phía bằng nhau.' },
        { type: 'text', text: '• Các quy tắc cộng, trừ, nhân, chia giới hạn được dùng khi các giới hạn thành phần tồn tại và mẫu giới hạn khác $0$.' },
        { type: 'text', text: '• Dạng vô định thường gặp: $\\frac{0}{0}$, $\\frac{\\infty}{\\infty}$, $\\infty - \\infty$, $0 \\cdot \\infty$. Cần biến đổi trước khi kết luận.' },
        { type: 'text', text: 'Công thức cần nhớ: giả sử $\\lim_{x \\to a} f(x) = A$ và $\\lim_{x \\to a} g(x) = B$ (các giới hạn thành phần tồn tại). Khi đó:' },
        { type: 'formula', text: '$$\\lim_{x \\to a} [f(x) \\pm g(x)] = A \\pm B$$' },
        { type: 'formula', text: '$$\\lim_{x \\to a} f(x)g(x) = AB$$' },
        { type: 'formula', text: '$$\\lim_{x \\to a} \\frac{f(x)}{g(x)} = \\frac{A}{B} \\quad (B \\neq 0)$$' },
        { type: 'text', text: 'Ví dụ minh họa:' },
        { type: 'text', text: 'Ví dụ: Tính $\\lim_{x \\to 2} \\frac{x^2 - 4}{x - 2}$.' },
        { type: 'text', text: 'Hướng giải: Thay $x = 2$ gặp dạng vô định $\\frac{0}{0}$, nên phân tích $x^2 - 4 = (x - 2)(x + 2)$ và rút gọn với $x \\neq 2$: $\\frac{(x - 2)(x + 2)}{x - 2} = x + 2$.' },
        { type: 'text', text: 'Kết quả: $\\lim_{x \\to 2} \\frac{x^2 - 4}{x - 2} = \\lim_{x \\to 2} (x + 2) = 4$.' },
        { type: 'text', text: 'Lỗi thường gặp và cách tránh:' },
        { type: 'text', text: '• Không thay trực tiếp khi nhận được $\\frac{0}{0}$; đó là dạng vô định chứ không phải kết quả bằng $0$.' },
        { type: 'text', text: '• Nếu giới hạn trái và phải khác nhau thì giới hạn hai phía không tồn tại.' },
        { type: 'text', text: 'Thử thách tư duy: Một hàm mô tả mức phí có thể đổi công thức tại ngưỡng $x = 10$. Vì sao cần xét giới hạn trái và phải tại ngưỡng?' },
        { type: 'text', text: 'Tự luyện:' },
        { type: 'text', text: '1. Tính $\\lim_{x \\to 3} \\frac{x^2 - 9}{x - 3}$.' },
        { type: 'text', text: 'Đáp án câu 1: Tài liệu chưa cung cấp đáp án cho bài này.' },
        { type: 'text', text: '2. Tính $\\lim_{x \\to 0} \\frac{\\sin 3x}{x}$.' },
        { type: 'text', text: 'Đáp án câu 2: Tài liệu chưa cung cấp đáp án cho bài này.' },
        { type: 'callout', text: 'Ghi nhớ: Giới hạn nói về xu hướng khi tiến gần; giới hạn hai phía tồn tại khi hai giới hạn một phía bằng nhau.' }
      ]
    },
    {
      id: 14, key: 'lesson.math111.1.5', courseId: 1, chapterId: 1, order: 5, title: 'Giới hạn tại vô cực và tiệm cận', status: 'draft',
      hasGraph: false, duration: 18,
      objectives: [
        'Tính giới hạn khi biến tiến ra vô cực.',
        'Nhận diện tiệm cận đứng, tiệm cận ngang và tiệm cận xiên.'
      ],
      formulas: [
        '$$\\lim_{x \\to \\pm\\infty} \\frac{P_m(x)}{Q_n(x)} = 0 \\quad (m < n)$$',
        '$$\\lim_{x \\to \\pm\\infty} \\frac{P_m(x)}{Q_n(x)} = \\frac{a_m}{b_n} \\quad (m = n)$$',
        '$$\\lim_{x \\to \\pm\\infty} f(x) = L$$'
      ],
      examples: [
        {
          problem: 'Tìm tiệm cận ngang của $f(x) = \\frac{2x^2 + 1}{x^2 - 3}$.',
          steps: [
            'Bậc tử bằng bậc mẫu: $m = n = 2$.',
            'Giới hạn tại vô cực bằng tỷ số hệ số đầu: $\\frac{2}{1} = 2$.',
            'Đường thẳng $y = 2$ là tiệm cận ngang.'
          ],
          answer: '$y = 2$.'
        }
      ],
      commonMistakes: [
        'Cần xét riêng $x \\to +\\infty$ và $x \\to -\\infty$ nếu biểu thức có căn hoặc trị tuyệt đối.'
      ],
      exercises: [
        { prompt: 'Tìm tiệm cận ngang của $\\frac{3x^2 - 1}{x^2 + 2}$.', answer: '' },
        { prompt: 'Xét tiệm cận đứng của $\\frac{1}{x - 4}$.', answer: '' }
      ],
      summary: 'Giới hạn khi x tiến ra vô cực và các đường tiệm cận đứng, ngang, xiên của đồ thị hàm số.',
      content: [
        { type: 'callout', text: 'Khởi động thực tế: Khi sản lượng tăng rất lớn, chi phí bình quân có thể tiến gần một mức ổn định.' },
        { type: 'text', text: 'Khám phá vấn đề: Khảo sát hành vi dài hạn của hàm và nhận diện đường mà đồ thị tiến gần.' },
        { type: 'text', text: 'Mục tiêu học tập: Tính giới hạn khi biến tiến ra vô cực và nhận diện tiệm cận.' },
        { type: 'text', text: 'Nội dung cốt lõi:' },
        { type: 'text', text: '• Giới hạn tại vô cực mô tả hành vi của hàm khi $|x|$ tăng không giới hạn.' },
        { type: 'text', text: '• Với phân thức hữu tỷ, so sánh bậc tử và mẫu để xét giới hạn tại $\\pm\\infty$.' },
        { type: 'text', text: '• Tiệm cận đứng $x = a$ nếu hàm tiến tới vô cực khi $x$ tiến đến $a$; tiệm cận ngang $y = L$ nếu $\\lim_{x \\to \\pm\\infty} f(x) = L$.' },
        { type: 'text', text: '• Tiệm cận xiên có thể tìm bằng phép chia đa thức hoặc giới hạn $f(x) - (mx + b)$.' },
        { type: 'text', text: 'Công thức cần nhớ:' },
        { type: 'text', text: '• Với phân thức $\\frac{P_m(x)}{Q_n(x)}$ ($m$, $n$ là bậc của tử và mẫu; $a_m$, $b_n$ là hệ số đầu):' },
        { type: 'formula', text: '$$\\lim_{x \\to \\pm\\infty} \\frac{P_m(x)}{Q_n(x)} = 0 \\quad (m < n)$$' },
        { type: 'formula', text: '$$\\lim_{x \\to \\pm\\infty} \\frac{P_m(x)}{Q_n(x)} = \\frac{a_m}{b_n} \\quad (m = n)$$' },
        { type: 'text', text: '• Nếu $m > n$: thường không có giới hạn hữu hạn.' },
        { type: 'text', text: '• Tiệm cận ngang $y = L$ khi:' },
        { type: 'formula', text: '$$\\lim_{x \\to \\pm\\infty} f(x) = L$$' },
        { type: 'text', text: 'Ví dụ minh họa:' },
        { type: 'text', text: 'Ví dụ: Tìm tiệm cận ngang của $f(x) = \\frac{2x^2 + 1}{x^2 - 3}$.' },
        { type: 'text', text: 'Hướng giải: Tử và mẫu đều bậc $2$ ($m = n$), nên giới hạn tại vô cực bằng tỷ số hệ số đầu: $\\frac{2}{1} = 2$.' },
        { type: 'text', text: 'Kết quả: $\\lim_{x \\to \\infty} f(x) = 2$, nên $y = 2$ là tiệm cận ngang.' },
        { type: 'text', text: 'Lỗi thường gặp và cách tránh:' },
        { type: 'text', text: '• Cần xét riêng $x \\to +\\infty$ và $x \\to -\\infty$ nếu biểu thức có căn hoặc trị tuyệt đối.' },
        { type: 'text', text: 'Thử thách tư duy: Nếu chi phí bình quân $C(x)/x$ tiến gần $20$ khi $x$ tăng lớn, hãy diễn giải ý nghĩa của số $20$ trong mô hình.' },
        { type: 'text', text: 'Tự luyện:' },
        { type: 'text', text: '1. Tìm tiệm cận ngang của $\\frac{3x^2 - 1}{x^2 + 2}$.' },
        { type: 'text', text: 'Đáp án câu 1: Tài liệu chưa cung cấp đáp án cho bài này.' },
        { type: 'text', text: '2. Xét tiệm cận đứng của $\\frac{1}{x - 4}$.' },
        { type: 'text', text: 'Đáp án câu 2: Tài liệu chưa cung cấp đáp án cho bài này.' },
        { type: 'callout', text: 'Ghi nhớ: Xét bậc tử và mẫu với phân thức; phân biệt tiệm cận đứng, ngang và xiên.' }
      ]
    },
    {
      id: 2, key: 'lesson.math111.1.6', courseId: 1, chapterId: 1, order: 6, title: 'Hàm liên tục và điểm gián đoạn', status: 'published',
      hasGraph: false, duration: 15,
      objectives: [
        'Kiểm tra tính liên tục tại một điểm.',
        'Kiểm tra tính liên tục trên một khoảng.'
      ],
      formulas: [
        '$$\\lim_{x \\to a} f(x) = f(a)$$'
      ],
      examples: [
        {
          problem: 'Cho $f(x) = \\frac{x^2 - 1}{x - 1}$ với $x \\neq 1$. Rút gọn và xét tính liên tục tại $x = 1$.',
          steps: [
            'Với $x \\neq 1$: $x^2 - 1 = (x - 1)(x + 1)$, nên $f(x) = x + 1$.',
            'Giới hạn tại $1$: $\\lim_{x \\to 1} f(x) = 1 + 1 = 2$.',
            'Nếu đặt $f(1) = 2$ thì $\\lim_{x \\to 1} f(x) = f(1)$.'
          ],
          answer: 'Đặt $f(1) = 2$ thì hàm liên tục tại $x = 1$.'
        }
      ],
      commonMistakes: [
        'Muốn nối hàm từng đoạn liên tục tại điểm ghép, phải cho giới hạn trái = giới hạn phải = giá trị hàm tại điểm đó.'
      ],
      exercises: [
        { prompt: 'Tìm $k$ để hàm số $f(x) = \\begin{cases} kx + 1, & x < 2 \\\\ x^2 - 1, & x \\ge 2 \\end{cases}$ liên tục tại $x = 2$.', answer: '' }
      ],
      summary: 'Ba điều kiện để hàm liên tục tại một điểm và các dạng gián đoạn.',
      content: [
        { type: 'text', text: 'Hàm số liên tục tại a khi f(a) xác định, giới hạn tồn tại và giới hạn bằng f(a).' },
        { type: 'formula', text: 'lim(x→a) f(x) = f(a)' },
        { type: 'callout', text: 'Khởi động thực tế: Quãng đường của một chiếc xe đang chạy biến thiên liên tục theo thời gian trong mô hình chuyển động thông thường.' },
        { type: 'text', text: 'Khám phá vấn đề: Kiểm tra xem giá trị hàm, giới hạn và giá trị tại điểm có khớp nhau hay không.' },
        { type: 'text', text: 'Mục tiêu học tập: Kiểm tra tính liên tục tại một điểm và trên một khoảng.' },
        { type: 'text', text: 'Nội dung cốt lõi:' },
        { type: 'text', text: '• Hàm đa thức liên tục trên $\\mathbb{R}$; phân thức liên tục tại nơi mẫu khác $0$; hàm sơ cấp liên tục trên miền xác định.' },
        { type: 'text', text: '• Gián đoạn có thể khử được, nhảy hoặc vô cực.' },
        { type: 'text', text: '• Định lý giá trị trung gian: hàm liên tục trên $[a, b]$ nhận mọi giá trị nằm giữa $f(a)$ và $f(b)$.' },
        { type: 'text', text: 'Ví dụ minh họa:' },
        { type: 'text', text: 'Ví dụ: Cho $f(x) = \\frac{x^2 - 1}{x - 1}$ với $x \\neq 1$. Rút gọn và xét tính liên tục tại $x = 1$.' },
        { type: 'callout', text: 'Ghi chú biên tập: Ví dụ dùng biểu thức $f(x) = \\frac{x^2 - 1}{x - 1}$; đây là biểu thức đã được hiệu chỉnh để phù hợp với lời giải và mục tiêu minh họa tính liên tục tại $x = 1$. Biểu thức trong tài liệu Word gốc có dấu hiệu sai lệch; biểu thức đang sử dụng là bản hiệu chỉnh về mặt toán học.' },
        { type: 'text', text: 'Hướng giải: Với $x \\neq 1$, rút gọn thành $x + 1$, nên giới hạn tại $1$ bằng $2$.' },
        { type: 'text', text: 'Kết quả: nếu đặt $f(1) = 2$ thì hàm liên tục tại $1$.' },
        { type: 'text', text: 'Lỗi thường gặp và cách tránh:' },
        { type: 'text', text: '• Muốn nối hàm từng đoạn liên tục tại điểm ghép, phải cho giới hạn trái = giới hạn phải = giá trị hàm tại điểm đó.' },
        { type: 'text', text: 'Thử thách tư duy: Một biểu phí đổi bậc tại ngưỡng sử dụng. Điều kiện nào giúp hai công thức ghép không tạo bước nhảy?' },
        { type: 'text', text: 'Tự luyện:' },
        { type: 'text', text: '1. Tìm $k$ để hàm số $f(x) = \\begin{cases} kx + 1, & x < 2 \\\\ x^2 - 1, & x \\ge 2 \\end{cases}$ liên tục tại $x = 2$.' },
        { type: 'text', text: 'Đáp án câu 1: Tài liệu chưa cung cấp đáp án cho bài này.' },
        { type: 'callout', text: 'Ghi nhớ: Liên tục tại $a$ khi $f(a)$ xác định và giới hạn hai phía bằng $f(a)$.' }
      ]
    },

    /* ----- Giải tích 1 · Chương 2: Đạo hàm và vi phân hàm một biến (6 bài) ----- */
    {
      id: 3, key: 'lesson.math111.2.1', courseId: 1, chapterId: 2, order: 1, title: 'Định nghĩa đạo hàm và ý nghĩa hình học', status: 'published',
      hasGraph: true, graphFn: 'quadratic', duration: 22,
      objectives: [], formulas: [], examples: [], commonMistakes: [], exercises: [],
      summary: 'Đạo hàm là giới hạn của tỉ số gia, hình học là hệ số góc tiếp tuyến.',
      content: [
        { type: 'text', text: 'Đạo hàm tại x₀ là tốc độ thay đổi tức thời. Hãy tưởng tượng cát tuyến qua hai điểm trên đồ thị; khi điểm thứ hai tiến sát điểm thứ nhất, cát tuyến trở thành tiếp tuyến.' },
        { type: 'formula', text: "f'(x₀) = lim(Δx→0) [f(x₀+Δx) − f(x₀)] / Δx" },
        { type: 'callout', text: 'Kéo thanh trượt x₀ ở đồ thị bên dưới: tiếp tuyến xoay theo, và hệ số góc k chính là f′(x₀).' },
        { type: 'graph' }
      ]
    },
    {
      id: 4, key: 'lesson.math111.2.2', courseId: 1, chapterId: 2, order: 2, title: 'Các quy tắc đạo hàm cơ bản', status: 'published',
      hasGraph: false, duration: 20,
      objectives: [], formulas: [], examples: [], commonMistakes: [], exercises: [],
      summary: 'Đạo hàm tổng, hiệu, tích, thương và hàm hợp.',
      content: [
        { type: 'formula', text: '(u·v)′ = u′v + uv′' },
        { type: 'formula', text: '(u/v)′ = (u′v − uv′) / v²' },
        { type: 'text', text: 'Quy tắc hàm hợp là công cụ dùng nhiều nhất khi tính đạo hàm của sin(2x), e^(3x)…' }
      ]
    },
    lessonStub(15, 'lesson.math111.2.3', 1, 2, 3, 'Đạo hàm hàm ẩn và hàm lượng giác ngược'),
    {
      id: 5, key: 'lesson.math111.2.4', courseId: 1, chapterId: 2, order: 4, title: 'Vi phân và đạo hàm cấp cao', status: 'draft',
      hasGraph: true, graphFn: 'cubic', duration: 16,
      objectives: [], formulas: [], examples: [], commonMistakes: [], exercises: [],
      summary: 'Phương trình tiếp tuyến và xấp xỉ tuyến tính.',
      content: [
        { type: 'text', text: 'Tiếp tuyến tại x₀ có phương trình y = f(x₀) + f′(x₀)(x − x₀).' }
      ]
    },
    lessonStub(16, 'lesson.math111.2.5', 1, 2, 5, 'Tính đơn điệu, cực trị và khảo sát hàm số'),
    lessonStub(17, 'lesson.math111.2.6', 1, 2, 6, 'Định lý giá trị trung bình và quy tắc L’Hospital'),

    /* ----- Giải tích 1 · Chương 3: Nguyên hàm và tích phân (6 bài) ----- */
    lessonStub(18, 'lesson.math111.3.1', 1, 3, 1, 'Nguyên hàm và bảng nguyên hàm cơ bản'),
    {
      id: 7, key: 'lesson.math111.3.2', courseId: 1, chapterId: 3, order: 2, title: 'Phương pháp đổi biến và từng phần', status: 'published',
      hasGraph: false, duration: 19,
      objectives: [], formulas: [], examples: [], commonMistakes: [], exercises: [],
      summary: 'Công thức ∫udv = uv − ∫vdu và cách chọn u, dv.',
      content: [
        { type: 'formula', text: '∫ u dv = u·v − ∫ v du' }
      ]
    },
    {
      id: 6, key: 'lesson.math111.3.3', courseId: 1, chapterId: 3, order: 3, title: 'Tích phân xác định và tổng Riemann', status: 'published',
      hasGraph: true, graphFn: 'cubic', duration: 24,
      objectives: [], formulas: [], examples: [], commonMistakes: [], exercises: [],
      summary: 'Diện tích dưới đường cong và tổng Riemann.',
      content: [
        { type: 'text', text: 'Tích phân xác định là giới hạn của tổng diện tích các hình chữ nhật khi số hình tăng lên vô hạn.' },
        { type: 'formula', text: '∫ₐᵇ f(x) dx = lim(n→∞) Σ f(xᵢ)·Δx' },
        { type: 'graph' }
      ]
    },
    lessonStub(19, 'lesson.math111.3.4', 1, 3, 4, 'Định lý cơ bản của giải tích'),
    lessonStub(20, 'lesson.math111.3.5', 1, 3, 5, 'Tích phân lượng giác và phân thức hữu tỷ'),
    lessonStub(21, 'lesson.math111.3.6', 1, 3, 6, 'Tích phân suy rộng'),

    /* ----- Giải tích 1 · Chương 4: Ứng dụng tích phân xác định (5 bài) ----- */
    lessonStub(22, 'lesson.math111.4.1', 1, 7, 1, 'Đường cong tham số'),
    lessonStub(23, 'lesson.math111.4.2', 1, 7, 2, 'Tọa độ cực'),
    lessonStub(24, 'lesson.math111.4.3', 1, 7, 3, 'Diện tích hình phẳng'),
    lessonStub(25, 'lesson.math111.4.4', 1, 7, 4, 'Thể tích vật thể'),
    lessonStub(26, 'lesson.math111.4.5', 1, 7, 5, 'Độ dài đường cong và diện tích mặt tròn xoay'),

    /* ----- Giải tích 1 · Chương 5: Chuỗi (5 bài) ----- */
    lessonStub(27, 'lesson.math111.5.1', 1, 4, 1, 'Chuỗi số và điều kiện cần hội tụ'),
    {
      id: 8, key: 'lesson.math111.5.2', courseId: 1, chapterId: 4, order: 2, title: 'Chuỗi p và các tiêu chuẩn so sánh', status: 'draft',
      hasGraph: false, duration: 21,
      objectives: [], formulas: [], examples: [], commonMistakes: [], exercises: [],
      summary: 'Chuỗi p, chuỗi hình học và các tiêu chuẩn so sánh.',
      content: [
        { type: 'formula', text: 'Σ 1/nᵖ hội tụ khi p > 1' }
      ]
    },
    lessonStub(28, 'lesson.math111.5.3', 1, 4, 3, 'Chuỗi đan dấu và hội tụ tuyệt đối'),
    lessonStub(29, 'lesson.math111.5.4', 1, 4, 4, 'Chuỗi lũy thừa và khoảng hội tụ'),
    lessonStub(30, 'lesson.math111.5.5', 1, 4, 5, 'Chuỗi Taylor, Maclaurin và xấp xỉ'),

    /* ----- Giải tích 2 · Chương 1: Không gian ba chiều và hàm nhiều biến (8 bài) ----- */
    lessonStub(31, 'lesson.math122.1.1', 2, 8, 1, 'Vectơ và hình học không gian ba chiều'),
    lessonStub(32, 'lesson.math122.1.2', 2, 8, 2, 'Mặt cong, hàm vectơ và hệ tọa độ'),
    lessonStub(33, 'lesson.math122.1.3', 2, 8, 3, 'Hàm nhiều biến, miền xác định và mặt mức'),
    lessonStub(34, 'lesson.math122.1.4', 2, 8, 4, 'Giới hạn và tính liên tục của hàm nhiều biến'),
    lessonStub(35, 'lesson.math122.1.5', 2, 8, 5, 'Đạo hàm riêng và vi phân toàn phần'),
    lessonStub(36, 'lesson.math122.1.6', 2, 8, 6, 'Đạo hàm hàm hợp, hàm ẩn và đạo hàm theo hướng'),
    lessonStub(37, 'lesson.math122.1.7', 2, 8, 7, 'Gradient và ứng dụng hình học'),
    lessonStub(38, 'lesson.math122.1.8', 2, 8, 8, 'Cực trị tự do và cực trị có điều kiện'),

    /* ----- Giải tích 2 · Chương 2: Tích phân bội (6 bài) ----- */
    {
      id: 9, key: 'lesson.math122.2.1', courseId: 2, chapterId: 5, order: 1, title: 'Tích phân kép và ý nghĩa hình học', status: 'published',
      hasGraph: false, duration: 26,
      objectives: [], formulas: [], examples: [], commonMistakes: [], exercises: [],
      summary: 'Đổi thứ tự lấy tích phân, toạ độ cực.', content: []
    },
    lessonStub(39, 'lesson.math122.2.2', 2, 5, 2, 'Tích phân lặp trên miền chữ nhật và miền tổng quát'),
    lessonStub(40, 'lesson.math122.2.3', 2, 5, 3, 'Đổi biến trong tích phân kép và tọa độ cực'),
    lessonStub(41, 'lesson.math122.2.4', 2, 5, 4, 'Ứng dụng tích phân kép'),
    lessonStub(42, 'lesson.math122.2.5', 2, 5, 5, 'Tích phân ba lớp và tọa độ trụ/cầu'),
    lessonStub(43, 'lesson.math122.2.6', 2, 5, 6, 'Ứng dụng tích phân ba lớp'),

    /* ----- Giải tích 2 · Chương 3: Tích phân đường và tích phân mặt (9 bài) ----- */
    lessonStub(44, 'lesson.math122.3.1', 2, 9, 1, 'Đường cong tham số và tích phân đường loại một'),
    lessonStub(45, 'lesson.math122.3.2', 2, 9, 2, 'Tích phân đường trong trường vectơ và công'),
    lessonStub(46, 'lesson.math122.3.3', 2, 9, 3, 'Trường bảo toàn và định lý cơ bản của tích phân đường'),
    lessonStub(47, 'lesson.math122.3.4', 2, 9, 4, 'Định lý Green'),
    lessonStub(48, 'lesson.math122.3.5', 2, 9, 5, 'Mặt tham số và tích phân mặt loại một'),
    lessonStub(49, 'lesson.math122.3.6', 2, 9, 6, 'Tích phân mặt loại hai và thông lượng'),
    lessonStub(50, 'lesson.math122.3.7', 2, 9, 7, 'Định lý Stokes'),
    lessonStub(51, 'lesson.math122.3.8', 2, 9, 8, 'Định lý Gauss (phân kỳ)'),
    lessonStub(52, 'lesson.math122.3.9', 2, 9, 9, 'Tổng hợp lý thuyết trường vectơ'),

    /* ----- Chương PTVP cũ: giữ lại ở trạng thái nháp, không nằm trong 51 bài học ----- */
    {
      id: 10, key: 'lesson.math122.ptvp1', courseId: 2, chapterId: 6, order: 1, title: 'Phương trình vi phân cấp 1', status: 'draft',
      hasGraph: false, duration: 23,
      objectives: [], formulas: [], examples: [], commonMistakes: [], exercises: [],
      summary: 'Tách biến, tuyến tính cấp 1.', content: []
    }
  ],

  assignments: [
    { id: 1, key: 'assignment.seed.1', lessonId: 1, courseId: 1, title: 'Bài tập giới hạn', type: 'trac_nghiem', difficulty: 'trung_binh', dueDate: '2026-12-10', status: 'open', questionIds: [1, 5], submissions: 26 },
    { id: 2, key: 'assignment.seed.2', lessonId: 3, courseId: 1, title: 'Đạo hàm cơ bản', type: 'tu_luan', difficulty: 'de', dueDate: '2026-12-05', status: 'open', questionIds: [2, 3], submissions: 22 },
    { id: 3, key: 'assignment.seed.3', lessonId: 6, courseId: 1, title: 'Tích phân xác định', type: 'trac_nghiem', difficulty: 'kho', dueDate: '2026-12-18', status: 'open', questionIds: [4, 7], submissions: 9 },
    { id: 4, key: 'assignment.seed.4', lessonId: 7, courseId: 1, title: 'Tích phân từng phần', type: 'tu_luan', difficulty: 'kho', dueDate: '2026-12-20', status: 'draft', questionIds: [7], submissions: 0 },
    { id: 5, key: 'assignment.seed.5', lessonId: 4, courseId: 1, title: 'Quy tắc đạo hàm', type: 'trac_nghiem', difficulty: 'de', dueDate: '2026-11-15', status: 'closed', questionIds: [3, 6], submissions: 30 }
  ],

  exams: [
    { id: 1, key: 'exam.seed.1', courseId: 1, title: 'Kiểm tra giữa kỳ – Giải tích 1', duration: 15, questionIds: [1, 2, 3, 4, 5], status: 'open', openAt: '10/12/2026 08:00' },
    { id: 2, key: 'exam.seed.2', courseId: 1, title: 'Ôn tập chương 2', duration: 10, questionIds: [2, 6], status: 'closed', openAt: '20/11/2026 08:00' }
  ],

  questions: [
    {
      id: 1, key: 'question.seed.1', courseId: 1, chapterId: 1, lessonId: 1, status: 'published',
      topic: 'Giới hạn', type: 'trac_nghiem', difficulty: 'trung_binh',
      content: 'Tính lim(x→2) (x² − 4)/(x − 2).',
      options: ['0', '2', '4', 'Không tồn tại'], answer: 2,
      explanation: '(x²−4)/(x−2) = x+2 với x≠2, nên giới hạn bằng 2+2 = 4.'
    },
    {
      id: 2, key: 'question.seed.2', courseId: 1, chapterId: 2, lessonId: 3, status: 'published',
      topic: 'Đạo hàm', type: 'trac_nghiem', difficulty: 'de',
      content: 'Cho f(x) = x³ − 3x. Giá trị f′(1) bằng:',
      options: ['−3', '0', '3', '6'], answer: 1,
      explanation: 'f′(x) = 3x² − 3 ⇒ f′(1) = 3 − 3 = 0.'
    },
    {
      id: 3, key: 'question.seed.3', courseId: 1, chapterId: 2, lessonId: 3, status: 'published',
      topic: 'Đạo hàm', type: 'trac_nghiem', difficulty: 'de',
      content: 'Đạo hàm của sin x là:',
      options: ['−sin x', 'cos x', '−cos x', 'tan x'], answer: 1,
      explanation: '(sin x)′ = cos x.'
    },
    {
      id: 4, key: 'question.seed.4', courseId: 1, chapterId: 3, lessonId: 6, status: 'published',
      topic: 'Tích phân', type: 'trac_nghiem', difficulty: 'trung_binh',
      content: 'Tính ∫₀¹ 2x dx.',
      options: ['0', '0.5', '1', '2'], answer: 2,
      explanation: 'Nguyên hàm của 2x là x², nên tích phân bằng 1² − 0² = 1.'
    },
    {
      id: 5, key: 'question.seed.5', courseId: 1, chapterId: 1, lessonId: 1, status: 'published',
      topic: 'Giới hạn', type: 'trac_nghiem', difficulty: 'kho',
      content: 'Tính lim(x→0) (sin x)/x.',
      options: ['0', '1', 'π', 'Không tồn tại'], answer: 1,
      explanation: 'Đây là giới hạn cơ bản lim(sin x)/x = 1 khi x→0.'
    },
    {
      id: 6, key: 'question.seed.6', courseId: 1, chapterId: 2, lessonId: 4, status: 'published',
      topic: 'Đạo hàm', type: 'trac_nghiem', difficulty: 'trung_binh',
      content: 'Đạo hàm của f(x) = e^(2x) là:',
      options: ['e^(2x)', '2e^(2x)', 'e^x', '2x·e^(2x)'], answer: 1,
      explanation: 'Theo quy tắc hàm hợp: (e^(2x))′ = 2e^(2x).'
    },
    {
      id: 7, key: 'question.seed.7', courseId: 1, chapterId: 3, lessonId: 7, status: 'published',
      topic: 'Tích phân', type: 'tu_luan', difficulty: 'kho',
      content: 'Tính ∫ x·eˣ dx bằng phương pháp tích phân từng phần.',
      options: [], answer: 'e^x(x-1)+C',
      explanation: 'Đặt u = x, dv = eˣdx ⇒ du = dx, v = eˣ. Kết quả eˣ(x − 1) + C.'
    },
    {
      id: 8, key: 'question.seed.8', courseId: 1, chapterId: 4, lessonId: 8, status: 'published',
      topic: 'Chuỗi số', type: 'trac_nghiem', difficulty: 'trung_binh',
      content: 'Chuỗi Σ 1/n² (n từ 1 đến ∞):',
      options: ['Phân kỳ', 'Hội tụ', 'Bằng 1', 'Bằng 0'], answer: 1,
      explanation: 'Chuỗi p hội tụ khi p > 1; ở đây p = 2 nên chuỗi hội tụ.'
    }
  ],

  solutions: {
    7: {
      problem: 'Tính I = ∫ x·eˣ dx',
      steps: [
        { title: 'Chọn u và dv', text: 'Theo quy tắc LIATE, chọn phần đa thức làm u để khi đạo hàm trở nên đơn giản hơn.', formula: 'u = x ,  dv = eˣ dx' },
        { title: 'Tính du và v', text: 'Đạo hàm u và nguyên hàm dv.', formula: 'du = dx ,  v = eˣ' },
        { title: 'Áp dụng công thức từng phần', text: 'Thay vào ∫u dv = uv − ∫v du.', formula: 'I = x·eˣ − ∫ eˣ dx' },
        { title: 'Tính tích phân còn lại', text: 'Nguyên hàm của eˣ là eˣ.', formula: 'I = x·eˣ − eˣ + C' },
        { title: 'Rút gọn & kết luận', text: 'Đặt eˣ làm nhân tử chung và kiểm tra bằng cách đạo hàm lại.', formula: 'I = eˣ(x − 1) + C' }
      ]
    },
    1: {
      problem: 'Tính L = lim(x→2) (x² − 4)/(x − 2)',
      steps: [
        { title: 'Thay trực tiếp', text: 'Thay x = 2 ta được 0/0 — dạng vô định, cần biến đổi.', formula: '(4 − 4)/(2 − 2) = 0/0' },
        { title: 'Phân tích tử thức', text: 'Dùng hằng đẳng thức hiệu hai bình phương.', formula: 'x² − 4 = (x − 2)(x + 2)' },
        { title: 'Rút gọn', text: 'Với x ≠ 2, chia cả tử và mẫu cho (x − 2).', formula: '(x − 2)(x + 2)/(x − 2) = x + 2' },
        { title: 'Lấy giới hạn', text: 'Hàm rút gọn liên tục tại x = 2 nên thay trực tiếp.', formula: 'L = 2 + 2 = 4' }
      ]
    },
    4: {
      problem: 'Tính J = ∫₀¹ 2x dx',
      steps: [
        { title: 'Tìm nguyên hàm', text: 'Nguyên hàm của 2x là x².', formula: 'F(x) = x²' },
        { title: 'Áp dụng Newton–Leibniz', text: 'Tích phân bằng F(b) − F(a).', formula: 'J = F(1) − F(0)' },
        { title: 'Tính giá trị', text: 'Thay số và kết luận.', formula: 'J = 1 − 0 = 1' }
      ]
    }
  },

  submissions: [
    { id: 1, studentId: 3, studentName: 'Trần Bảo Long', assignmentId: 2, assignmentTitle: 'Đạo hàm cơ bản', submittedAt: '2026-11-20 21:14', score: 8, status: 'graded', answer: 'f(x) = x³ − 3x ⇒ f′(x) = 3x² − 3. Tại x = 1: f′(1) = 0.', comment: 'Trình bày tốt, thiếu bước kết luận ý nghĩa hình học.' },
    { id: 2, studentId: 3, studentName: 'Trần Bảo Long', assignmentId: 1, assignmentTitle: 'Bài tập giới hạn', submittedAt: '2026-11-12 19:02', score: 6.5, status: 'graded', answer: 'Câu 1: 4. Câu 5: 1.', comment: 'Sai một câu do nhầm dạng vô định.' },
    { id: 3, studentId: 3, studentName: 'Trần Bảo Long', assignmentId: 3, assignmentTitle: 'Tích phân xác định', submittedAt: '2026-11-28 20:40', score: null, status: 'pending', answer: 'Đã nộp bài làm tay dạng ảnh (bai-lam.jpg).', comment: '' },
    { id: 4, studentId: 4, studentName: 'Lê Thu Hà', assignmentId: 2, assignmentTitle: 'Đạo hàm cơ bản', submittedAt: '2026-11-21 08:30', score: null, status: 'pending', answer: 'f′(x) = 3x² − 3, f′(1) = 0.', comment: '' },
    { id: 5, studentId: 5, studentName: 'Võ Gia Hân', assignmentId: 2, assignmentTitle: 'Đạo hàm cơ bản', submittedAt: '2026-11-22 14:05', score: null, status: 'pending', answer: 'Em chưa chắc phần quy tắc hàm hợp, nhờ thầy xem giúp ạ.', comment: '' },
    { id: 6, studentId: 6, studentName: 'Đặng Nhật Nam', assignmentId: 1, assignmentTitle: 'Bài tập giới hạn', submittedAt: '2026-11-11 22:18', score: 9, status: 'graded', answer: 'Câu 1: 4. Câu 5: 1. Giải thích rõ dạng 0/0.', comment: 'Rất tốt.' },
    { id: 7, studentId: 3, studentName: 'Trần Bảo Long', assignmentId: 5, assignmentTitle: 'Quy tắc đạo hàm', submittedAt: '2026-11-09 18:44', score: 9.5, status: 'graded', answer: 'cos x, 2e^(2x).', comment: 'Chính xác.' },
    { id: 8, studentId: 3, studentName: 'Trần Bảo Long', assignmentTitle: 'Kiểm tra giữa kỳ', assignmentId: 1, submittedAt: '2026-11-05 09:15', score: 7, status: 'graded', answer: 'Bài kiểm tra 15 phút.', comment: 'Cần cải thiện tốc độ.' },
    { id: 9, studentId: 6, studentName: 'Đặng Nhật Nam', assignmentId: 2, assignmentTitle: 'Đạo hàm cơ bản', submittedAt: '2026-11-30 10:12', score: null, status: 'pending', answer: 'f′(x) = 3x² − 3; f′(1) = 0; tiếp tuyến y = 0.', comment: '' },
    { id: 10, studentId: 4, studentName: 'Lê Thu Hà', assignmentId: 3, assignmentTitle: 'Tích phân xác định', submittedAt: '2026-11-27 21:30', score: 4, status: 'graded', answer: 'Đáp án chọn B, C.', comment: 'Sai câu 7 — chưa nắm tích phân từng phần.' }
  ],

  students: [
    { id: 3, name: 'Trần Bảo Long', code: '2551100001', className: '01', progress: 68, avg: 7.6, lastActive: '30/11/2026 21:03', weak: false },
    { id: 4, name: 'Lê Thu Hà', code: '2551100012', className: '01', progress: 54, avg: 6.4, lastActive: '29/11/2026 19:40', weak: false },
    { id: 6, name: 'Đặng Nhật Nam', code: '2551100033', className: '02', progress: 81, avg: 8.3, lastActive: '30/11/2026 16:22', weak: false },
    { id: 9, name: 'Ngô Thị Mai', code: '2551100061', className: '02', progress: 22, avg: 4.1, lastActive: '27/11/2026 20:10', weak: true },
    { id: 5, name: 'Võ Gia Hân', code: '2551100026', className: '01', progress: 12, avg: 3.5, lastActive: '28/11/2026 14:05', weak: true },
    { id: 8, name: 'Hoàng Anh Tuấn', code: '2551100055', className: '02', progress: 35, avg: 5.2, lastActive: '10/11/2026 09:02', weak: true }
  ],

  flashcards: [
    { id: 1, key: 'flashcard.seed.1', courseId: 1, chapterId: 2, lessonId: 4, status: 'published', tag: 'Đạo hàm', front: '(xⁿ)′ = ?', back: 'n·x^(n−1)', example: 'Ví dụ: (x⁵)′ = 5x⁴' },
    { id: 2, key: 'flashcard.seed.2', courseId: 1, chapterId: 2, lessonId: 4, status: 'published', tag: 'Đạo hàm', front: '(sin x)′ = ?', back: 'cos x', example: 'Hàm hợp: (sin 3x)′ = 3cos 3x' },
    { id: 3, key: 'flashcard.seed.3', courseId: 1, chapterId: 2, lessonId: 4, status: 'published', tag: 'Đạo hàm', front: '(eˣ)′ = ?', back: 'eˣ', example: 'Tổng quát: (e^u)′ = u′·e^u' },
    { id: 4, key: 'flashcard.seed.4', courseId: 1, chapterId: 2, lessonId: 4, status: 'published', tag: 'Đạo hàm', front: 'Quy tắc tích: (u·v)′ = ?', back: 'u′v + uv′', example: '(x·sin x)′ = sin x + x cos x' },
    { id: 5, key: 'flashcard.seed.5', courseId: 1, chapterId: 3, lessonId: 6, status: 'published', tag: 'Tích phân', front: '∫ xⁿ dx = ? (n ≠ −1)', back: 'x^(n+1)/(n+1) + C', example: '∫ x² dx = x³/3 + C' },
    { id: 6, key: 'flashcard.seed.6', courseId: 1, chapterId: 3, lessonId: 6, status: 'published', tag: 'Tích phân', front: '∫ (1/x) dx = ?', back: 'ln|x| + C', example: 'Nhớ dấu giá trị tuyệt đối.' },
    { id: 7, key: 'flashcard.seed.7', courseId: 1, chapterId: 3, lessonId: 7, status: 'published', tag: 'Tích phân', front: 'Công thức từng phần', back: '∫u dv = uv − ∫v du', example: '∫x·eˣdx = eˣ(x−1) + C' },
    { id: 8, key: 'flashcard.seed.8', courseId: 1, chapterId: 1, lessonId: 1, status: 'published', tag: 'Giới hạn', front: 'lim(sin x)/x khi x→0', back: '1', example: 'Dùng để tính lim(tan x)/x.' },
    { id: 9, key: 'flashcard.seed.9', courseId: 1, chapterId: 1, lessonId: 1, status: 'published', tag: 'Giới hạn', front: 'lim(1 + 1/n)ⁿ khi n→∞', back: 'e ≈ 2,718', example: 'Cơ sở định nghĩa số e.' },
    { id: 10, key: 'flashcard.seed.10', courseId: 1, chapterId: 4, lessonId: 8, status: 'published', tag: 'Chuỗi', front: 'Σ 1/nᵖ hội tụ khi nào?', back: 'p > 1', example: 'Σ1/n phân kỳ (p = 1), Σ1/n² hội tụ.' }
  ],

  notifications: [
    { id: 1, type: 'assignment', title: 'Bài tập mới: Tích phân xác định', text: 'TS. Nguyễn Minh Anh vừa giao bài tập, hạn nộp 18/12/2026.', time: '2 giờ trước', read: false, role: 'student' },
    { id: 2, type: 'grading', title: 'Bài nộp đã được chấm', text: 'Bài "Đạo hàm cơ bản" của bạn được 8.0 điểm kèm nhận xét.', time: '1 ngày trước', read: false, role: 'student' },
    { id: 3, type: 'system', title: 'Bảo trì hệ thống', text: 'Hệ thống bảo trì 23:00–23:30 ngày 05/12/2026.', time: '2 ngày trước', read: true, role: 'all' },
    { id: 4, type: 'submission', title: '3 bài nộp mới cần chấm', text: 'Lớp 01 vừa nộp bài "Đạo hàm cơ bản".', time: '30 phút trước', read: false, role: 'teacher' },
    { id: 5, type: 'user', title: '2 tài khoản chờ duyệt', text: 'Võ Gia Hân và Bùi Khánh Vy đăng ký tài khoản sinh viên.', time: '4 giờ trước', read: false, role: 'admin' },
    { id: 6, type: 'system', title: 'Sao lưu dữ liệu thành công', text: 'Bản sao lưu tự động lúc 02:00 hôm nay.', time: '9 giờ trước', read: true, role: 'admin' }
  ],

  activities: [
    { icon: 'user', text: 'Võ Gia Hân đăng ký tài khoản sinh viên', time: '10 phút trước' },
    { icon: 'check', text: 'TS. Nguyễn Minh Anh chấm 3 bài tập', time: '35 phút trước' },
    { icon: 'book', text: 'Bài giảng "Tích phân xác định" được xuất bản', time: '2 giờ trước' },
    { icon: 'clip', text: 'Đặng Nhật Nam nộp bài "Đạo hàm cơ bản"', time: '3 giờ trước' },
    { icon: 'alert', text: 'Ngô Thị Mai bị gắn nhãn cần hỗ trợ', time: '5 giờ trước' }
  ],

  weeklyActivity: { labels: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], lessons: [18, 24, 21, 30, 27, 12, 9], submissions: [12, 18, 15, 22, 19, 8, 6] },

  gallery: [
    { id: 1, title: 'f(x) = sin x', desc: 'Quan sát tiếp tuyến chạy dọc đường cong.', fn: 'sin', topic: 'Lượng giác' },
    { id: 2, title: 'f(x) = x²', desc: 'Parabol — đạo hàm tuyến tính theo x.', fn: 'quadratic', topic: 'Đa thức' },
    { id: 3, title: 'f(x) = x³ − 3x', desc: 'Hai điểm cực trị, tiếp tuyến nằm ngang.', fn: 'cubic', topic: 'Đa thức' },
    { id: 4, title: 'f(x) = eˣ', desc: 'Hàm mũ — đạo hàm bằng chính nó.', fn: 'exp', topic: 'Hàm mũ' }
  ]
};

/* ---------- Di trú dữ liệu localStorage ---------- */

// Nhận các bản ghi SEED đang có trong dữ liệu người dùng: gắn key ổn định rồi
// gọi apply(row, seedRow) để bổ sung/đổi trường. Bản ghi người dùng tự thêm
// không có key nên không bao giờ bị đụng tới.
// legacyTitles (tùy chọn): bảng { key: 'tên cũ' } giúp nhận diện bản ghi cũ
// khi tiêu đề trong SEED đã đổi so với phiên bản trước.
function adoptSeedRows(list, seedList, invariantField, apply, legacyTitles) {
  if (!Array.isArray(list)) return;
  seedList.forEach((seedRow) => {
    // Ưu tiên tìm theo key
    let row = list.find((x) => x.key === seedRow.key);
    if (!row && legacyTitles) {
      // Chương/bài cũ chưa có key: chỉ nhận đúng bản ghi đã tồn tại từ phiên bản trước (tên cũ)
      const oldValue = legacyTitles[seedRow.key];
      if (oldValue != null) {
        row = list.find((x) => x.id === seedRow.id && !x.key && x[invariantField] === oldValue);
      }
    } else if (!row) {
      // Dữ liệu cũ chưa có key thì nhận theo id + trường đặc trưng
      row = list.find((x) => x.id === seedRow.id && !x.key && x[invariantField] === seedRow[invariantField]);
    }
    if (!row) return;
    row.key = seedRow.key;
    if (apply) apply(row, seedRow);
  });
}

// Cấp id cho bản ghi SEED mới: dùng id mong muốn nếu còn trống,
// nếu người dùng đã tạo bản ghi khác chiếm id đó thì lấy id lớn nhất + 1
function allocateId(list, wantedId) {
  if (!list.some((x) => x.id === wantedId)) return wantedId;
  let max = 0;
  list.forEach((x) => { if (typeof x.id === 'number' && x.id > max) max = x.id; });
  return max + 1;
}

// Chuẩn hóa tiêu đề chương/bài SEED theo tài liệu mới: chỉ đổi khi tiêu đề hiện tại
// vẫn đúng là tiêu đề SEED cũ (chưa bị sửa) hoặc đang trống; tiêu đề người dùng đã sửa thì giữ nguyên.
function updateSeedTitle(row, seedRow, legacyTitles) {
  const oldTitle = legacyTitles[seedRow.key];
  if (row.title == null || (oldTitle != null && row.title === oldTitle)) {
    row.title = seedRow.title;
  }
}

// Di trú phiên bản 1 → 2: đổi mã môn, ẩn bài/chương PTVP, thêm trường mới cho câu hỏi, flashcard, bài giảng
function migrateV1ToV2(db) {
  // Bổ sung collection còn thiếu (chỉ thêm khi chưa có, không ghi đè dữ liệu đang có)
  Object.keys(SEED).forEach((name) => {
    if (Array.isArray(SEED[name]) && !Array.isArray(db[name])) {
      db[name] = JSON.parse(JSON.stringify(SEED[name]));
    }
  });
  if (!db.solutions || typeof db.solutions !== 'object') db.solutions = JSON.parse(JSON.stringify(SEED.solutions));
  if (!db.weeklyActivity || typeof db.weeklyActivity !== 'object') db.weeklyActivity = JSON.parse(JSON.stringify(SEED.weeklyActivity));

  // Khóa học: đổi mã MAT101/MAT102 → MATH111/MATH122
  adoptSeedRows(db.courses, SEED.courses, 'title', (row, seedRow) => {
    row.code = seedRow.code;
  });

  // Chương: bổ sung trạng thái (chương PTVP là "draft" để ẩn khỏi sinh viên)
  adoptSeedRows(db.chapters, SEED.chapters, 'title', (row, seedRow) => {
    if (row.status == null) row.status = seedRow.status;
  }, LEGACY_CHAPTER_TITLES);

  // Bài giảng: thêm 5 trường nội dung mới, bài PTVP chuyển nháp
  adoptSeedRows(db.lessons, SEED.lessons, 'title', (row, seedRow) => {
    ['objectives', 'formulas', 'examples', 'commonMistakes', 'exercises'].forEach((field) => {
      // Chỉ điền mảng rỗng khi trường còn thiếu (null/undefined); giữ nguyên mọi giá trị đã có
      if (row[field] == null) row[field] = [];
    });
    if (seedRow.key === 'lesson.math122.ptvp1') row.status = 'draft';
  }, LEGACY_LESSON_TITLES);

  // Câu hỏi & flashcard: gán môn/chương/bài và trạng thái.
  // Chỉ gán liên kết khi bản ghi đích còn tồn tại (người dùng có thể đã xóa bài).
  const fillLinks = (row, seedRow) => {
    if (row.courseId == null && db.courses.some((x) => x.id === seedRow.courseId)) row.courseId = seedRow.courseId;
    if (row.chapterId == null && db.chapters.some((x) => x.id === seedRow.chapterId)) row.chapterId = seedRow.chapterId;
    if (row.lessonId == null && db.lessons.some((x) => x.id === seedRow.lessonId)) row.lessonId = seedRow.lessonId;
    if (row.status == null) row.status = seedRow.status; // bản ghi cũ hiển thị như trước (published)
  };
  adoptSeedRows(db.questions, SEED.questions, 'content', fillLinks);
  adoptSeedRows(db.flashcards, SEED.flashcards, 'front', fillLinks);

  // Bài tập & đề kiểm tra: chỉ gắn key
  adoptSeedRows(db.assignments, SEED.assignments, 'title');
  adoptSeedRows(db.exams, SEED.exams, 'title');
}

// Di trú phiên bản 2 → 3: dựng cấu trúc 2 môn (5 + 3 chương) và 51 bài học theo tài liệu Word.
// • Bản ghi SEED đã có: cập nhật trường cấu trúc (chương, thứ tự), giữ nguyên id,
//   nội dung, trạng thái và các trường khác. Tiêu đề chỉ đổi khi vẫn là tiêu đề SEED cũ
//   (chưa bị người dùng sửa); tiêu đề đã sửa được giữ nguyên.
// • Bản ghi SEED còn thiếu (chương/bài mới): thêm vào với id còn trống.
// • Bản ghi người dùng tự tạo không có key nên không bị đụng tới.
function migrateV2ToV3(db) {
  // Bổ sung collection còn thiếu (chỉ thêm khi chưa có, không ghi đè dữ liệu đang có)
  Object.keys(SEED).forEach((name) => {
    if (Array.isArray(SEED[name]) && !Array.isArray(db[name])) {
      db[name] = JSON.parse(JSON.stringify(SEED[name]));
    }
  });

  // Khóa học: cập nhật mô tả và số chương/bài theo cấu trúc mới
  adoptSeedRows(db.courses, SEED.courses, 'title', (row, seedRow) => {
    row.description = seedRow.description;
    row.lessonCount = seedRow.lessonCount;
    row.chapters = seedRow.chapters;
  });

  // Chương: giữ id cũ (1, 2, 3, 4, 5, 6), thêm chương mới id 7, 8, 9.
  // chapterIdMap ghi lại id trong SEED → id thực tế (có thể đổi nếu id mong muốn bị chiếm).
  const chapterIdMap = {};
  SEED.chapters.forEach((seedRow) => {
    let row = db.chapters.find((x) => x.key === seedRow.key);
    if (!row) {
      // Chương cũ chưa có key: chỉ nhận đúng chương đã tồn tại từ phiên bản trước (tên cũ)
      const oldTitle = LEGACY_CHAPTER_TITLES[seedRow.key];
      if (oldTitle != null) {
        row = db.chapters.find((x) => x.id === seedRow.id && !x.key && x.title === oldTitle);
      }
    }
    if (row) {
      row.key = seedRow.key;
      row.courseId = seedRow.courseId;
      updateSeedTitle(row, seedRow, LEGACY_CHAPTER_TITLES);
      if (row.description == null) row.description = seedRow.description;
      row.order = seedRow.order;
      if (seedRow.status === 'draft') row.status = 'draft'; // chương PTVP luôn ở trạng thái nháp
      else if (row.status == null) row.status = seedRow.status;
    } else {
      row = JSON.parse(JSON.stringify(seedRow));
      row.id = allocateId(db.chapters, seedRow.id);
      db.chapters.push(row);
    }
    chapterIdMap[seedRow.id] = row.id;
  });

  // Bài học: giữ id cũ của 10 bài sẵn có (trong đó bài PTVP vẫn nháp),
  // thêm 41 bài mới dạng khung nháp.
  SEED.lessons.forEach((seedRow) => {
    let row = db.lessons.find((x) => x.key === seedRow.key);
    if (!row) {
      // Bài cũ chưa có key: chỉ nhận đúng bài đã tồn tại từ phiên bản trước (tên cũ)
      const oldTitle = LEGACY_LESSON_TITLES[seedRow.key];
      if (oldTitle != null) {
        row = db.lessons.find((x) => x.id === seedRow.id && !x.key && x.title === oldTitle);
      }
    }
    if (row) {
      row.key = seedRow.key;
      row.courseId = seedRow.courseId;
      row.chapterId = chapterIdMap[seedRow.chapterId];
      updateSeedTitle(row, seedRow, LEGACY_LESSON_TITLES);
      row.order = seedRow.order;
      // Chỉ điền mảng rỗng khi trường còn thiếu (null/undefined); giữ nguyên mọi giá trị đã có
      ['objectives', 'formulas', 'examples', 'commonMistakes', 'exercises'].forEach((field) => {
        if (row[field] == null) row[field] = [];
      });
      if (seedRow.key === 'lesson.math122.ptvp1') row.status = 'draft';
      else if (row.status == null) row.status = seedRow.status;
    } else {
      row = JSON.parse(JSON.stringify(seedRow));
      row.id = allocateId(db.lessons, seedRow.id);
      row.chapterId = chapterIdMap[seedRow.chapterId];
      row.status = 'draft'; // bài SEED bị thiếu được thêm lại dạng nháp để giảng viên rà soát
      db.lessons.push(row);
    }
  });
}

// Số khối content đã có từ phiên bản 3 của hai bài đã xuất bản (1.4, 1.6).
// Các khối từ vị trí này trở đi trong SEED là phần nối thêm, chỉ bổ sung khối chưa có.
const V3_CONTENT_BLOCKS = {
  'lesson.math111.1.4': 4,
  'lesson.math111.1.6': 2
};

// Di trú phiên bản 3 → 4: bổ sung nội dung Chương 1 Giải tích 1 (6 bài) theo tài liệu Word.
// • Chỉ điền trường còn thiếu/trống; không ghi đè nội dung giảng viên đã chỉnh sửa.
// • Bài đã xuất bản (1.4, 1.6): giữ nguyên các khối content cũ, chỉ nối thêm khối mới chưa có.
// • Không đổi id, key, courseId, chapterId, order, status; bài nháp vẫn nháp.
// • Chạy lại nhiều lần không tạo nội dung trùng lặp.
function migrateV3ToV4(db) {
  if (!Array.isArray(db.lessons)) return;
  // Chỉ 6 bài Chương 1 Giải tích 1 (nhận theo key ổn định)
  const ch1Lessons = SEED.lessons.filter((l) => l.key.indexOf('lesson.math111.1.') === 0);
  adoptSeedRows(db.lessons, ch1Lessons, 'title', (row, seedRow) => {
    // 5 trường nội dung có cấu trúc: chỉ điền khi còn thiếu hoặc đang rỗng
    ['objectives', 'formulas', 'examples', 'commonMistakes', 'exercises'].forEach((field) => {
      if (!Array.isArray(row[field]) || row[field].length === 0) {
        row[field] = JSON.parse(JSON.stringify(seedRow[field]));
      }
    });
    if (row.summary == null || row.summary === '') row.summary = seedRow.summary;
    if (!row.duration) row.duration = seedRow.duration;

    // Nội dung bài giảng: giữ nguyên mọi khối đã có, chỉ thêm phần còn thiếu
    if (!Array.isArray(row.content)) row.content = [];
    if (row.content.length === 0) {
      row.content = JSON.parse(JSON.stringify(seedRow.content));
      return;
    }
    const oldCount = V3_CONTENT_BLOCKS[seedRow.key] || 0;
    seedRow.content.slice(oldCount).forEach((block) => {
      const sig = JSON.stringify(block);
      if (!row.content.some((b) => JSON.stringify(b) === sig)) row.content.push(JSON.parse(sig));
    });
  });
}

// Tiền tố của ghi chú biên tập thêm cho bài 1.6 ở phiên bản 5.
// Dùng tiền tố để nhận biết ghi chú kể cả khi giảng viên đã sửa lời trong ghi chú.
const V4_NOTE_PREFIX = 'Ghi chú biên tập:';

// Di trú phiên bản 4 → 5: thêm ghi chú biên tập về biểu thức ví dụ của bài 1.6
// (lesson.math111.1.6) nếu bài chưa có ghi chú. Chỉ chèn một khối mới ngay sau khối
// "Ví dụ:" (không tìm thấy thì thêm vào cuối), không sửa/xoá khối nào đã có;
// chạy lại nhiều lần không thêm trùng.
function migrateV4ToV5(db) {
  if (!Array.isArray(db.lessons)) return;
  const seedRow = SEED.lessons.find((l) => l.key === 'lesson.math111.1.6');
  if (!seedRow) return;
  const note = seedRow.content.find((b) => b.type === 'callout' && b.text.indexOf(V4_NOTE_PREFIX) === 0);
  if (!note) return;
  db.lessons
    .filter((l) => l && l.key === 'lesson.math111.1.6')
    .forEach((row) => {
      if (!Array.isArray(row.content)) row.content = [];
      const hadNote = row.content.some((b) => b && typeof b.text === 'string' && b.text.indexOf(V4_NOTE_PREFIX) === 0);
      if (hadNote) return;
      const anchorIdx = row.content.findIndex((b) => b && b.type === 'text' && typeof b.text === 'string' && b.text.indexOf('Ví dụ:') === 0);
      const copy = JSON.parse(JSON.stringify(note));
      if (anchorIdx >= 0) row.content.splice(anchorIdx + 1, 0, copy);
      else row.content.push(copy);
    });
}

// Kiểm tra dữ liệu sau di trú. Trả về '' nếu hợp lệ, ngược lại là mô tả lỗi.
function validateDb(db) {
  // Mọi collection phải là mảng
  const arrays = ['users', 'courses', 'chapters', 'lessons', 'assignments', 'exams', 'questions', 'submissions', 'students', 'flashcards', 'notifications', 'activities', 'gallery'];
  for (const name of arrays) {
    if (!Array.isArray(db[name])) return `thiếu danh sách ${name}`;
  }
  // Id không được trùng (riêng "activities" là nhật ký nên không có id)
  const idLists = ['users', 'courses', 'chapters', 'lessons', 'assignments', 'exams', 'questions', 'submissions', 'students', 'flashcards', 'notifications', 'gallery'];
  for (const name of idLists) {
    const ids = new Set();
    for (const row of db[name]) {
      if (typeof row.id !== 'number' || ids.has(row.id)) return `id trùng hoặc không hợp lệ trong ${name}`;
      ids.add(row.id);
    }
  }
  if (Number(db.seedVersion) !== SEED_VERSION) return 'sai phiên bản dữ liệu';

  // key của bản ghi SEED không được trùng trong cùng một collection
  for (const name of ['courses', 'chapters', 'lessons', 'assignments', 'exams', 'questions', 'flashcards']) {
    const keys = new Set();
    for (const row of db[name]) {
      if (!row.key) continue;
      if (keys.has(row.key)) return `key bị trùng (${row.key}) trong ${name}`;
      keys.add(row.key);
    }
  }

  // Liên kết môn/chương/bài của câu hỏi & flashcard (nếu có) phải trỏ tới bản ghi tồn tại
  const targets = { courseId: 'courses', chapterId: 'chapters', lessonId: 'lessons' };
  for (const name of ['questions', 'flashcards']) {
    for (const row of db[name]) {
      for (const field of ['courseId', 'chapterId', 'lessonId']) {
        const id = row[field];
        if (id != null && !db[targets[field]].some((x) => x.id === id)) {
          return `${name} ${row.id} trỏ tới ${field} = ${id} không tồn tại`;
        }
      }
    }
  }
  return '';
}

/* ---------- Kho lưu trữ localStorage ---------- */
const Store = {
  // Thông báo của lần xử lý dữ liệu gần nhất: lỗi di trú hoặc việc dựng lại từ SEED (rỗng nếu không có gì)
  migrationError: '',
  // Hàm callback do main.js gán để hiển thị thông báo cho người dùng
  onNotice: null,

  load() {
    let raw = null;
    let readFailed = false;
    try {
      raw = localStorage.getItem(STORE_KEY);
    } catch (e) {
      readFailed = true;
      console.warn('Không đọc được localStorage.', e);
    }
    // Không đọc được dữ liệu: báo lỗi, không ghi đè lên dữ liệu gốc
    if (readFailed) {
      const msg = 'Không đọc được dữ liệu trong trình duyệt. Dữ liệu chưa bị thay đổi, vui lòng thử tải lại trang.';
      this.migrationError = msg;
      this.notify();
      throw new Error(msg);
    }

    if (raw) {
      let db = null;
      let parsed = true;
      try {
        db = JSON.parse(raw);
      } catch (e) {
        parsed = false;
      }
      // JSON hỏng hoặc không phải object hợp lệ (null, mảng, chuỗi, số...):
      // chỉ được dựng lại SEED sau khi sao lưu nguyên văn thành công
      if (!parsed || !db || typeof db !== 'object' || Array.isArray(db)) {
        return this.rebuildFresh(raw);
      }
      const version = Number(db.seedVersion) || 1;
      // Dữ liệu cũ hơn SEED hiện tại → di trú an toàn (sao lưu + xác minh)
      if (version < SEED_VERSION) return this.migrate(raw, db);
      return db;
    }

    // Lần đầu sử dụng (chưa có dữ liệu): tạo mới từ SEED
    const fresh = JSON.parse(JSON.stringify(SEED));
    localStorage.setItem(STORE_KEY, JSON.stringify(fresh));
    return fresh;
  },

  // Dữ liệu local hỏng: luôn sao lưu nguyên văn trước.
  // Chỉ dựng lại SEED khi bản sao lưu đã ghi và đọc lại xác minh thành công;
  // nếu không sao lưu được thì giữ nguyên dữ liệu gốc và báo lỗi.
  rebuildFresh(raw) {
    const backupKey = this.backupRaw(raw, 'corrupt');
    if (!backupKey) {
      const msg = 'Dữ liệu local bị hỏng và chưa tạo được bản sao lưu an toàn nên chưa dựng lại từ SEED. Dữ liệu gốc được giữ nguyên.';
      this.migrationError = msg;
      console.warn('[CalculusLab] ' + msg);
      this.notify();
      throw new Error(msg);
    }
    const fresh = JSON.parse(JSON.stringify(SEED));
    const freshText = JSON.stringify(fresh);
    try {
      localStorage.setItem(STORE_KEY, freshText);
      if (localStorage.getItem(STORE_KEY) !== freshText) throw new Error('đọc lại không khớp');
    } catch (e) {
      const msg = `Dữ liệu local bị hỏng, đã sao lưu bản gốc tại "${backupKey}" nhưng chưa xác minh được dữ liệu mới (${e.message}). Vui lòng tải lại trang.`;
      this.migrationError = msg;
      console.warn('[CalculusLab] ' + msg);
      this.notify();
      throw new Error(msg);
    }
    this.migrationError = `Dữ liệu local bị hỏng nên đã được dựng lại từ SEED. Bản gốc được lưu trong bản sao lưu "${backupKey}".`;
    console.warn('[CalculusLab] ' + this.migrationError);
    this.notify();
    return fresh;
  },

  // Khóa sao lưu chưa dùng: calculuslab.db.v1.backup.<tag>-<seq> (không bao giờ ghi đè bản cũ)
  nextBackupKey(tag) {
    for (let seq = 1; seq <= 99; seq++) {
      const key = `${STORE_KEY}.backup.${tag}-${seq}`;
      if (localStorage.getItem(key) === null) return key;
    }
    return null;
  },

  // Sao lưu nguyên văn dữ liệu và đọc lại kiểm tra.
  // Trả về tên khóa backup nếu chắc chắn đã lưu, ngược lại trả về null.
  backupRaw(raw, tag) {
    try {
      const key = this.nextBackupKey(tag);
      if (!key) return null;
      localStorage.setItem(key, raw);
      return localStorage.getItem(key) === raw ? key : null;
    } catch (e) {
      console.warn('Không tạo được bản sao lưu dữ liệu.', e);
      return null;
    }
  },

  // Gọi hàm hiển thị thông báo (nếu main.js đã gán) khi có lỗi/thông báo về dữ liệu
  notify() {
    if (this.migrationError && typeof this.onNotice === 'function') this.onNotice(this.migrationError);
  },

  // Dừng di trú: giữ nguyên dữ liệu cũ trong bộ nhớ và ghi lại thông báo lỗi rõ ràng
  abortMigration(oldDb, message) {
    this.migrationError = message;
    console.warn('[CalculusLab] Chưa thể di trú dữ liệu: ' + message + ' Dữ liệu cũ được giữ nguyên.');
    this.notify();
    return oldDb;
  },

  // Di trú dữ liệu cũ lên phiên bản SEED hiện tại.
  // Chỉ trả về dữ liệu mới khi đã ghi xong VÀ đọc lại xác minh thành công.
  migrate(raw, oldDb) {
    const fromVersion = Number(oldDb.seedVersion) || 1;
    this.migrationError = '';

    // 1. Sao lưu dữ liệu gốc trước khi thay đổi (khóa ghi rõ phiên bản nguồn)
    if (!this.backupRaw(raw, `from-v${fromVersion}`)) {
      return this.abortMigration(oldDb, 'Không tạo được bản sao lưu trước khi di trú.');
    }

    // 2. Di trú trên bản sao, không sửa dữ liệu gốc trong bộ nhớ
    let next = null;
    try {
      next = JSON.parse(JSON.stringify(oldDb));
      if (fromVersion < 2) migrateV1ToV2(next);
      if (fromVersion < 3) migrateV2ToV3(next);
      if (fromVersion < 4) migrateV3ToV4(next);
      if (fromVersion < 5) migrateV4ToV5(next);
      next.seedVersion = SEED_VERSION;
    } catch (e) {
      return this.abortMigration(oldDb, 'Lỗi khi xử lý dữ liệu: ' + e.message);
    }

    // 3. Kiểm tra dữ liệu mới trước khi ghi
    const problem = validateDb(next);
    if (problem) return this.abortMigration(oldDb, 'Dữ liệu sau di trú không hợp lệ (' + problem + ').');

    // 4. Ghi rồi đọc lại xác minh
    let nextText = '';
    let saved = false;
    try {
      nextText = JSON.stringify(next);
      localStorage.setItem(STORE_KEY, nextText);
      const readBack = localStorage.getItem(STORE_KEY);
      saved = readBack === nextText && validateDb(JSON.parse(readBack)) === '';
    } catch (e) {
      saved = false;
    }
    if (saved) return next;

    // 5. Ghi/xác minh thất bại: thử khôi phục nguyên văn dữ liệu gốc
    let restored = false;
    try {
      localStorage.setItem(STORE_KEY, raw);
      restored = localStorage.getItem(STORE_KEY) === raw;
    } catch (e) {
      restored = false;
    }
    if (restored) {
      return this.abortMigration(oldDb, 'Không ghi được dữ liệu mới nên đã khôi phục dữ liệu cũ (bản sao lưu vẫn còn).');
    }
    // Không khôi phục được: ném lỗi để trang hiển thị UI.error, không dùng dữ liệu chưa xác minh
    throw new Error('Không thể cập nhật dữ liệu lên phiên bản mới và cũng không khôi phục được dữ liệu cũ. Vui lòng tải lại trang.');
  },

  save(db) {
    localStorage.setItem(STORE_KEY, JSON.stringify(db));
  },

  reset() {
    localStorage.removeItem(STORE_KEY);
    return this.load();
  }
};

/* ---------- Giả lập trạng thái rỗng / lỗi qua URL ---------- */
const Demo = {
  state() {
    const v = new URLSearchParams(location.search).get('state');
    return v === 'empty' || v === 'error' ? v : '';
  }
};
