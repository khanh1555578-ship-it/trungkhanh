/* Phần dùng chung cho mọi trang: giỏ hàng, đầu trang, chân trang. */

const money = (n) => n.toLocaleString("vi-VN") + "đ";
const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const findDish = (id) => MENU.find((d) => d.id === id);
const dishPicture = (d) => d.image
  ? `<img src="${esc(d.image)}" alt="${esc(d.name)}" loading="lazy">`
  : dishArt(d.id);

/* ---------- Lưu trữ trên trình duyệt ---------- */
const store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* trình duyệt chặn lưu trữ */ }
  }
};

/* ---------- Giỏ hàng: { "com-tam": 2, ... } ---------- */
const MAX_QTY = 50;
const Cart = {
  items: {},
  load() {
    const raw = store.get("tkf-cart", {});
    this.items = {};
    // Bỏ qua món không còn bán hoặc số lượng không hợp lệ
    for (const d of MENU) {
      const q = Number(raw[d.id]);
      if (Number.isInteger(q) && q > 0) this.items[d.id] = Math.min(q, MAX_QTY);
    }
  },
  qty(id) { return this.items[id] || 0; },
  set(id, q) {
    if (q <= 0) delete this.items[id];
    else this.items[id] = Math.min(q, MAX_QTY);
    store.set("tkf-cart", this.items);
    this.changed();
  },
  clear() { this.items = {}; store.set("tkf-cart", {}); this.changed(); },
  lines() {
    return Object.entries(this.items).map(([id, qty]) => ({ dish: findDish(id), qty }));
  },
  count() { return this.lines().reduce((s, l) => s + l.qty, 0); },
  subtotal() { return this.lines().reduce((s, l) => s + l.qty * l.dish.price, 0); },
  changed() { document.dispatchEvent(new CustomEvent("cart")); }
};
Cart.load();
// Mở nhiều tab: giỏ hàng luôn khớp nhau
window.addEventListener("storage", (e) => {
  if (e.key === "tkf-cart") { Cart.load(); Cart.changed(); }
});

/* ---------- Đơn đã đặt ---------- */
const ORDER_STATUS = {
  new: "Chưa gửi quán",
  sent: "Chờ quán xác nhận",
  confirmed: "Quán đã xác nhận",
  done: "Đã nhận hàng",
  cancelled: "Đã hủy"
};
// Đơn lưu từ trước khi có trạng thái được coi là chưa gửi
const statusOf = (o) => Object.hasOwn(ORDER_STATUS, o.status) ? o.status : "new";
const MAX_ORDERS = 100;
const Orders = {
  all() { return store.get("tkf-orders", []); },
  add(order) { store.set("tkf-orders", [order, ...this.all()].slice(0, MAX_ORDERS)); },
  setStatus(code, status) {
    store.set("tkf-orders", this.all().map((o) => o.code === code ? { ...o, status } : o));
  }
};

const orderText = (o) => [
  `ĐƠN ${o.code} – ${SHOP.name}`,
  ...o.lines.map((l) => `${l.qty} x ${l.name}: ${money(l.price * l.qty)}`),
  `Phí giao: ${money(o.ship)}`,
  `Tổng: ${money(o.total)}`,
  `Thanh toán: ${o.pay === "bank" ? "chuyển khoản" : "tiền mặt"}`,
  `Người nhận: ${o.name}, ${o.phone}`,
  o.delivery ? `Giao đến: ${o.address}` : "Khách đến lấy tại quán",
  o.note && `Ghi chú: ${o.note}`
].filter(Boolean).join("\n");

const bankText = (o) =>
  `Chuyển ${money(o.total)} tới ${SHOP.bank.name}, số ${SHOP.bank.number}, chủ tài khoản ${SHOP.bank.owner}. Nội dung: ${o.code}`;

async function copyOrder(o, textEl, statusEl) {
  try {
    await navigator.clipboard.writeText(orderText(o));
    statusEl.textContent = "Đã sao chép. Mở Zalo rồi dán vào khung chat.";
  } catch {
    textEl.hidden = false;
    getSelection().selectAllChildren(textEl);
    statusEl.textContent = "Trình duyệt chặn sao chép. Nội dung đã được bôi đen, nhấn Ctrl+C để chép.";
  }
}

/* ---------- Giờ mở cửa ---------- */
function isOpen(now = new Date()) {
  const mins = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const cur = now.getHours() * 60 + now.getMinutes();
  return cur >= mins(SHOP.open) && cur < mins(SHOP.close);
}

/* ---------- Nút tăng giảm số lượng ---------- */
const stepper = (d, qty) => `
  <div class="stepper" role="group" aria-label="Số lượng ${esc(d.name)}">
    <button type="button" data-step="-1" data-id="${d.id}" aria-label="Bớt một ${esc(d.name)}">−</button>
    <output>${qty}</output>
    <button type="button" data-step="1" data-id="${d.id}" aria-label="Thêm một ${esc(d.name)}" ${qty >= MAX_QTY ? "disabled" : ""}>+</button>
  </div>`;

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-step]");
  if (!btn) return;
  const { id, step } = btn.dataset;
  Cart.set(id, Cart.qty(id) + Number(step));
  // Giao diện vừa vẽ lại: trả con trỏ bàn phím về đúng nút
  const same = document.querySelector(`[data-id="${id}"][data-step="${step}"]`)
    || document.querySelector(`[data-id="${id}"][data-step]`);
  if (same) same.focus({ preventScroll: true });
});

/* ---------- Đầu trang và chân trang ---------- */
(function layout() {
  const page = document.body.dataset.page;
  const link = (href, id, label) =>
    `<a href="${href}" ${page === id ? 'aria-current="page"' : ""}>${label}</a>`;

  document.querySelector("#header").innerHTML = `
    <div class="wrap header-row">
      <a class="logo" href="index.html">Trung Khanh <span>Food</span></a>
      <nav aria-label="Menu chính">
        ${link("index.html", "home", "Trang chủ")}
        ${link("don-hang.html", "orders", "Đơn đã đặt")}
        ${link("lien-he.html", "contact", "Liên hệ")}
        ${link("gioi-thieu.html", "about", "Giới thiệu")}
        <a href="gioi-thieu.html#chinh-sach">Chính sách</a>
      </nav>
      <a class="cart-link" href="gio-hang.html" ${page === "cart" ? 'aria-current="page"' : ""}>
        Giỏ hàng <b id="cart-count"></b>
      </a>
    </div>`;

  document.querySelector("#footer").innerHTML = `
    <div class="wrap footer-row">
      <div>
        <p class="logo">Trung Khanh <span>Food</span></p>
        <p>${esc(SHOP.address)}</p>
      </div>
      <div>
        <p><a href="tel:${SHOP.phone.replace(/\s/g, "")}">${esc(SHOP.phone)}</a></p>
        <p>Mở cửa ${SHOP.open} – ${SHOP.close} mỗi ngày</p>
      </div>
      <div>
        <p><a href="don-hang.html">Đơn đã đặt</a></p>
        <p><a href="lien-he.html">Thông tin quán và liên hệ</a></p>
        <p><a href="gioi-thieu.html#chinh-sach">Chính sách giao hàng, đổi trả</a></p>
      </div>
    </div>`;

  const badge = document.querySelector("#cart-count");
  const paint = () => {
    const n = Cart.count();
    badge.textContent = n;
    badge.setAttribute("aria-label", n + " món");
  };
  document.addEventListener("cart", paint);
  paint();

  // Điền thông tin quán vào các chỗ có data-shop="..."
  const values = {
    ...SHOP,
    hours: `${SHOP.open} – ${SHOP.close}`,
    shipFee: money(SHOP.shipFee),
    freeShipFrom: money(SHOP.freeShipFrom)
  };
  document.querySelectorAll("[data-shop]").forEach((el) => {
    el.textContent = values[el.dataset.shop];
  });
  const hrefs = {
    tel: "tel:" + SHOP.phone.replace(/\s/g, ""),
    zalo: "https://zalo.me/" + SHOP.zalo,
    mail: "mailto:" + SHOP.email,
    map: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(SHOP.address)
  };
  document.querySelectorAll("[data-href]").forEach((el) => { el.href = hrefs[el.dataset.href]; });
  document.querySelectorAll("[data-open-status]").forEach((el) => {
    el.textContent = isOpen() ? "Đang mở cửa" : "Đang đóng cửa";
    el.classList.toggle("is-open", isOpen());
  });
})();
