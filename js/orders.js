/* Trang đơn đã đặt: danh sách đơn, trạng thái, thông tin đơn và khách hàng. */
(() => {
  const $ = (s) => document.querySelector(s);
  const list = $("#order-list");
  const search = $("#order-search");
  const filters = $("#order-filters");
  const openCodes = new Set();
  let filter = "all";

  // Nút chuyển sang bước tiếp theo của từng trạng thái
  const NEXT = {
    new: { to: "sent", label: "Tôi đã gửi đơn cho quán" },
    sent: { to: "confirmed", label: "Quán đã xác nhận" },
    confirmed: { to: "done", label: "Tôi đã nhận hàng" }
  };
  const HINTS = {
    new: "Quán chưa nhận được đơn này. Sao chép đơn rồi gửi qua Zalo cho quán.",
    sent: "Quán sẽ gọi cho bạn để xác nhận đơn.",
    confirmed: "Quán đã nhận đơn và đang chuẩn bị."
  };

  const digits = (s) => s.replace(/\D/g, "");
  const row = (label, value) => value ? `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>` : "";

  function matches(o) {
    if (filter !== "all" && statusOf(o) !== filter) return false;
    const q = search.value.trim().toLowerCase();
    if (!q) return true;
    const isPhone = /^[\d\s.+-]+$/.test(q) && digits(q);
    return `${o.code} ${o.name}`.toLowerCase().includes(q)
      || Boolean(isPhone && digits(o.phone).includes(digits(q)));
  }

  function card(o) {
    const status = statusOf(o);
    const next = NEXT[status];
    const count = o.lines.reduce((s, l) => s + l.qty, 0);
    const subtotal = o.lines.reduce((s, l) => s + l.qty * l.price, 0);
    const code = esc(o.code);
    return `
      <details class="order" data-code="${code}" ${openCodes.has(o.code) ? "open" : ""}>
        <summary>
          <span class="order-id"><strong>${code}</strong><span>${esc(o.time)}</span></span>
          <span class="badge badge-${status}">${ORDER_STATUS[status]}</span>
          <span class="order-total"><strong>${money(o.total)}</strong><span>${count} món</span></span>
        </summary>
        <div class="order-body">
          ${HINTS[status] ? `<p class="notice">${HINTS[status]}</p>` : ""}
          <div class="order-cols">
            <section>
              <h2>Thông tin đơn hàng</h2>
              <ul class="order-lines">${o.lines.map((l) => `
                <li><span>${l.qty} x ${esc(l.name)}</span><span>${money(l.price * l.qty)}</span></li>`).join("")}
              </ul>
              <dl class="order-sum">
                <div><dt>Tiền món</dt><dd>${money(subtotal)}</dd></div>
                <div><dt>Phí giao hàng</dt><dd>${o.ship ? money(o.ship) : "Miễn phí"}</dd></div>
                <div class="total"><dt>Tổng cộng</dt><dd>${money(o.total)}</dd></div>
              </dl>
            </section>
            <section>
              <h2>Thông tin khách hàng</h2>
              <dl class="order-info">
                ${row("Người nhận", o.name)}
                ${row("Số điện thoại", o.phone)}
                ${row("Cách nhận", o.delivery ? "Giao tận nơi" : "Đến lấy tại quán")}
                ${row("Địa chỉ giao", o.address)}
                ${row("Thanh toán", o.pay === "bank" ? "Chuyển khoản" : "Tiền mặt")}
                ${row("Ghi chú", o.note)}
              </dl>
            </section>
          </div>
          ${next && o.pay === "bank" ? `<p class="notice">${esc(bankText(o))}</p>` : ""}
          ${next ? `
          <div class="actions">
            <button type="button" class="btn btn-small" data-act="next">${next.label}</button>
            ${status === "new" ? `
            <button type="button" class="btn btn-ghost btn-small" data-act="copy">Sao chép đơn</button>
            <a class="btn btn-ghost btn-small" href="https://zalo.me/${esc(SHOP.zalo)}" target="_blank" rel="noopener">Mở Zalo của quán</a>` : ""}
            <button type="button" class="link-btn" data-act="cancel">Hủy đơn</button>
          </div>
          <p class="hint" data-copy-status aria-live="polite"></p>
          <pre class="ticket" data-copy-text hidden></pre>` : ""}
        </div>
      </details>`;
  }

  function render() {
    const orders = Orders.all();
    $("#orders-empty").hidden = orders.length > 0;
    $("#orders-view").hidden = !orders.length;

    filters.innerHTML = [["all", "Tất cả"], ...Object.entries(ORDER_STATUS)].map(([id, name]) => {
      const n = id === "all" ? orders.length : orders.filter((o) => statusOf(o) === id).length;
      return n || id === filter
        ? `<button type="button" data-filter="${id}" aria-pressed="${id === filter}">${name} (${n})</button>` : "";
    }).join("");
    list.innerHTML = orders.filter(matches).map(card).join("")
      || `<p class="empty">Không có đơn nào phù hợp.</p>`;
  }

  // Ghi nhớ đơn đang mở để vẽ lại không bị đóng ("toggle" không nổi bọt nên bắt ở pha capture)
  list.addEventListener("toggle", (e) => {
    const { code } = e.target.dataset;
    if (e.target.open) openCodes.add(code); else openCodes.delete(code);
  }, true);

  function setStatus(code, status) {
    Orders.setStatus(code, status);
    render();
    $("#order-status").textContent = `Đơn ${code}: ${ORDER_STATUS[status]}`;
    const el = [...list.querySelectorAll(".order")].find((x) => x.dataset.code === code);
    (el ? el.querySelector("summary") : filters.querySelector('[aria-pressed="true"]')).focus();
  }

  list.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const el = btn.closest(".order");
    const order = Orders.all().find((o) => o.code === el.dataset.code);
    if (!order) return render();
    const status = statusOf(order);

    if (btn.dataset.act === "next" && NEXT[status]) setStatus(order.code, NEXT[status].to);
    if (btn.dataset.act === "cancel") {
      const ask = status === "new"
        ? `Hủy đơn ${order.code}?`
        : `Quán đã nhận được đơn ${order.code}. Hãy gọi ${SHOP.phone} để hủy với quán trước.\n\nBạn đã báo quán và muốn đánh dấu đơn là đã hủy?`;
      if (confirm(ask)) setStatus(order.code, "cancelled");
    }
    if (btn.dataset.act === "copy") {
      const text = el.querySelector("[data-copy-text]");
      text.textContent = orderText(order);
      copyOrder(order, text, el.querySelector("[data-copy-status]"));
    }
  });

  filters.addEventListener("click", (e) => {
    const b = e.target.closest("[data-filter]");
    if (!b) return;
    filter = b.dataset.filter;
    render();
    filters.querySelector('[aria-pressed="true"]').focus();
  });
  search.addEventListener("input", render);
  // Đặt hoặc cập nhật đơn ở tab khác
  window.addEventListener("storage", (e) => { if (e.key === "tkf-orders") render(); });

  const first = Orders.all()[0];
  if (first) openCodes.add(first.code);
  render();
})();
