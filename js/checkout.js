/* Giỏ hàng và thanh toán. */
(() => {
  const $ = (s) => document.querySelector(s);
  const views = { empty: $("#view-empty"), cart: $("#view-cart"), done: $("#view-done") };
  const form = $("#order-form");
  const show = (name) => Object.entries(views).forEach(([k, el]) => { el.hidden = k !== name; });
  const isDelivery = () => form.elements.method.value === "delivery";

  function totals() {
    const subtotal = Cart.subtotal();
    const ship = !isDelivery() || subtotal >= SHOP.freeShipFrom ? 0 : SHOP.shipFee;
    return { subtotal, ship, total: subtotal + ship };
  }

  /* ---------- Giỏ hàng ---------- */
  function render() {
    if (!Cart.count()) return show("empty");
    show("cart");

    $("#cart-lines").innerHTML = Cart.lines().map(({ dish: d, qty }) => `
      <li class="line">
        <div class="line-pic">${dishPicture(d)}</div>
        <div class="line-name"><h3>${esc(d.name)}</h3><p>${money(d.price)} / phần</p></div>
        ${stepper(d, qty)}
        <strong>${money(d.price * qty)}</strong>
        <button type="button" class="link-btn" data-remove="${d.id}" aria-label="Xóa ${esc(d.name)}">Xóa</button>
      </li>`).join("");

    const t = totals();
    const missing = SHOP.freeShipFrom - t.subtotal;
    $("#summary").innerHTML = `
      <div><dt>Tiền món (${Cart.count()} món)</dt><dd>${money(t.subtotal)}</dd></div>
      <div><dt>Phí giao hàng</dt><dd>${t.ship ? money(t.ship) : "Miễn phí"}</dd></div>
      <div class="total"><dt>Tổng cộng</dt><dd>${money(t.total)}</dd></div>`;
    $("#ship-hint").textContent = isDelivery() && missing > 0
      ? `Thêm ${money(missing)} tiền món để được miễn phí giao hàng.` : "";
    $("#address-field").hidden = !isDelivery();
    $("#bank-info").hidden = form.elements.pay.value !== "bank";
    $("#pay-cash-label").textContent = isDelivery() ? "Tiền mặt khi nhận hàng" : "Tiền mặt tại quán";
    $("#closed-note").hidden = isOpen();
  }

  $("#cart-lines").addEventListener("click", (e) => {
    const b = e.target.closest("[data-remove]");
    if (!b) return;
    Cart.set(b.dataset.remove, 0);
    ($("#cart-lines button") || $("#view-empty a")).focus();
  });
  form.addEventListener("change", render);

  /* ---------- Kiểm tra thông tin ---------- */
  const rules = {
    name: (v) => v.length >= 2 ? "" : "Nhập tên người nhận.",
    phone: (v) => /^(0|\+?84)[35789]\d{8}$/.test(v.replace(/[\s.-]/g, ""))
      ? "" : "Nhập số di động 10 chữ số, ví dụ 0912 345 678.",
    address: (v) => !isDelivery() || v.length >= 8 ? "" : "Nhập số nhà, tên đường và phường."
  };
  function check(name) {
    const input = form.elements[name];
    const msg = rules[name](input.value.trim());
    $(`#${name}-error`).textContent = msg;
    input.setAttribute("aria-invalid", Boolean(msg));
    return !msg;
  }
  Object.keys(rules).forEach((n) => {
    form.elements[n].addEventListener("blur", (e) => { if (e.target.value) check(n); });
    form.elements[n].addEventListener("input", (e) => {
      if (e.target.getAttribute("aria-invalid") === "true") check(n);
    });
  });

  // Điền sẵn thông tin của lần đặt trước
  const saved = store.get("tkf-customer", {});
  ["name", "phone", "address"].forEach((n) => { if (saved[n]) form.elements[n].value = saved[n]; });

  /* ---------- Đặt hàng ---------- */
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const bad = Object.keys(rules).filter((n) => !check(n));
    if (bad.length) return form.elements[bad[0]].focus();
    if (!Cart.count()) return render();

    const val = (n) => form.elements[n].value.trim();
    const order = {
      code: "TK" + Date.now().toString().slice(-6),
      status: "new",
      time: new Date().toLocaleString("vi-VN"),
      name: val("name"), phone: val("phone"), note: val("note"),
      address: isDelivery() ? val("address") : "",
      delivery: isDelivery(),
      pay: form.elements.pay.value,
      lines: Cart.lines().map((l) => ({ name: l.dish.name, price: l.dish.price, qty: l.qty })),
      ...totals()
    };
    store.set("tkf-customer", { ...saved, name: order.name, phone: order.phone, ...(order.address && { address: order.address }) });
    Orders.add(order);
    Cart.clear();
    renderDone(order);
    scrollTo(0, 0);
    $("#done-title").focus({ preventScroll: true });
  });

  function renderDone(o) {
    show("done");
    $("#done-code").textContent = o.code;
    $("#done-text").textContent = orderText(o);
    $("#done-bank").hidden = o.pay !== "bank";
    $("#done-bank").textContent = bankText(o);
    const status = $("#copy-status");
    status.textContent = "";
    $("#copy-order").onclick = () => copyOrder(o, $("#done-text"), status);
  }

  $("#bank-info").textContent =
    `${SHOP.bank.name}, số ${SHOP.bank.number}, chủ tài khoản ${SHOP.bank.owner}. Mã đơn để ghi nội dung chuyển khoản sẽ hiện sau khi đặt.`;

  document.addEventListener("cart", render);
  render();
})();
