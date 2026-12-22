/* Biểu mẫu liên hệ: soạn sẵn email gửi tới quán. */
(() => {
  const form = document.querySelector("#contact-form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = (n) => form.elements[n].value.trim();
    const empty = ["name", "message"].find((n) => !v(n));
    const status = document.querySelector("#contact-status");
    if (empty) {
      status.textContent = empty === "name" ? "Nhập tên của bạn." : "Nhập nội dung cần gửi.";
      return form.elements[empty].focus();
    }
    const subject = encodeURIComponent(`Liên hệ từ ${v("name")}`);
    const body = encodeURIComponent(`${v("message")}\n\n${v("name")}\n${v("reply")}`.trim());
    location.href = `mailto:${SHOP.email}?subject=${subject}&body=${body}`;
    status.textContent = `Ứng dụng email đang mở với nội dung soạn sẵn, bạn bấm gửi để hoàn tất. Nếu không thấy mở, hãy gọi ${SHOP.phone}.`;
  });
})();
