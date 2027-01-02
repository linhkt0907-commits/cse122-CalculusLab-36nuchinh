/* ============================================================
   CalculusLab – Lớp API giả lập
   Nạp sau js/data.js (dùng Store, Demo toàn cục) và trước js/main.js.
   Api.* hoạt động giống gọi API thật: trả Promise + có độ trễ,
   nên trang hiển thị được trạng thái "đang tải".
   ============================================================ */
const Api = {
  _delay(ms = 320) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  },

  async list(name) {
    await this._delay();
    const demo = Demo.state();
    if (demo === 'error') throw new Error('Không kết nối được máy chủ dữ liệu. Vui lòng thử lại.');
    if (demo === 'empty') return [];
    return Store.load()[name] || [];
  },

  async get(name, id) {
    await this._delay(200);
    const row = (Store.load()[name] || []).find((x) => x.id === Number(id));
    return row || null;
  },

  async add(name, item) {
    await this._delay(260);
    const db = Store.load();
    const list = db[name] || [];
    const nextId = list.reduce((m, x) => Math.max(m, x.id), 0) + 1;
    const row = { id: nextId, ...item };
    list.unshift(row);
    db[name] = list;
    Store.save(db);
    return row;
  },

  async update(name, id, patch) {
    await this._delay(240);
    const db = Store.load();
    const list = db[name] || [];
    const i = list.findIndex((x) => x.id === Number(id));
    if (i === -1) throw new Error('Không tìm thấy bản ghi cần cập nhật.');
    list[i] = { ...list[i], ...patch };
    db[name] = list;
    Store.save(db);
    return list[i];
  },

  async remove(name, id) {
    await this._delay(200);
    const db = Store.load();
    db[name] = (db[name] || []).filter((x) => x.id !== Number(id));
    Store.save(db);
    return true;
  }
};
