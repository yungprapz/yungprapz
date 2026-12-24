// Four small painted cities. The sky, windows and seasons follow the real local time.
// Each scene is sketched at 160 x 134, then painted onto the page in short brushstrokes.
(() => {
  const canvas = document.getElementById("city");
  if (!canvas) return;
  const W = 160, H = 134;
  const sketch = document.createElement("canvas");
  sketch.width = W; sketch.height = H;
  const c = sketch.getContext("2d", { willReadFrequently: true });
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };

  const SKY = {
    day:   { bands: ["#86aede", "#b3c7ea", "#e6d3e0", "#f9e3c0"], far: "#8898c8", lit: false },
    dusk:  { bands: ["#6b6cae", "#b283b4", "#f09c8a", "#fccb86"], far: "#8a74a8", lit: true },
    night: { bands: ["#1b2654", "#2a3a78", "#41559a", "#7480b4"], far: "#7f8ecb", lit: true },
  };

  // ---- Shared pieces ----

  function windows(x, y, cols, dx, lit, seed) {
    for (let i = 0; i < cols; i++) {
      const on = lit && (i + seed) % 3 !== 0;
      r(x + i * dx - 1, y - 1, 8, 11, "#e9e2d0");
      r(x + i * dx, y, 6, 9, on ? "#f7cf6b" : "#40536a");
      r(x + i * dx, y + 4, 6, 1, "#e9e2d0");
    }
  }

  function gable(x, y, w, col, trim) {
    for (let i = 0; i < w / 2; i++) r(x + w / 2 - i - 1, y + i, 2 * i + 2, 1, col);
    for (let i = 0; i <= w / 2; i++) { r(x + w / 2 - i - 1, y + i - 1, 2, 2, trim); r(x + w / 2 + i - 1, y + i - 1, 2, 2, trim); }
  }

  const FONT = {
    I: ["111", "010", "010", "010", "111"],
    A: ["010", "101", "111", "101", "101"], D: ["110", "101", "101", "101", "110"], O: ["111", "101", "101", "101", "111"],
    N: ["110", "101", "101", "101", "101"], U: ["101", "101", "101", "101", "111"], T: ["111", "010", "010", "010", "010"],
    S: ["111", "100", "111", "001", "111"], C: ["111", "100", "100", "100", "111"],
    B: ["110", "101", "110", "101", "110"], E: ["111", "100", "110", "100", "111"], H: ["101", "101", "111", "101", "101"],
    K: ["101", "101", "110", "101", "101"], L: ["100", "100", "100", "100", "111"], M: ["101", "111", "111", "101", "101"],
    R: ["110", "101", "110", "101", "101"], V: ["101", "101", "101", "101", "010"], W: ["101", "101", "111", "111", "101"],
    Y: ["101", "101", "010", "010", "010"], " ": ["000", "000", "000", "000", "000"],
  };
  const GOLD = "#ffe9a0"; // stays lit after dark
  const NEON = "#ff4a3d"; // red neon, also stays lit
  const lettering = new Uint8Array(W * H); // sign pixels are painted as neat dabs
  const sign = (text, x, y, col) => {
    for (let j = y - 1; j < y + 6; j++) lettering.fill(1, j * W + x - 1, j * W + x + text.length * 4);
    [...text].forEach((ch, n) =>
    FONT[ch].forEach((row, j) => [...row].forEach((v, i) => { if (v === "1") r(x + n * 4 + i, y + j, 1, 1, col); })));
  };

  // Shop front, 50 wide, with a named sign and a striped awning
  function shop(x, wall, trim, lines, a, b, lit) {
    r(x, 68, 50, 40, wall); r(x - 1, 66, 52, 3, trim);
    const top = lines.length > 1 ? 70 : 74;
    r(x + 3, top - 2, 44, lines.length * 6 + 3, trim); lines.forEach((name, i) => sign(name, x + 25 - name.length * 2, top + i * 6, GOLD));
    r(x + 3, 91, 32, 14, lit ? "#f9d77e" : "#7d97a6"); r(x + 18, 91, 1, 14, trim);
    r(x + 38, 90, 9, 18, trim); r(x + 40, 93, 5, 7, lit ? "#f9d77e" : "#7d97a6");
    for (let i = 0; i < 12; i++) r(x + 1 + i * 4, 83, 4, 6, i % 2 ? b : a);
  }

  function road() {
    r(0, 108, W, 6, "#8d8a83"); r(0, 113, W, 1, "#6c6963"); r(0, 114, W, H - 114, "#3a3b40");
    for (let x = 4; x < W; x += 18) r(x, 123, 9, 1, "#c9c5b8");
  }

  function dog(f, x) {
    const up = Math.floor(f / 3) % 2, y = 103, b = "#a8662c";
    r(x, y, 9, 4, b); r(x, y + 4, 2, 3, b); r(x + 7, y + 4, 2, 3, b);
    r(x + 8, y - 4, 5, 5, b); r(x + 8, y - 4, 2, 4, "#6a3f19"); r(x + 13, y - 1, 1, 1, "#1c1b19"); r(x + 11, y - 3, 1, 1, "#1c1b19");
    r(x + 7, y, 2, 1, "#c5281c"); r(x - 1, y - 1 - up, 1, 2, b); r(x - 2, y - 2 - up, 1, 1, b);
  }

  function car(x, y, body) {
    r(x, y + 4, 30, 6, body); r(x + 6, y, 16, 4, body);
    r(x + 8, y + 1, 5, 3, "#26364f"); r(x + 15, y + 1, 5, 3, "#26364f");
    r(x + 29, y + 5, 1, 2, "#ffe9a8"); r(x, y + 5, 1, 2, "#c5281c");
    for (const w of [4, 21]) { r(x + w, y + 7, 5, 5, "#0d0d0d"); r(x + w + 2, y + 9, 1, 1, "#999999"); }
  }

  function bike(x, frame, top, f) {
    const y = 122, k = Math.floor(f / 2) % 2;
    for (const w of [0, 11]) { r(x + w, y, 5, 5, "#0d0d0d"); r(x + w + 1, y + 1, 3, 3, "#8d8a83"); }
    r(x + 3, y - 1, 10, 1, frame); r(x + 5, y, 4, 1, frame); r(x + 12, y - 4, 1, 5, frame);
    r(x + 5, y - 8, 5, 6, top); r(x + 9, y - 6, 4, 1, top); r(x + 7, y - 2, 2, 4 + k, "#26364f");
    r(x + 7, y - 12, 4, 4, "#a8704a"); r(x + 6, y - 13, 5, 2, "#f7f4ea");
  }

  // ---- London ----

  function londonSkyline(col) {
    // Elizabeth Tower
    r(12, 34, 9, 60, col); r(11, 32, 11, 3, col); r(13, 27, 7, 5, col); r(15, 22, 3, 5, col); r(16, 18, 1, 4, col);
    // St Paul's
    r(43, 50, 26, 44, col); r(48, 45, 16, 5, col); r(50, 41, 12, 4, col); r(53, 38, 6, 3, col); r(55, 31, 2, 7, col);
    // The Shard
    for (let i = 0; i < 70; i++) { const w = 1 + Math.floor(i / 5); r(90 - w / 2, 14 + i, w, 1, col); }
    // The Gherkin
    [4, 7, 9, 11, 12, 13, 13, 13, 13, 12, 12].forEach((w, i) => r(146 - w / 2, 36 + i * 5, w, 5, col));
  }

  // Exposed brick: staggered courses with paler and darker bricks
  function bricks(x, y, w, h, base, pale, dark) {
    r(x, y, w, h, base);
    for (let j = 1; j < h; j += 3) for (let i = (j % 2) * 3; i < w - 2; i += 6) r(x + i, y + j, 3, 1, (i * 5 + j * 7) % 4 ? pale : dark);
  }

  // Tall sash windows
  function sashes(xs, y, h, lit, seed) {
    xs.forEach((x, i) => {
      r(x - 1, y - 1, 8, h + 2, "#f7f1e2");
      r(x, y, 6, h, lit && (i + seed) % 3 ? "#f7cf6b" : "#40536a"); r(x, y + Math.floor(h / 2), 6, 1, "#f7f1e2");
    });
  }

  function chimney(x, y, n) {
    r(x, y, n * 4 + 1, 9, "#8a4231"); r(x - 1, y, n * 4 + 3, 1, "#efe6d2");
    for (let i = 0; i < n; i++) r(x + 1 + i * 4, y - 3, 2, 3, "#d9814f");
  }

  function londonStreet(lit, f) {
    // Red-brick Marylebone townhouse
    chimney(35, 42, 3);
    bricks(4, 52, 44, 56, "#a84c36", "#d08765", "#7a3123");
    r(3, 50, 46, 3, "#efe6d2"); r(4, 88, 44, 1, "#efe6d2");
    sashes([9, 23, 37], 57, 8, lit, 1); sashes([9, 23, 37], 73, 11, lit, 2);
    for (const x of [7, 21, 35]) { r(x, 84, 10, 2, "#4f8a4a"); r(x + 1, 84, 2, 1, "#e58aa5"); r(x + 6, 84, 2, 1, "#e58aa5"); } // window boxes
    sashes([9], 93, 10, lit, 1);
    r(20, 90, 12, 18, "#efe6d2"); r(22, 92, 8, 3, lit ? "#f7cf6b" : "#a9c4cf"); r(22, 96, 8, 12, "#1d2230"); r(28, 101, 1, 2, "#f3c93f");
    sashes([38], 93, 10, lit, 0);
    for (const x of [4, 34]) { r(x, 101, 14, 1, "#1d2230"); for (let i = 0; i < 14; i += 3) r(x + i, 100, 1, 8, "#1d2230"); } // iron railings
    // Dishoom, with a cup of chai in the window
    bricks(48, 60, 50, 20, "#94593f", "#c4906c", "#6d3b29"); r(48, 80, 50, 28, "#3b4a5c"); r(47, 58, 52, 3, "#efe6d2");
    sashes([54, 70, 86], 66, 9, lit, 1);
    r(51, 91, 32, 14, lit ? "#f9d77e" : "#7d97a6"); r(66, 91, 1, 14, "#2b3746");
    r(86, 90, 9, 18, "#b5402f"); r(88, 93, 5, 7, lit ? "#f9d77e" : "#7d97a6");
    r(48, 79, 50, 9, "#1f2a35"); sign("DISHOOM", 59, 81, GOLD);
    for (let i = 0; i < 12; i++) r(49 + i * 4, 88, 4, 3, i % 2 ? "#f7f4ea" : "#2f7f7a");
    r(55, 97, 6, 6, "#b8703a"); r(55, 97, 6, 1, "#f7f4ea"); r(61, 98, 2, 1, "#f7f4ea"); r(62, 99, 1, 2, "#f7f4ea"); r(61, 101, 1, 1, "#f7f4ea"); r(53, 103, 10, 1, "#c5281c");
    const s = Math.floor(f / 5) % 2; r(56 + s, 93, 1, 3, "#ffffff"); r(60 - s, 92, 1, 3, "#ffffff");
    // Georgian terrace in London stock brick, with a slate roof and a stucco ground floor
    chimney(100, 38, 2);
    for (let i = 0; i < 9; i++) r(101 - i * 0.35, 44 + i, 32 + i * 0.7, 1, "#5d6880");
    for (const x of [106, 121]) { r(x, 45, 8, 8, "#f7f1e2"); r(x + 2, 47, 4, 5, lit ? "#f7cf6b" : "#40536a"); }
    bricks(98, 53, 38, 36, "#b98d5a", "#e0c08c", "#8c6539"); r(97, 52, 40, 2, "#f7f1e2");
    sashes([102, 114, 126], 59, 10, lit, 1); sashes([102, 114, 126], 76, 9, lit, 2);
    r(98, 88, 38, 20, "#efe6d2"); r(97, 88, 40, 1, "#cfc4aa"); for (const y of [93, 98, 103]) r(98, y, 38, 1, "#d8cdb4");
    r(101, 91, 10, 17, "#f7f1e2"); r(102, 92, 8, 3, lit ? "#f7cf6b" : "#a9c4cf"); r(102, 96, 8, 12, "#1d2230"); r(108, 101, 1, 2, "#f3c93f");
    for (const x of [116, 126]) r(x, 92, 6, 9, lit ? "#f7cf6b" : "#40536a");
    // Phone box
    r(141, 86, 13, 22, "#c5281c"); r(140, 85, 15, 2, "#a11d13"); r(143, 90, 9, 14, lit ? "#ffe9a8" : "#a9c4cf");
    for (let i = 0; i < 3; i++) r(143, 93 + i * 4, 9, 1, "#c5281c");
    r(147, 90, 1, 14, "#c5281c");
  }

  function bus(x) {
    r(x, 94, 42, 23, "#c5281c"); r(x, 105, 42, 1, "#f7f4ea");
    for (let i = 0; i < 5; i++) { r(x + 2 + i * 8, 97, 6, 5, "#ffe9a8"); if (i < 4) r(x + 2 + i * 8, 107, 6, 5, "#ffe9a8"); }
    r(x + 35, 107, 5, 9, "#2b3746");
    for (const w of [6, 28]) { r(x + w, 114, 6, 6, "#141414"); r(x + w + 2, 116, 2, 2, "#999999"); }
  }

  function racer(x) {
    const y = 126;
    r(x, y - 5, 2, 6, "#1c1b19"); r(x - 1, y - 6, 6, 2, "#f3c93f");
    r(x + 2, y - 1, 27, 3, "#f3c93f"); r(x + 6, y - 4, 10, 3, "#f3c93f"); r(x + 28, y, 6, 2, "#f3c93f"); r(x + 32, y + 2, 5, 1, "#1c1b19");
    r(x + 16, y - 4, 3, 3, "#f7f4ea"); r(x + 15, y - 5, 5, 1, "#1c1b19");
    for (const w of [3, 24]) { r(x + w, y - 1, 6, 6, "#0d0d0d"); r(x + w + 2, y + 1, 2, 2, "#8d8a83"); }
  }

  // ---- New York ----

  function nycSkyline(col) {
    // One World Trade
    for (let i = 0; i < 60; i++) { const w = 8 + Math.floor(i / 12); r(18 - w / 2, 26 + i, w, 1, col); }
    r(18, 10, 1, 16, col);
    // Empire State
    r(60, 36, 20, 60, col); r(63, 29, 14, 7, col); r(66, 23, 8, 6, col); r(68, 18, 4, 5, col); r(70, 8, 1, 10, col);
    // Chrysler
    r(107, 38, 13, 50, col); r(108, 34, 11, 4, col); r(109, 30, 9, 4, col); r(111, 26, 5, 4, col); r(112, 22, 3, 4, col); r(113, 13, 1, 9, col);
    r(36, 46, 14, 50, col); r(88, 48, 12, 50, col); r(140, 42, 14, 60, col); r(128, 56, 10, 50, col);
  }

  function nycStreet(lit, f) {
    // Brownstone with a stoop
    r(4, 56, 36, 52, "#7b4b38"); r(3, 53, 38, 3, "#5d3628"); r(5, 56, 34, 1, "#5d3628");
    windows(9, 61, 3, 12, lit, 1); windows(9, 77, 3, 12, lit, 2);
    r(8, 92, 6, 9, lit ? "#f7cf6b" : "#40536a");
    r(26, 91, 9, 11, "#26364f"); r(25, 90, 11, 1, "#5d3628");
    for (let i = 0; i < 3; i++) r(24 - i * 2, 102 + i * 2, 12 + i * 2, 2, i % 2 ? "#94604a" : "#a36d55");
    // White Horse Tavern: grey clapboard, white trim and a red neon sign
    r(41, 56, 50, 52, "#959da8"); for (let y = 58; y < 86; y += 3) r(41, y, 50, 1, "#7c8490");
    r(40, 53, 52, 3, "#f7f1e2"); sashes([47, 63, 79], 58, 8, lit, 1);
    r(43, 69, 46, 15, "#20252e"); sign("WHITE HORSE", 44, 71, NEON); sign("TAVERN", 54, 77, NEON);
    r(41, 85, 50, 2, "#f7f1e2"); r(41, 87, 50, 21, "#2b313b");
    r(61, 90, 15, 14, lit ? "#f9d77e" : "#7d97a6"); r(68, 90, 1, 14, "#2b313b");
    r(79, 89, 9, 19, "#7a2f26"); r(81, 92, 5, 7, lit ? "#f9d77e" : "#7d97a6");
    r(43, 89, 15, 16, "#1a1f27"); // the white horse, in neon
    ["...1.1.....", "...11111...", "..1111111..", ".111110111.", ".1111111111", "11111111111", "1111111.111", "111111...1.", "111111.....", "1111111....", ".1111111...", "111111111.."]
      .forEach((row, j) => [...row].forEach((v, i) => { if (v === "1") r(45 + i, 92 + j, 1, 1, "#fffbbd"); }));
    // Walk-up with a fire escape
    r(92, 48, 42, 60, "#a5523f"); r(91, 46, 44, 3, "#d8cfbb");
    windows(97, 54, 3, 13, lit, 0); windows(97, 71, 3, 13, lit, 1); windows(97, 88, 1, 13, lit, 1);
    for (const y of [65, 82]) { r(107, y, 25, 1, "#1c1b19"); r(107, y - 4, 25, 1, "#1c1b19"); for (let x = 107; x < 133; x += 4) r(x, y - 4, 1, 4, "#1c1b19"); }
    for (let i = 0; i < 16; i++) r(112 + i, 66 + i, 2, 1, "#1c1b19");
    r(121, 93, 9, 15, "#2f5d50"); r(128, 100, 1, 1, "#f3e27a");
    // Hot dog cart
    for (let i = 0; i < 5; i++) r(147 - i * 2, 83 + i, 2 + i * 4, 1, "#f3c93f");
    r(144, 85, 3, 3, "#2f6db0"); r(149, 85, 3, 3, "#2f6db0"); r(147, 88, 1, 10, "#d8cfbb");
    r(139, 97, 18, 8, "#c9ced3"); r(139, 97, 18, 1, "#8d959c"); r(142, 100, 8, 2, "#a8662c"); r(142, 101, 8, 1, "#c5281c");
    r(142, 104, 4, 4, "#141414"); r(152, 104, 4, 4, "#141414");
    const s = Math.floor(f / 5) % 2; r(152 + s, 92, 1, 3, "#ffffff"); r(155 - s, 91, 1, 3, "#ffffff");
  }

  function cab(x) {
    car(x, 107, "#f3c22f"); r(x + 11, 105, 6, 2, "#f7f4ea");
    for (let i = 0; i < 7; i++) r(x + 2 + i * 4, 113, 2, 1, "#1c1b19");
  }

  // ---- Toronto ----

  function torontoSkyline(col) {
    // CN Tower
    r(72, 4, 1, 20, col); r(71, 14, 3, 12, col); r(70, 24, 5, 3, col); r(66, 30, 13, 3, col); r(65, 33, 15, 3, col); r(67, 36, 11, 2, col);
    r(70, 27, 5, 70, col); r(69, 52, 7, 40, col);
    // Downtown towers
    r(8, 38, 13, 60, col); r(24, 30, 12, 60, col); r(39, 44, 13, 50, col); r(90, 40, 12, 60, col);
    r(106, 28, 13, 60, col); r(108, 24, 9, 4, col); r(123, 38, 12, 60, col); r(140, 46, 14, 60, col);
  }

  function torontoStreet(lit, f, m) {
    const winter = m === 11 || m < 2, autumn = m > 7 && m < 11;
    // Bay-and-gable house
    r(4, 66, 40, 42, "#a34a38"); r(4, 56, 22, 12, "#a34a38"); r(26, 62, 19, 4, "#4b4f57");
    gable(4, 45, 22, "#a34a38", "#f0e7d2");
    windows(8, 60, 2, 9, lit, 1); windows(8, 76, 2, 9, lit, 2); windows(8, 93, 2, 9, lit, 1); windows(32, 73, 1, 9, lit, 1);
    r(6, 72, 18, 1, "#f0e7d2"); r(6, 89, 18, 1, "#f0e7d2");
    r(28, 90, 14, 2, "#f0e7d2"); r(31, 93, 9, 15, "#26364f"); r(38, 100, 1, 1, "#f3e27a");
    // Trattoria Nervosa, the little yellow house in Yorkville, with a pizza in the window
    shop(45, "#eebf45", "#2f5d50", ["TRATTORIA", "NERVOSA"], "#2f5d50", "#f7f4ea", lit);
    for (let i = 0; i < 6; i++) r(51 + i, 94 + i, 11 - i * 2, 1, i ? "#f0a93a" : "#a8662c");
    r(54, 96, 2, 1, "#c5281c"); r(58, 96, 1, 1, "#c5281c"); r(56, 98, 1, 1, "#c5281c");
    // Stone house
    r(96, 58, 38, 50, "#a9afba"); r(95, 56, 40, 3, "#5f6672"); r(96, 74, 38, 1, "#878e9b"); r(96, 90, 38, 1, "#878e9b");
    windows(102, 62, 2, 19, lit, 0); windows(102, 78, 2, 19, lit, 1); windows(102, 94, 1, 1, lit, 1);
    r(119, 93, 9, 15, "#7a2f26");
    // A raccoon comes out on the shop roof after dark
    if (lit) {
      const w = Math.floor(f / 10) % 4 === 0 ? 1 : 0;
      r(74, 60, 9, 5, "#5e6068"); r(74, 65, 2, 1, "#2b2c33"); r(81, 65, 2, 1, "#2b2c33");
      r(81, 57, 6, 5, "#8a8c94"); r(81, 56, 1, 1, "#2b2c33"); r(86, 56, 1, 1, "#2b2c33");
      r(81, 59, 6, 1, "#1c1b19"); r(82, 59, 1, 1, "#f7f4ea"); r(85, 59, 1, 1, "#f7f4ea");
      for (let i = 0; i < 6; i++) r(73 - i, 61 - (i > 2 ? w + 1 : 0), 1, 2, i % 2 ? "#2b2c33" : "#8a8c94");
    }
    // Maple
    r(146, 84, 3, 24, "#5a4030");
    if (winter) {
      for (let i = 0; i < 8; i++) { r(145 - i, 88 - i, 2, 1, "#5a4030"); r(149 + i, 86 - i, 2, 1, "#5a4030"); }
      r(147, 74, 1, 10, "#5a4030"); r(137, 80, 4, 1, "#f4f7fa"); r(154, 78, 4, 1, "#f4f7fa");
    } else {
      const a = autumn ? "#d1492e" : "#4f8a4a", b = autumn ? "#ea8a3a" : "#6ca75d";
      r(139, 68, 17, 18, a); r(136, 73, 23, 9, a); r(142, 65, 11, 4, a);
      [[141, 71], [148, 68], [152, 75], [139, 77], [146, 79]].forEach(([x, y]) => r(x, y, 4, 3, b));
    }
    if (winter) {
      const w = "#f4f7fa";
      r(26, 61, 19, 2, w); r(44, 65, 52, 2, w); r(95, 55, 40, 2, w); r(0, 107, W, 2, w);
    }
  }

  let flakes = [];
  function snow(f) {
    flakes = Array.from({ length: 40 }, (_, i) => [
      (i * 37 + Math.sin(f / 14 + i) * 3 + W) % W, (i * 23 + f * (0.4 + (i % 3) * 0.2)) % H, i % 3 ? 2.2 : 3.2]);
  }

  function streetcar(x) {
    r(x + 24, 86, 1, 7, "#1c1b19"); r(x + 20, 86, 9, 1, "#1c1b19");
    r(x, 94, 58, 22, "#c5281c"); r(x + 1, 93, 56, 1, "#d9d5cb"); r(x, 110, 58, 2, "#f7f4ea");
    for (let i = 0; i < 6; i++) if (i !== 1 && i !== 4) r(x + 3 + i * 9, 97, 7, 7, "#ffe9a8");
    for (const d of [12, 39]) { r(x + d, 97, 7, 18, "#2b3746"); r(x + d + 3, 97, 1, 18, "#c5281c"); }
    for (const w of [5, 23, 48]) r(x + w, 115, 6, 4, "#141414");
  }

  // ---- San Francisco ----

  function sfSkyline(col, p, f) {
    // Hills
    for (let i = 0; i < 160; i++) { const h = 44 + Math.round(6 * Math.sin(i / 17) + 4 * Math.sin(i / 7)); r(i, h + 6, 1, 60, col); }
    // Transamerica Pyramid and a rounded tower
    for (let i = 0; i < 70; i++) { const w = 1 + Math.floor(i / 5); r(108 - w / 2, 12 + i, w, 1, col); }
    r(127, 32, 13, 60, col); r(128, 29, 11, 3, col); r(130, 27, 7, 2, col);
    // Golden Gate Bridge
    const o = p === "day" ? "#d2543a" : p === "dusk" ? "#b0402f" : "#8a3a34";
    for (let i = 0; i < 92; i++) {
      const d = i < 22 ? 22 - i : i > 66 ? i - 66 : Math.min(i - 22, 66 - i);
      const y = Math.min(48, 20 + (i < 22 || i > 66 ? d * 1.2 : 28 * (1 - ((i - 44) / 22) ** 2)));
      r(i, y, 1, 2, o); if (i % 4 === 0) r(i, y, 1, 50 - y, o);
    }
    r(0, 49, 92, 2, o);
    for (const x of [20, 64]) { r(x, 18, 2, 50, o); r(x + 4, 18, 2, 50, o); for (const y of [18, 27, 37]) r(x, y, 6, 2, o); }
    // Fog
    c.globalAlpha = p === "night" ? 0.25 : 0.6;
    const g = Math.sin(f / 60) * 8;
    r(-20 + g, 44, 74, 4, "#eef2f5"); r(-14 + g, 41, 40, 3, "#eef2f5"); r(34 - g, 50, 80, 4, "#eef2f5"); r(50 - g, 47, 36, 3, "#eef2f5"); r(118 + g, 46, 50, 4, "#eef2f5");
    c.globalAlpha = 1;
  }

  function sfStreet(lit, f) {
    // Painted Victorians
    [["#8fb8c9", "#5f8ba0", "#7a2f26"], ["#ecb79d", "#cf8d72", "#2f5d50"], ["#d3dba6", "#a5b073", "#4b3a66"]].forEach(([wall, dark, door], i) => {
      const x = 3 + i * 31;
      r(x, 72, 30, 36, wall); gable(x, 57, 30, wall, "#f7f4ea");
      r(x + 13, 63, 4, 5, lit ? "#f7cf6b" : "#40536a");
      r(x, 72, 30, 1, "#f7f4ea"); r(x, 89, 30, 1, "#f7f4ea"); r(x + 3, 74, 14, 34, dark);
      windows(x + 4, 77, 2, 7, lit, i); windows(x + 4, 94, 2, 7, lit, i + 1); windows(x + 21, 77, 1, 1, lit, i + 1);
      r(x + 20, 91, 8, 11, door); r(x + 19, 102, 10, 2, "#d8cfbb"); r(x + 18, 104, 12, 2, "#c4baa4"); r(x + 17, 106, 13, 2, "#b0a68f");
    });
    // Blackwood, with a stone pot in the window and a fire table out front
    r(97, 64, 38, 44, "#5a3d2e"); for (let y = 68; y < 108; y += 5) r(97, y, 38, 1, "#432c20");
    r(96, 62, 40, 3, "#231815"); r(97, 69, 38, 9, "#231815"); sign("BLACKWOOD", 98, 71, GOLD);
    for (let i = 0; i < 9; i++) r(98 + i * 4, 82, 4, 5, i % 2 ? "#f0e7d2" : "#231815");
    r(100, 90, 20, 14, lit ? "#f9d77e" : "#7d97a6"); r(123, 90, 9, 18, "#c98b2f"); r(125, 93, 5, 7, lit ? "#f9d77e" : "#7d97a6");
    r(104, 98, 12, 2, "#26262e"); r(105, 100, 10, 2, "#26262e"); r(107, 102, 6, 1, "#26262e");
    r(105, 96, 10, 2, "#e0913a"); r(106, 95, 3, 2, "#5fa052"); r(111, 95, 3, 2, "#c5281c"); r(109, 95, 2, 2, "#f7f1e2");
    const s = Math.floor(f / 5) % 2; r(107 + s, 91, 1, 3, "#ffffff"); r(112 - s, 91, 1, 3, "#ffffff");
    r(135, 102, 10, 2, "#3b2a24"); r(137, 104, 6, 4, "#3b2a24");
    r(137, 99 + s, 6, 3 - s, NEON); r(138 + s, 97 + s, 3, 4, "#ffc13d"); r(139, 100, 2, 2, "#ffe58a");
    // Palm
    r(147, 74, 3, 34, "#8a6b4a"); for (let y = 77; y < 108; y += 4) r(147, y, 3, 1, "#6d5237");
    for (let i = 0; i < 9; i++) { const y = 70 + Math.floor((i * i) / 9); r(146 - i, y, 2, 2, "#4f8a4a"); r(149 + i, y, 2, 2, "#4f8a4a"); }
    for (let i = 0; i < 6; i++) { r(146 - i, 72 + i * 2, 2, 2, "#3d7040"); r(149 + i, 72 + i * 2, 2, 2, "#3d7040"); }
    r(145, 68, 7, 4, "#6ca75d");
  }

  function cableCar(x) {
    r(x - 1, 92, 42, 3, "#f0e7d2"); r(x + 6, 89, 28, 3, "#7a2f26");
    r(x, 95, 40, 11, "#7a2f26"); r(x, 106, 40, 9, "#2f4f86"); r(x, 106, 40, 1, "#f3c93f"); r(x, 112, 40, 1, "#f3c93f");
    for (let i = 0; i < 5; i++) r(x + 2 + i * 8, 96, 5, 9, "#ffe9a8");
    r(x - 2, 113, 44, 2, "#5a4030"); r(x + 7, 115, 5, 4, "#141414"); r(x + 28, 115, 5, 4, "#141414");
  }

  function driverless(x, f) {
    car(x, 115, "#f4f7fa"); r(x + 11, 113, 6, 2, "#26364f"); r(x + 13, 111, 2, 2, Math.floor(f / 4) % 2 ? "#6fd0e8" : "#26364f");
  }

  // ---- Brushwork ----
  const page = canvas.getContext("2d");
  const easel = document.createElement("canvas");
  easel.width = canvas.width; easel.height = canvas.height;
  const paint = easel.getContext("2d");
  const Q = canvas.width / W;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const TINT = { day: [1, 0.98, 1.02], dusk: [0.95, 0.82, 0.95], night: [0.56, 0.62, 0.95] };
  const FLECKS = [[232, 178, 200], [168, 172, 226], [250, 214, 160], [158, 204, 196]];

  const brush = (step, len, width, wobble) => {
    const out = [];
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
      out.push({
        x: Math.min(W - 1, Math.floor(x + rnd() * step)), y: Math.min(H - 1, Math.floor(y + rnd() * step)),
        len: len * (0.7 + rnd() * 0.6), width: width * (0.75 + rnd() * 0.5), turn: (rnd() - 0.5) * wobble, on: false,
        light: (rnd() - 0.5) * 30, warm: (rnd() - 0.5) * 20,
        fleck: rnd() < 0.16 ? FLECKS[Math.floor(rnd() * 4)] : null, last: -1,
      });
    }
    // Paint in a scattered order so that no grid shows
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  };
  const WASH = brush(4, 34, 17, 0.9), BODY = brush(2, 13, 7.5, 0.9), FINE = brush(1, 5.5, 3.8, 0.5);

  const tone = new Float32Array(W * H * 3);
  const open = new Uint8Array(W * H);
  let fresh = true;

  // Softens the sketch into painter's colours: violet shadows, evening light, a wet street
  function mix(p) {
    const d = c.getImageData(0, 0, W, H).data, k = TINT[p];
    for (let i = 0, j = 0; j < tone.length; i += 4, j += 3) {
      let R = d[i], G = d[i + 1], B = d[i + 2];
      const glow = (R > 232 && G > 190 && B < 190) || (R === 255 && G === 74);
      if (!glow && !open[i / 4]) { R *= k[0]; G *= k[1]; B *= k[2]; }
      const dark = Math.max(0, 1 - (R * 0.3 + G * 0.59 + B * 0.11) / 105) * 0.6;
      tone[j] = R + (74 - R) * dark; tone[j + 1] = G + (68 - G) * dark; tone[j + 2] = B + (128 - B) * dark;
    }
    for (let y = 114; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 3, m = ((107 - Math.floor((y - 114) * 2.6)) * W + x) * 3;
      if (d[(y * W + x) * 4] !== 58) continue; // only the bare road reflects
      const a = 0.62 - (y - 114) * 0.012;
      for (let n = 0; n < 3; n++) tone[i + n] = tone[i + n] * (1 - a) + (tone[m + n] * 0.85 + [30, 26, 40][n]) * a;
    }
  }

  function stroke(s, i, angle, len = s.len, width = s.width) {
    let R = tone[i] + s.light + s.warm, G = tone[i + 1] + s.light, B = tone[i + 2] + s.light - s.warm;
    if (s.fleck) { R += (s.fleck[0] - R) * 0.28; G += (s.fleck[1] - G) * 0.28; B += (s.fleck[2] - B) * 0.28; }
    const x = (s.x + 0.5) * Q, y = (s.y + 0.5) * Q, dx = Math.cos(angle) * len / 2, dy = Math.sin(angle) * len / 2;
    const line = (ox, oy, w, l) => {
      paint.strokeStyle = `rgb(${(R + l) | 0},${(G + l) | 0},${(B + l) | 0})`; paint.lineWidth = w;
      paint.beginPath(); paint.moveTo(x - dx + ox, y - dy + oy); paint.lineTo(x + dx + ox, y + dy + oy); paint.stroke();
    };
    line(0, 0, width, 0);
    if (s.width > 5) line(-dy * 0.22, dx * 0.22 - 1, s.width * 0.22, 14); // a ridge of thicker paint
  }

  const near = (i, last) => last !== -1 && Math.abs(tone[i] - last[0]) + Math.abs(tone[i + 1] - last[1]) + Math.abs(tone[i + 2] - last[2]) < 24;
  const at = (x, y) => (Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))) * 3;
  const sum = i => tone[i] + tone[i + 1] + tone[i + 2];
  const diff = (a, b) => Math.abs(tone[a] - tone[b]) + Math.abs(tone[a + 1] - tone[b + 1]) + Math.abs(tone[a + 2] - tone[b + 2]);

  // Sky and road run sideways, walls run down
  const lie = s => (s.y > 107 ? s.turn * 0.35 : open[s.y * W + s.x] ? Math.sin(s.x / 26 + s.y / 13) * 0.45 + s.turn : Math.PI / 2 + s.turn * 1.3);

  // Only strokes whose colour has changed are painted again
  function brushwork(p) {
    mix(p);
    paint.lineCap = "round";
    if (fresh) { paint.fillStyle = `rgb(${tone[0] | 0},${tone[1] | 0},${tone[2] | 0})`; paint.fillRect(0, 0, canvas.width, canvas.height); }
    if (fresh) for (const s of WASH) stroke(s, at(s.x, s.y), lie(s));
    const redo = new Set();
    for (const s of BODY) {
      const i = at(s.x, s.y);
      if (!fresh && near(i, s.last)) continue;
      s.last = [tone[i], tone[i + 1], tone[i + 2]];
      stroke(s, i, lie(s));
      if (!fresh) for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) {
        const X = s.x + x, Y = s.y + y;
        if (X >= 0 && Y >= 0 && X < W && Y < H) redo.add(Y * W + X);
      }
    }
    for (const s of FINE) {
      const i = at(s.x, s.y), n = i / 3;
      if (!fresh && !redo.has(n) && near(i, s.last)) continue;
      s.last = [tone[i], tone[i + 1], tone[i + 2]];
      if (lettering[n] && !open[n]) { stroke(s, i, 0, 0.8, 4.4); s.on = true; continue; }
      let edge = false;
      for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-2, 0], [2, 0], [0, -2], [0, 2]]) if (diff(i, at(s.x + x, s.y + y)) > 80) { edge = true; break; }
      if (!edge && !s.on) continue;
      const gx = sum(at(s.x + 1, s.y)) - sum(at(s.x - 1, s.y)), gy = sum(at(s.x, s.y + 1)) - sum(at(s.x, s.y - 1));
      stroke(s, i, (gx || gy ? Math.atan2(gy, gx) + Math.PI / 2 : s.turn) + s.turn * 0.6, s.len, edge ? s.width : 6);
      s.on = edge;
    }
    // Snow falls in front of the painting
    page.drawImage(easel, 0, 0);
    page.fillStyle = "#f6f8ff";
    for (const [x, y, size] of flakes) { page.beginPath(); page.arc(x * Q, y * Q, size, 0, 7); page.fill(); }
    flakes = [];
    fresh = false;
  }

  // ---- The cities ----
  // rise and set are approximate local hours, January to December.
  const CITIES = [
    { name: "London", sun: 80, tz: "Europe/London", dog: 118,
      rise: [8, 7, 6, 6, 5, 4, 5, 6, 6, 7, 7, 8], set: [16, 17, 18, 20, 21, 21, 21, 20, 19, 18, 16, 15],
      label: "Marylebone brick townhouses, Dishoom, a dog, a red bus and a yellow racing car",
      skyline: londonSkyline, street: londonStreet, slow: bus, fast: racer, pace: 5, rest: 20 },
    { name: "New York", sun: 90, tz: "America/New_York", dog: 66,
      rise: [7, 6, 7, 6, 5, 5, 5, 6, 6, 7, 6, 7], set: [16, 17, 19, 19, 20, 20, 20, 19, 19, 18, 16, 16],
      label: "a brownstone, the White Horse Tavern, a hot dog cart, a dog and a yellow cab",
      skyline: nycSkyline, street: nycStreet, slow: cab, fast: (x, f) => bike(x, "#2f6db0", "#c5281c", f), pace: 2.4, rest: 60 },
    { name: "Toronto", sun: 85, tz: "America/Toronto", dog: 70,
      rise: [7, 7, 7, 6, 5, 5, 5, 6, 6, 7, 7, 7], set: [17, 17, 19, 20, 20, 21, 20, 20, 19, 18, 16, 16],
      label: "Trattoria Nervosa, a maple tree, a dog and a red streetcar under the CN Tower",
      skyline: torontoSkyline, street: torontoStreet, slow: streetcar, fast: (x, f) => bike(x, "#f3c93f", "#2f5d50", f), pace: 2.4, rest: 60 },
    { name: "San Francisco", sun: 97, tz: "America/Los_Angeles", dog: 81,
      rise: [7, 6, 7, 6, 6, 5, 6, 6, 6, 7, 6, 7], set: [17, 17, 19, 19, 20, 20, 20, 19, 19, 18, 17, 16],
      label: "painted Victorian houses, Blackwood, a dog and a cable car by the Golden Gate Bridge",
      skyline: sfSkyline, street: sfStreet, slow: cableCar, fast: driverless, pace: 2.4, rest: 60 },
  ];
  for (const city of CITIES) {
    city.clock = new Intl.DateTimeFormat("en-GB", { timeZone: city.tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    city.month = new Intl.DateTimeFormat("en-GB", { timeZone: city.tz, month: "numeric" });
  }

  let city = CITIES[0], f = 0, scene = "";

  function draw() {
    const m = Number(city.month.format(new Date())) - 1;
    const h = Number(city.clock.format(new Date()).slice(0, 2));
    const p = h === city.rise[m] || h === city.set[m] ? "dusk" : h > city.rise[m] && h < city.set[m] ? "day" : "night";
    const s = SKY[p];
    if (p + city.name !== scene) { scene = p + city.name; fresh = true; lettering.fill(0); }
    const sky = c.createLinearGradient(0, 0, 0, 92);
    s.bands.forEach((b, i) => sky.addColorStop(i / 3, b));
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    if (p === "night") {
      [[8, 9], [30, 14], [38, 28], [60, 8], [74, 20], [112, 12], [120, 26], [152, 32], [104, 34]].forEach(([x, y], i) =>
        r(x, y, 1, 1, i % 6 ? "#dfe4ff" : "#8790b8"));
      r(133, 11, 10, 6, "#f1edda"); r(135, 9, 6, 10, "#f1edda"); r(136, 12, 2, 2, "#d6d0b8"); r(139, 15, 2, 1, "#d6d0b8");
    } else if (p === "day") {
      r(132, 12, 12, 6, "#ffe58a"); r(135, 9, 6, 12, "#ffe58a"); r(133, 10, 10, 10, "#ffe58a");
      const d = (f / 12) % (W + 40) - 30; r(d, 18, 22, 4, "#eef5f7"); r(d + 5, 15, 10, 3, "#eef5f7");
    }
    if (p === "dusk") { r(city.sun - 4, 33, 8, 6, "#f4683c"); r(city.sun - 3, 32, 6, 8, "#f4683c"); }
    city.skyline(s.far, p, f);
    const before = c.getImageData(0, 0, W, H).data;
    city.street(s.lit, f, m);
    const after = c.getImageData(0, 0, W, H).data;
    for (let i = 0; i < open.length; i++) open[i] = before[i * 4] === after[i * 4] && before[i * 4 + 1] === after[i * 4 + 1] && before[i * 4 + 2] === after[i * 4 + 2];
    road();
    if (p === "dusk") for (let y = 117; y < H; y += 3) r(city.sun - 3 + Math.sin(y + f / 9) * 2, y, 7 - (y % 2) * 2, 1, "#f99a5a");
    dog(f, city.dog);
    if (still.matches) {
      city.fast(city.rest, f);
    } else {
      const t = f % 340;
      if (t < 225) city.slow(t - 60);
      if (t > 245) city.fast((t - 245) * city.pace - 45, f);
    }
    if (city.name === "Toronto" && (m === 11 || m < 2)) { r(0, 108, W, 1, "#f4f7fa"); snow(f); }
    brushwork(p);
  }

  // ---- Clock and city switcher ----
  const time = document.getElementById("time"), place = document.getElementById("place");
  const tick = () => { time.textContent = city.clock.format(new Date()); if (still.matches) draw(); };

  const menu = document.createElement("div");
  menu.className = "cities"; menu.setAttribute("role", "group"); menu.setAttribute("aria-label", "Choose a city");
  const buttons = CITIES.map(item => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = item.name;
    b.addEventListener("click", () => { show(item); try { sessionStorage.setItem("city", item.name); } catch {} });
    menu.append(b);
    return b;
  });
  canvas.parentElement.append(menu);

  function show(next) {
    city = next; f = 0;
    place.textContent = city.name;
    canvas.setAttribute("aria-label", `Impressionist painting of a ${city.name} street with ${city.label}`);
    buttons.forEach((b, i) => b.setAttribute("aria-pressed", CITIES[i] === city));
    tick(); draw();
  }

  let saved; try { saved = sessionStorage.getItem("city"); } catch {}
  show(CITIES.find(x => x.name === saved) || CITIES[0]);
  setInterval(tick, 5000);
  setInterval(() => { if (!document.hidden && !still.matches) { f++; draw(); } }, 80);
})();
