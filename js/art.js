/* Hình vẽ món ăn (SVG), nhìn từ trên xuống, đựng trong đĩa tráng men viền xanh. */

const dishArt = (() => {
  // Số ngẫu nhiên cố định để hình không đổi sau mỗi lần tải trang
  const seeded = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

  const plate = (inner) => `
    <ellipse cx="100" cy="108" rx="91" ry="89" fill="#0e2350" opacity=".16"/>
    <circle cx="100" cy="100" r="90" fill="#fff"/>
    <circle cx="100" cy="100" r="87.5" fill="none" stroke="#1f4fa8" stroke-width="5"/>
    <circle cx="100" cy="100" r="70" fill="#eef3f8"/>${inner}`;

  const bowl = (broth, inner) => `
    <ellipse cx="100" cy="108" rx="91" ry="89" fill="#0e2350" opacity=".16"/>
    <circle cx="100" cy="100" r="90" fill="#fff"/>
    <circle cx="100" cy="100" r="87.5" fill="none" stroke="#1f4fa8" stroke-width="5"/>
    <circle cx="100" cy="100" r="76" fill="${broth}"/>${inner}`;

  const scatter = (n, cx, cy, r, seed, draw) => {
    const rnd = seeded(seed);
    let out = "";
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r;
      out += draw(cx + Math.cos(a) * d, cy + Math.sin(a) * d, rnd() * 180, rnd());
    }
    return out;
  };

  const rice = (cx, cy, r, base = "#fff", grain = "#d9dfe4") =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${base}"/>` +
    scatter(Math.round(r * 1.8), cx, cy, r - 4, 77, (x, y, a) =>
      `<rect x="${x - 3}" y="${y - 1}" width="6" height="2.2" rx="1.1" fill="${grain}" transform="rotate(${a} ${x} ${y})"/>`);

  const noodles = (cx, cy, r, color = "#fffdf5", line = "#e2d9c0") => {
    let out = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/>`;
    for (let i = 1; i < 6; i++) {
      const q = (r * i) / 6;
      out += `<path d="M${cx - q} ${cy + i}a${q} ${q * 0.8} 0 0 1 ${q * 2} ${-i}M${cx + q} ${cy + 3}a${q} ${q * 0.9} 0 0 1 ${-q * 1.7} ${q * 0.4}" fill="none" stroke="${line}" stroke-width="1.8" stroke-linecap="round"/>`;
    }
    return out;
  };

  const onion = (n, cx, cy, r, seed) => scatter(n, cx, cy, r, seed, (x, y) =>
    `<circle cx="${x}" cy="${y}" r="2.8" fill="none" stroke="#4f9a3c" stroke-width="2"/>`);

  const cucumber = (x, y) =>
    `<circle cx="${x}" cy="${y}" r="12" fill="#3f8a3a"/><circle cx="${x}" cy="${y}" r="9.8" fill="#d5ebb5"/><circle cx="${x}" cy="${y}" r="4.5" fill="none" stroke="#a9cf83" stroke-width="2.5" stroke-dasharray="2 2.4"/>`;

  const tomato = (x, y) =>
    `<circle cx="${x}" cy="${y}" r="12" fill="#d8352a"/><circle cx="${x}" cy="${y}" r="9" fill="#ef6a54"/><path d="M${x - 7} ${y}h14M${x} ${y - 7}v14" stroke="#ffd9c9" stroke-width="2.4" stroke-linecap="round"/>`;

  const lime = (x, y) =>
    `<circle cx="${x}" cy="${y}" r="13" fill="#5aa334"/><circle cx="${x}" cy="${y}" r="10.6" fill="#e6f3bf"/><path d="M${x - 8} ${y}h16M${x - 4} ${y - 7}l8 14M${x + 4} ${y - 7}l-8 14" stroke="#a5cf5c" stroke-width="2"/>`;

  const chili = (x, y) =>
    `<circle cx="${x}" cy="${y}" r="4.6" fill="#d8352a"/><circle cx="${x}" cy="${y}" r="2" fill="#ffe0b0"/>`;

  const leaf = (x, y, a, s = 1) =>
    `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 0C6-12 22-13 32 0 22 13 6 12 0 0Z" fill="#4f9a3c"/><path d="M2 0h26" stroke="#9fd07f" stroke-width="1.6"/></g>`;

  const beef = (x, y, a, color = "#9c4a3a") =>
    `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-21-9C-8-17 13-15 21-6 24 6 9 14-6 12-20 11-27 0-21-9Z" fill="${color}"/><path d="M-13-4C-4-9 7-8 13-3M-12 4C-3 1 6 2 11 5" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="2" stroke-linecap="round"/></g>`;

  const sauce = (x, y, color) =>
    `<circle cx="${x}" cy="${y}" r="20" fill="#fff" stroke="#1f4fa8" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="15" fill="${color}"/>`;

  const glass = (drink, inner) => `
    <ellipse cx="100" cy="108" rx="66" ry="65" fill="#0e2350" opacity=".16"/>
    <circle cx="100" cy="100" r="65" fill="#fff"/>
    <circle cx="100" cy="100" r="62.5" fill="none" stroke="#1f4fa8" stroke-width="5"/>
    <circle cx="100" cy="100" r="53" fill="${drink}"/>${inner}`;

  const ice = (x, y, a) =>
    `<rect x="${x - 12}" y="${y - 12}" width="24" height="24" rx="5" fill="#fff" fill-opacity=".5" stroke="#fff" stroke-opacity=".75" stroke-width="2" transform="rotate(${a} ${x} ${y})"/>`;

  const straw = `<path d="M112 88 172 28" stroke="#d8352a" stroke-width="9" stroke-linecap="round"/><path d="M112 88 172 28" stroke="#fff" stroke-width="9" stroke-dasharray="7 11"/>`;

  const art = {
    "com-tam": () => plate(
      rice(82, 84, 44) +
      `<path d="M88 92C104 74 140 78 152 98 160 116 146 138 124 140 110 142 108 130 98 122 86 114 80 102 88 92Z" fill="#a4501f"/>
       <path d="M102 92l34 38M116 86l30 34M96 106l24 28" stroke="#5f2a10" stroke-width="3.5" stroke-linecap="round"/>
       <path d="M50 122l36-6 5 18-36 8Z" fill="#f5b82e"/><path d="M50 122l36-6 1 5-36 7Z" fill="#c9752a"/>` +
      cucumber(128, 58) + cucumber(143, 70) + tomato(104, 152) + onion(8, 78, 78, 22, 12)),

    "com-ga": () => plate(
      rice(78, 92, 44) +
      `<path d="M108 70C134 54 158 78 150 106 146 124 128 128 118 138L104 154C98 160 88 153 93 146L102 130C92 112 88 84 108 70Z" fill="#c9702a"/>
       <path d="M114 78C130 70 144 84 140 102" fill="none" stroke="#eda355" stroke-width="6" stroke-linecap="round"/>
       <circle cx="95" cy="154" r="7" fill="#fff6e6"/><circle cx="88" cy="148" r="6" fill="#fff6e6"/>` +
      leaf(44, 128, 25) + leaf(52, 140, 8) + tomato(126, 150) + tomato(142, 138)),

    "com-rang": () => plate(
      rice(100, 100, 58, "#f3cd73", "#fff1c4") +
      beef(82, 82, 20) + beef(120, 92, -35) + beef(92, 122, 70) +
      scatter(14, 100, 100, 48, 31, (x, y, a) =>
        `<rect x="${x - 8}" y="${y - 2.5}" width="16" height="5" rx="2.5" fill="#a9b43c" transform="rotate(${a} ${x} ${y})"/>`) +
      onion(12, 100, 100, 48, 8) + chili(128, 120) + chili(72, 106)),

    "pho-bo": () => bowl("#d99a4e",
      noodles(96, 106, 54) +
      beef(82, 80, -15, "#c9615a") + beef(112, 74, 20, "#c9615a") + beef(128, 100, 60) + beef(106, 106, 5) +
      onion(18, 92, 112, 44, 21) + leaf(56, 126, -20, .9) + lime(134, 136) + chili(62, 92) + chili(112, 142)),

    "bun-bo": () => bowl("#c9491f",
      noodles(104, 106, 48) +
      beef(80, 84, 10, "#7d3426") + beef(112, 80, -25, "#7d3426") +
      `<circle cx="138" cy="108" r="17" fill="#f2d9c4"/><circle cx="138" cy="108" r="17" fill="none" stroke="#d9a98a" stroke-width="2.5"/>
       <circle cx="122" cy="126" r="17" fill="#f7e3d2"/><circle cx="122" cy="126" r="17" fill="none" stroke="#d9a98a" stroke-width="2.5"/>` +
      scatter(14, 100, 100, 66, 5, (x, y, a, k) => `<circle cx="${x}" cy="${y}" r="${1.5 + k * 3}" fill="#ffb13d" opacity=".75"/>`) +
      onion(12, 88, 116, 34, 9) + leaf(54, 118, 30, .9) + chili(70, 136) + chili(100, 58)),

    "bun-cha": () => plate(
      noodles(74, 82, 34) + sauce(132, 72, "#d99a4e") + chili(128, 69) + chili(138, 77) +
      [[100, 124], [124, 132], [110, 146], [134, 112], [84, 138]].map(([x, y]) =>
        `<circle cx="${x}" cy="${y}" r="13" fill="#9a4a1e"/><path d="M${x - 8} ${y - 4}l12 10M${x - 3} ${y - 9}l12 10" stroke="#562608" stroke-width="2.6" stroke-linecap="round"/>`).join("") +
      leaf(40, 112, 35) + leaf(44, 124, 10) + leaf(50, 136, 40, .8)),

    "banh-mi": () => plate(
      `<g transform="rotate(-28 100 100)">
        <rect x="22" y="72" width="156" height="60" rx="30" fill="#c97a2b"/>
        <path d="M34 100C50 84 150 84 168 100" fill="none" stroke="#7fb84f" stroke-width="13" stroke-linecap="round"/>
        <path d="M42 104h116" stroke="#f3cdb8" stroke-width="11" stroke-linecap="round"/>
        <path d="M44 109h112" stroke="#f08a2c" stroke-width="5" stroke-dasharray="13 6" stroke-linecap="round"/>
        <path d="M22 108C40 112 160 112 178 108 176 124 164 136 148 136H52C36 136 24 124 22 108Z" fill="#e09a44"/>
        <path d="M60 122l12 8M92 122l12 8M124 122l12 8" stroke="#f7cf8b" stroke-width="5" stroke-linecap="round"/>
        <path d="M62 78l8 8M98 75l8 8M132 78l8 8" stroke="#eeb665" stroke-width="5" stroke-linecap="round"/>
      </g>` + chili(146, 134) + chili(136, 146) + leaf(44, 60, -10, .9)),

    "goi-cuon": () => plate(
      [0, 1, 2].map((i) => `<g transform="translate(${52 + i * 27} ${62 + i * 5}) rotate(8)">
        <rect width="24" height="78" rx="11" fill="#f7faf3" stroke="#d3dfd0" stroke-width="2"/>
        <path d="M6 10v58" stroke="#8fc46c" stroke-width="5" stroke-linecap="round" opacity=".75"/>
        ${[16, 38, 60].map((y) => `<path d="M11 ${y - 8}c11 0 11 15 0 15" fill="none" stroke="#f0805a" stroke-width="6" stroke-linecap="round"/>`).join("")}
      </g>`).join("") + sauce(146, 72, "#8a4a22") +
      `<circle cx="142" cy="70" r="2.2" fill="#f1d9a8"/><circle cx="150" cy="76" r="2.2" fill="#f1d9a8"/><circle cx="148" cy="66" r="2.2" fill="#f1d9a8"/>`),

    "nem-ran": () => plate(
      leaf(38, 92, -50, 1.2) + leaf(42, 112, 20, 1.2) +
      [[58, 62], [66, 82], [58, 102], [66, 122], [74, 142]].map(([x, y]) =>
        `<rect x="${x}" y="${y}" width="66" height="17" rx="8.5" fill="#cf8430" transform="rotate(-9 ${x} ${y})"/><path d="M${x + 12} ${y + 5}l8 6M${x + 30} ${y + 2}l8 6M${x + 47} ${y}l6 5" stroke="#f2bd6b" stroke-width="3" stroke-linecap="round"/>`).join("") +
      sauce(146, 112, "#e0a04c") + chili(142, 109) + chili(151, 117)),

    "ca-phe": () => glass("#7a4a2b",
      `<path d="M58 112C76 92 100 130 122 108 136 94 146 104 150 112A53 53 0 0 1 58 132Z" fill="#c69a6d" opacity=".8"/>` +
      ice(84, 84, 18) + ice(112, 116, 40) + ice(80, 120, -12) + straw),

    "nuoc-cam": () => glass("#f7a11b",
      ice(80, 88, 12) + ice(84, 120, 35) +
      `<circle cx="120" cy="114" r="23" fill="#e9780f"/><circle cx="120" cy="114" r="19.5" fill="#ffe3ae"/>` +
      [0, 60, 120, 180, 240, 300].map((a) => `<path d="M120 111l-7-12a15 15 0 0 1 14 0Z" fill="#f99a1c" transform="rotate(${a} 120 114)"/>`).join("") + straw),

    "tra-chanh": () => glass("#dcc25a",
      ice(82, 86, 20) + ice(116, 122, 50) + lime(82, 118) + leaf(104, 78, 60, .7) + straw)
  };

  return (id) => `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">${art[id] ? art[id]() : plate("")}</svg>`;
})();
