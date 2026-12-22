/* =====================================================================
   THÔNG TIN QUÁN VÀ THỰC ĐƠN
   Sửa ở file này là toàn bộ website cập nhật theo.
   Các dòng có chữ "MẪU" là dữ liệu tạm, cần thay bằng thông tin thật.
   ===================================================================== */

const SHOP = {
  name: "Trung Khanh Food",
  phone: "0900 000 000",                                  // MẪU
  zalo: "0900000000",                                     // MẪU: số Zalo, viết liền
  email: "lienhe@example.com",                            // MẪU
  address: "123 Đường Mẫu, Phường Mẫu, Thành phố Mẫu",    // MẪU
  area: "Trong bán kính 5 km quanh quán",                 // MẪU
  open: "09:00",
  close: "21:30",
  shipFee: 15000,          // phí giao hàng (đồng)
  freeShipFrom: 200000,    // miễn phí giao từ mức này
  bank: {
    name: "Ngân hàng Mẫu",                                // MẪU
    number: "0000 000 000",                               // MẪU
    owner: "TRUNG KHANH FOOD"                             // MẪU
  }
};

const CATEGORIES = [
  { id: "com", name: "Cơm" },
  { id: "bun-pho", name: "Bún và phở" },
  { id: "an-kem", name: "Ăn nhẹ" },
  { id: "do-uong", name: "Đồ uống" }
];

/* Muốn dùng ảnh chụp thật: thêm  image: "images/com-tam.jpg"  vào món.
   Món không có image sẽ dùng hình vẽ trong js/art.js. */
const MENU = [
  { id: "com-tam", cat: "com", name: "Cơm tấm sườn bì chả", price: 55000,
    desc: "Sườn nướng, bì, chả trứng, dưa leo, nước mắm chua ngọt" },
  { id: "com-ga", cat: "com", name: "Cơm gà xối mỡ", price: 50000,
    desc: "Đùi gà da giòn, cơm trắng, cà chua, rau sống" },
  { id: "com-rang", cat: "com", name: "Cơm rang dưa bò", price: 50000,
    desc: "Cơm rang trứng, thịt bò xào, dưa cải chua" },
  { id: "pho-bo", cat: "bun-pho", name: "Phở bò tái chín", price: 55000,
    desc: "Bánh phở, bò tái, nạm chín, hành lá, chanh ớt" },
  { id: "bun-bo", cat: "bun-pho", name: "Bún bò Huế", price: 55000,
    desc: "Bắp bò, chả, sả, sa tế. Vị cay vừa" },
  { id: "bun-cha", cat: "bun-pho", name: "Bún chả", price: 50000,
    desc: "Chả nướng, bún tươi, nước chấm đu đủ, rau thơm" },
  { id: "banh-mi", cat: "an-kem", name: "Bánh mì thịt chả", price: 25000,
    desc: "Chả lụa, pa tê, dưa góp, rau mùi, ớt tươi" },
  { id: "goi-cuon", cat: "an-kem", name: "Gỏi cuốn tôm thịt", price: 35000,
    desc: "Phần 3 cuốn, kèm tương đậu phộng" },
  { id: "nem-ran", cat: "an-kem", name: "Nem rán", price: 40000,
    desc: "Phần 5 chiếc, kèm rau sống và nước chấm" },
  { id: "ca-phe", cat: "do-uong", name: "Cà phê sữa đá", price: 25000,
    desc: "Cà phê phin, sữa đặc" },
  { id: "nuoc-cam", cat: "do-uong", name: "Nước cam", price: 30000,
    desc: "Cam vắt, ít đường. Ghi chú nếu không uống đá" },
  { id: "tra-chanh", cat: "do-uong", name: "Trà chanh", price: 15000,
    desc: "Trà xanh, chanh tươi" }
];
