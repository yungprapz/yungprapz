// A small pixel London. The sky and windows follow the real time in London.
(() => {
  const canvas = document.getElementById("london");
  if (!canvas) return;
  const c = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };

  const clock = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const month = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", month: "numeric" });
  const now = () => clock.format(new Date());

  const SKY = {
    day:   { bands: ["#7fb4d6", "#93c2dd", "#abd0e2", "#c6dfe6"], far: "#86a9bb", lit: false },
    dusk:  { bands: ["#46406f", "#7f5480", "#c8737a", "#f0aa73"], far: "#59446b", lit: true },
    night: { bands: ["#10142b", "#151b38", "#1c2445", "#263052"], far: "#2f3a5e", lit: true },
  };
  // Approximate sunrise and sunset hours in London, January to December.
  const RISE = [8, 7, 6, 6, 5, 4, 5, 6, 6, 7, 7, 8];
  const SET = [16, 17, 18, 20, 21, 21, 21, 20, 19, 18, 16, 15];
  function phase() {
    const h = Number(now().slice(0, 2));
    const m = Number(month.format(new Date())) - 1;
    if (h === RISE[m] || h === SET[m]) return "dusk";
    return h > RISE[m] && h < SET[m] ? "day" : "night";
  }

  function skyline(col) {
    // Elizabeth Tower
    r(12, 34, 9, 60, col); r(11, 32, 11, 3, col); r(13, 27, 7, 5, col); r(15, 22, 3, 5, col); r(16, 18, 1, 4, col);
    // St Paul's
    r(43, 50, 26, 44, col); r(48, 45, 16, 5, col); r(50, 41, 12, 4, col); r(53, 38, 6, 3, col); r(55, 31, 2, 7, col);
    // The Shard
    for (let i = 0; i < 70; i++) { const w = 1 + Math.floor(i / 5); r(90 - w / 2, 14 + i, w, 1, col); }
    // The Gherkin
    [4, 7, 9, 11, 12, 13, 13, 13, 13, 12, 12].forEach((w, i) => r(146 - w / 2, 36 + i * 5, w, 5, col));
  }

  function windows(x, y, cols, dx, lit, seed) {
    for (let i = 0; i < cols; i++) {
      const on = lit && (i + seed) % 3 !== 0;
      r(x + i * dx - 1, y - 1, 8, 11, "#e9e2d0");
      r(x + i * dx, y, 6, 9, on ? "#f7cf6b" : "#40536a");
      r(x + i * dx, y + 4, 6, 1, "#e9e2d0");
    }
  }

  function street(lit, f) {
    // Brick terrace
    r(4, 57, 44, 51, "#9c4f3c");
    for (let y = 60; y < 106; y += 4) for (let x = 4 + (y % 8 ? 0 : 3); x < 46; x += 7) r(x, y, 3, 1, "#864231");
    r(3, 55, 46, 3, "#d8cfbb"); r(8, 48, 8, 7, "#7d3e2f"); r(9, 46, 2, 2, "#c4734f"); r(13, 46, 2, 2, "#c4734f");
    windows(9, 63, 3, 14, lit, 1); windows(9, 80, 3, 14, lit, 2);
    r(20, 94, 10, 14, "#e9e2d0"); r(21, 95, 8, 13, "#2f5d50"); r(27, 101, 1, 1, "#f3e27a");
    // Noodle shop
    r(48, 62, 50, 46, "#3b4a5c"); r(47, 60, 52, 3, "#2b3746");
    windows(54, 67, 3, 16, lit, 1);
    r(51, 91, 32, 14, lit ? "#f9d77e" : "#7d97a6"); r(66, 91, 1, 14, "#2b3746");
    r(86, 90, 9, 18, "#b5402f"); r(88, 93, 5, 7, lit ? "#f9d77e" : "#7d97a6");
    for (let i = 0; i < 12; i++) r(49 + i * 4, 82, 4, 7, i % 2 ? "#f7f4ea" : "#f3c93f");
    // Bowl in the shop window, with steam
    r(53, 99, 11, 2, "#c0392b"); r(54, 101, 9, 2, "#c0392b"); r(56, 103, 5, 1, "#8f2a20"); r(54, 98, 9, 1, "#fff3c4");
    const s = Math.floor(f / 5) % 2; r(56 + s, 93, 1, 3, "#ffffff"); r(60 - s, 92, 1, 3, "#ffffff");
    // Stucco house
    r(98, 52, 38, 56, "#e6dfcf"); r(97, 50, 40, 3, "#cfc6b2"); r(98, 88, 38, 1, "#cfc6b2");
    windows(104, 58, 2, 18, lit, 1); windows(104, 74, 2, 18, lit, 2);
    r(102, 92, 10, 16, "#cfc6b2"); r(103, 93, 8, 15, "#26364f");
    // Phone box
    r(141, 86, 13, 22, "#c5281c"); r(140, 85, 15, 2, "#a11d13"); r(143, 90, 9, 14, lit ? "#ffe9a8" : "#a9c4cf");
    for (let i = 0; i < 3; i++) r(143, 93 + i * 4, 9, 1, "#c5281c");
    r(147, 90, 1, 14, "#c5281c");
    // Pavement and road
    r(0, 108, W, 6, "#8d8a83"); r(0, 113, W, 1, "#6c6963"); r(0, 114, W, H - 114, "#3a3b40");
    for (let x = 4; x < W; x += 18) r(x, 123, 9, 1, "#c9c5b8");
  }

  function dog(f) {
    const up = Math.floor(f / 3) % 2, x = 118, y = 103, b = "#a8662c";
    r(x, y, 9, 4, b); r(x, y + 4, 2, 3, b); r(x + 7, y + 4, 2, 3, b);
    r(x + 8, y - 4, 5, 5, b); r(x + 8, y - 4, 2, 4, "#6a3f19"); r(x + 13, y - 1, 1, 1, "#1c1b19"); r(x + 11, y - 3, 1, 1, "#1c1b19");
    r(x + 7, y, 2, 1, "#c5281c"); r(x - 1, y - 1 - up, 1, 2, b); r(x - 2, y - 2 - up, 1, 1, b);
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

  let f = 0;
  function draw() {
    const p = phase(), s = SKY[p];
    s.bands.forEach((b, i) => r(0, i * 24, W, 24, b));
    r(0, 96, W, 12, s.bands[3]);
    if (p === "night") {
      [[8, 9], [30, 14], [38, 28], [60, 8], [74, 20], [112, 12], [120, 26], [152, 32], [104, 34]].forEach(([x, y], i) =>
        r(x, y, 1, 1, (Math.floor(f / 8) + i) % 6 ? "#dfe4ff" : "#8790b8"));
      r(133, 11, 10, 6, "#f1edda"); r(135, 9, 6, 10, "#f1edda"); r(136, 12, 2, 2, "#d6d0b8"); r(139, 15, 2, 1, "#d6d0b8");
    } else if (p === "day") {
      r(132, 12, 12, 6, "#ffe58a"); r(135, 9, 6, 12, "#ffe58a"); r(133, 10, 10, 10, "#ffe58a");
      const d = (f / 12) % (W + 40) - 30; r(d, 18, 22, 4, "#eef5f7"); r(d + 5, 15, 10, 3, "#eef5f7");
    }
    skyline(s.far);
    street(s.lit, f);
    dog(f);
    if (still.matches) { racer(20); return; }
    const t = f % 340;
    if (t < 220) bus(t - 45);
    if (t > 245) racer((t - 245) * 5 - 45);
  }

  const time = document.getElementById("time");
  const tick = () => { time.textContent = now(); if (still.matches) draw(); };
  tick(); draw();
  setInterval(tick, 5000);
  setInterval(() => { if (!document.hidden && !still.matches) { f++; draw(); } }, 80);
})();
