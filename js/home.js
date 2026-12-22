/* Trang chủ: thực đơn, lọc theo nhóm, tìm món. */
(() => {
  const menuEl = document.querySelector("#menu-list");
  const search = document.querySelector("#search");
  const filters = document.querySelector("#filters");
  const bar = document.querySelector("#cart-bar");
  let cat = "all";

  document.querySelector("#hero-art").innerHTML =
    ["pho-bo", "com-tam", "tra-chanh"].map((id) => `<div>${dishArt(id)}</div>`).join("");

  filters.innerHTML = [{ id: "all", name: "Tất cả" }, ...CATEGORIES].map((c) =>
    `<button type="button" data-cat="${c.id}" aria-pressed="${c.id === cat}">${c.name}</button>`).join("");

  // Bỏ dấu để gõ "pho bo" vẫn ra "Phở bò"
  const plain = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");

  const action = (d) => Cart.qty(d.id)
    ? stepper(d, Cart.qty(d.id))
    : `<button type="button" class="btn btn-small" data-step="1" data-id="${d.id}" aria-label="Thêm ${esc(d.name)} vào giỏ">Thêm</button>`;

  const card = (d) => `
    <li class="dish">
      <div class="dish-pic">${dishPicture(d)}</div>
      <div class="dish-body">
        <h4>${esc(d.name)}</h4>
        <p>${esc(d.desc)}</p>
        <div class="dish-foot">
          <strong>${money(d.price)}</strong>
          <div data-action="${d.id}">${action(d)}</div>
        </div>
      </div>
    </li>`;

  function render() {
    const q = plain(search.value.trim());
    const html = CATEGORIES.filter((c) => cat === "all" || c.id === cat).map((c) => {
      const dishes = MENU.filter((d) => d.cat === c.id && plain(d.name + " " + d.desc).includes(q));
      return dishes.length
        ? `<section><h3>${c.name}</h3><ul class="dishes">${dishes.map(card).join("")}</ul></section>`
        : "";
    }).join("");
    menuEl.innerHTML = html ||
      `<div class="empty"><p>Không tìm thấy món phù hợp.</p>
       <button type="button" class="btn btn-ghost" id="reset">Xem tất cả món</button></div>`;
  }

  function renderBar() {
    const n = Cart.count();
    bar.hidden = !n;
    bar.innerHTML = `<span>${n} món, ${money(Cart.subtotal())}</span><b>Xem giỏ hàng</b>`;
  }

  filters.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    cat = b.dataset.cat;
    filters.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    render();
  });
  search.addEventListener("input", render);
  menuEl.addEventListener("click", (e) => {
    if (e.target.id !== "reset") return;
    search.value = "";
    filters.querySelector('[data-cat="all"]').click();
    search.focus();
  });
  document.addEventListener("cart", () => {
    menuEl.querySelectorAll("[data-action]").forEach((el) => {
      el.innerHTML = action(findDish(el.dataset.action));
    });
    renderBar();
  });

  render();
  renderBar();
})();
