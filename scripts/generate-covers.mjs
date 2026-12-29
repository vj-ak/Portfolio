// Asset generator: bespoke editorial "plates" for project + blog covers.
// Vector illustrations match
// the site's paper, ink and red accent.
import sharp from 'sharp';
import path from 'path';

const W = 1600;
const H = 1000;

const C = {
  paper: '#F6F5F1',
  ink: '#1A1815',
  ink2: '#8A857A',
  body: '#CFCBC2',
  neutral: '#C7C2B8',
  line: '#D8D3CA',
  accent: '#DC143C',
  accentSoft: '#F0D1D7',
  card: '#FFFFFF',
  alt: '#FBFAF7',
  border: '#E4E1D9',
};

const R = (x, y, w, h, f, r = 8, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${extra}/>`;
const S = (x, y, w, h, stroke, r = 8, sw = 2, f = 'none') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${stroke}" stroke-width="${sw}"/>`;
const CIR = (cx, cy, r, f, extra = '') =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" ${extra}/>`;
const LINE = (x1, y1, x2, y2, stroke, sw = 2, extra = '') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`;
const lines = (x, y, ws, { gap = 20, h = 12, f = C.body } = {}) =>
  ws.map((w, i) => R(x, y + i * (h + gap), w, h, f, h / 2)).join('');

const grid = () =>
  `<g stroke="${C.border}" stroke-width="1" opacity="0.4">${[400, 800, 1200]
    .map((x) => LINE(x, 70, x, 930, C.border, 1))
    .join('')}</g>`;
const bg = () => R(0, 0, W, H, C.paper, 0) + grid();
const card = (x, y, w, h, { f = C.card, r = 18, stroke = C.border, sw = 2 } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${stroke}" stroke-width="${sw}"/>`;

const browser = (x, y, w, h) => {
  const ch = 56;
  return (
    card(x, y, w, h) +
    LINE(x, y + ch, x + w, y + ch, C.border, 2) +
    CIR(x + 30, y + ch / 2, 7, C.line) +
    CIR(x + 54, y + ch / 2, 7, C.line) +
    CIR(x + 78, y + ch / 2, 7, C.line) +
    S(x + 108, y + ch / 2 - 14, w - 230, 28, C.border, 14, 1.5, C.alt)
  );
};

const arrowR = (x1, y, x2, color, sw = 3) =>
  LINE(x1, y, x2 - 10, y, color, sw) +
  `<polygon points="${x2},${y} ${x2 - 12},${y - 7} ${x2 - 12},${y + 7}" fill="${color}"/>`;
const arrowDown = (x, y1, y2, color, sw = 3) =>
  LINE(x, y1, x, y2 - 10, color, sw) +
  `<polygon points="${x},${y2} ${x - 7},${y2 - 12} ${x + 7},${y2 - 12}" fill="${color}"/>`;
const trendUp = (x, y, color) =>
  `<polyline points="${x - 14},${y + 10} ${x - 2},${y - 6} ${x + 8},${y + 2} ${x + 20},${y - 14}" fill="none" stroke="${color}" stroke-width="3"/><polygon points="${x + 20},${y - 14} ${x + 8},${y - 14} ${x + 20},${y - 2}" fill="${color}"/>`;

const barChart = (x, y, w, h, vals, accentIndex) =>
  vals
    .map((v, i) => {
      const bw = (w / vals.length) * 0.5;
      const bx = x + i * (w / vals.length) + ((w / vals.length) - bw) / 2;
      const bh = Math.max(6, h * v);
      return R(bx, y + h - bh, bw, bh, i === accentIndex ? C.accent : C.neutral, 5);
    })
    .join('') + LINE(x, y + h, x + w, y + h, C.border, 2);

const lineChart = (x, y, w, h, vals, accentIndex) => {
  const step = w / (vals.length - 1);
  const pts = vals.map((v, i) => [Math.round(x + i * step), Math.round(y + h - h * v)]);
  const poly = pts.map((p) => p.join(',')).join(' ');
  const area = `<polygon points="${x},${y + h} ${poly} ${x + w},${y + h}" fill="${C.accentSoft}" opacity="0.55"/>`;
  const gl = [0.25, 0.5, 0.75].map((g) => LINE(x, y + h * g, x + w, y + h * g, C.border, 1, 'opacity="0.5"')).join('');
  const nodes = pts
    .map((p, i) => CIR(p[0], p[1], 5, i === accentIndex ? C.accent : C.card, `stroke="${C.accent}" stroke-width="2"`))
    .join('');
  return gl + area + `<polyline points="${poly}" fill="none" stroke="${C.accent}" stroke-width="3.5"/>` + nodes;
};

const donut = (cx, cy, r, frac) => {
  const c = 2 * Math.PI * r;
  return (
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.border}" stroke-width="16"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.accent}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${(c * frac).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"/>`
  );
};

// ---- Project: AI Wiki --------------------------------------------------------
function aiWikiCover() {
  let s = '';
  s += card(210, 300, 360, 470, { f: C.alt });
  s += card(185, 285, 360, 470, { f: C.alt });
  s += card(160, 270, 360, 470);
  s += R(196, 312, 150, 18, C.ink, 9);
  s += lines(196, 356, [290, 310, 270, 300, 260, 290, 250], { gap: 16, h: 11 });
  s += CIR(520, 700, 50, 'none', `stroke="${C.ink}" stroke-width="6"`);
  s += LINE(556, 736, 606, 786, C.ink, 7, 'stroke-linecap="round"');
  s += arrowR(600, 430, 800, C.accent, 3.5);
  s += CIR(700, 430, 7, C.accent);
  s += card(820, 300, 620, 470);
  s += CIR(864, 352, 20, C.accentSoft);
  s += R(898, 344, 150, 16, C.ink, 8);
  s += lines(860, 404, [540, 560, 520], { gap: 18, h: 14 });
  s += R(860, 476, 380, 16, C.accentSoft, 8);
  s += R(1252, 476, 18, 18, C.accent, 4);
  s += lines(860, 520, [560, 500], { gap: 18, h: 14 });
  s += R(1236, 520, 18, 18, C.accent, 4);
  s += S(860, 700, 120, 34, C.border, 17, 1.5, C.alt);
  s += R(1000, 700, 120, 34, C.accentSoft, 17);
  return s;
}

function aiWikiScreen() {
  const top = 226;
  let s = browser(150, 170, 1300, 660);
  s += R(150, top, 250, 604, C.alt, 0);
  s += R(170, top + 30, 210, 34, C.accentSoft, 8);
  s += lines(186, top + 82, [170, 150, 190, 160, 140], { gap: 26, h: 12 });
  s += card(440, top + 30, 540, 120);
  s += CIR(470, top + 66, 14, C.accentSoft);
  s += lines(500, top + 52, [430, 400], { gap: 16, h: 12 });
  s += card(900, top + 180, 520, 100, { f: C.accentSoft, stroke: C.accent });
  s += lines(930, top + 205, [440, 400], { gap: 16, h: 12, f: '#BE8E80' });
  s += card(440, top + 310, 650, 150);
  s += CIR(470, top + 346, 14, C.accentSoft);
  s += lines(500, top + 332, [560, 540], { gap: 16, h: 12 });
  s += R(500, top + 384, 300, 14, C.accentSoft, 7);
  s += R(812, top + 384, 16, 16, C.accent, 4);
  s += S(440, top + 520, 880, 48, C.border, 24, 1.5, C.alt);
  s += CIR(1360, top + 544, 24, C.accent);
  return s;
}

// ---- Project: Enterprise Dashboard ------------------------------------------
function enterpriseCover() {
  let s = '';
  [160, 560, 960].forEach((tx) => {
    s += card(tx, 250, 360, 150);
    s += R(tx + 30, 285, 130, 34, C.ink, 8);
    s += R(tx + 30, 335, 180, 12, C.body, 6);
    s += trendUp(tx + 300, 320, C.accent);
  });
  s += card(160, 430, 600, 410);
  s += barChart(200, 470, 520, 320, [0.45, 0.6, 0.5, 0.8, 0.62, 1, 0.72], 5);
  s += card(800, 430, 300, 410);
  s += donut(950, 630, 108, 0.68);
  s += lines(870, 776, [150, 120], { gap: 14, h: 10 });
  s += card(1140, 430, 300, 410);
  s += R(1170, 465, 240, 16, C.ink, 8);
  s += [0, 1, 2, 3, 4]
    .map((r) => lines(1170, 512 + r * 56, [240], { h: 12 }) + LINE(1170, 542 + r * 56, 1410, 542 + r * 56, C.border, 1))
    .join('');
  return s;
}

function enterpriseScreen() {
  const top = 226;
  let s = browser(150, 170, 1300, 660);
  s += R(150, top, 250, 604, C.alt, 0);
  s += [0, 1, 2, 3, 4, 5]
    .map(
      (i) =>
        R(176, top + 30 + i * 54, 26, 26, i === 0 ? C.accent : C.neutral, 6) +
        R(214, top + 36 + i * 54, 150, 14, i === 0 ? C.ink : C.body, 7),
    )
    .join('');
  s += R(430, top + 28, 220, 20, C.ink, 8);
  s += R(1250, top + 24, 170, 30, C.accentSoft, 15);
  s += [430, 680, 930, 1180]
    .map((kx) => card(kx, top + 80, 220, 110) + R(kx + 24, top + 108, 110, 26, C.ink, 7) + R(kx + 24, top + 148, 150, 10, C.body, 5))
    .join('');
  s += card(430, top + 220, 560, 300);
  s += lineChart(470, top + 260, 480, 210, [0.3, 0.45, 0.4, 0.6, 0.55, 0.75, 0.7, 0.9], 7);
  s += card(1010, top + 220, 410, 300);
  s += [0, 1, 2, 3]
    .map((r) => CIR(1044, top + 262 + r * 66, 10, r === 0 ? C.accent : C.neutral) + lines(1072, top + 252 + r * 66, [300, 240], { gap: 10, h: 10 }))
    .join('');
  return s;
}

// ---- Project: DevOps Insights -----------------------------------------------
function devopsCover() {
  let s = '';
  s += card(150, 240, 900, 600);
  s += lineChart(210, 320, 780, 440, [0.2, 0.32, 0.28, 0.48, 0.42, 0.66, 0.58, 0.8, 0.96], 8);
  s += card(1090, 240, 360, 600);
  s += R(1120, 275, 150, 16, C.ink, 8);
  s += [0, 1, 2, 3, 4, 5]
    .map((r) => CIR(1132, 336 + r * 78, 10, r % 3 === 0 ? C.accent : C.neutral) + lines(1156, 326 + r * 78, [250, 200], { gap: 10, h: 10 }))
    .join('');
  s += LINE(1090, 400, 990, 336, C.accent, 2, 'opacity="0.45"');
  s += LINE(1090, 560, 990, 420, C.accent, 2, 'opacity="0.3"');
  return s;
}

function devopsScreen() {
  const top = 226;
  let s = browser(150, 170, 1300, 660);
  s += R(150, top, 250, 604, C.alt, 0);
  s += lines(186, top + 44, [170, 150, 190, 160], { gap: 26, h: 12 });
  s += [430, 560, 690, 820]
    .map((px, i) => S(px, top + 28, 110, 32, i === 0 ? C.accent : C.border, 16, 1.5, i === 0 ? C.accentSoft : C.alt))
    .join('');
  s += card(430, top + 90, 560, 300);
  s += lineChart(470, top + 130, 480, 210, [0.25, 0.4, 0.35, 0.55, 0.5, 0.72, 0.66, 0.9], 7);
  s += card(1010, top + 90, 410, 300);
  s += [0, 1, 2, 3]
    .map((r) => CIR(1044, top + 132 + r * 64, 9, r === 1 ? C.accent : C.neutral) + lines(1068, top + 122 + r * 64, [300, 230], { gap: 10, h: 10 }))
    .join('');
  const py = top + 470;
  const xs = [470, 620, 770, 920, 1070];
  s += LINE(470, py, 1070, py, C.border, 3);
  s += xs
    .map((x, i) => CIR(x, py, 16, i === xs.length - 1 ? C.accent : C.card, `stroke="${i === xs.length - 1 ? C.accent : C.ink2}" stroke-width="3"`))
    .join('');
  return s;
}

// ---- Blog: RBAC --------------------------------------------------------------
function padlock(cx, cy) {
  return (
    `<path d="M ${cx - 70} ${cy} v -42 a 70 70 0 0 1 140 0 v 42" fill="none" stroke="${C.accent}" stroke-width="28" stroke-linecap="round"/>` +
    R(cx - 100, cy, 200, 180, C.ink, 24) +
    CIR(cx, cy + 78, 26, C.accent) +
    R(cx - 9, cy + 94, 18, 46, C.accent, 6)
  );
}
function rbacImg() {
  let s = card(170, 250, 760, 540);
  s += [0, 1, 2, 3, 4, 5].map((c) => R(300 + c * 95, 288, 60, 12, C.body, 6)).join('');
  const grant = [
    [1, 0, 1, 1, 0, 1],
    [1, 1, 0, 1, 0, 0],
    [0, 1, 1, 1, 1, 0],
    [1, 0, 0, 1, 1, 1],
  ];
  s += grant
    .map((row, r) => {
      const ry = 352 + r * 96;
      return (
        R(210, ry + 16, 70, 14, C.ink, 7) +
        row.map((g, c) => (g ? R(300 + c * 95, ry, 52, 52, C.accent, 10) : S(300 + c * 95, ry, 52, 52, C.border, 10, 2, C.alt))).join('')
      );
    })
    .join('');
  s += padlock(1200, 470);
  return s;
}

// ---- Blog: Grounding LLMs ----------------------------------------------------
function groundingImg() {
  let s = '';
  s += [
    [180, 300],
    [180, 470],
    [180, 640],
    [366, 386],
    [366, 556],
  ]
    .map(([x, y]) => card(x, y, 180, 120) + lines(x + 20, y + 28, [130, 110, 120], { gap: 10, h: 9 }))
    .join('');
  s += `<polygon points="640,300 900,300 806,470 734,470" fill="${C.alt}" stroke="${C.border}" stroke-width="2"/>`;
  s += S(748, 470, 44, 120, C.border, 0, 2, C.alt);
  s += arrowR(806, 512, 992, C.accent, 3.5);
  s += card(1000, 360, 420, 300);
  s += CIR(1082, 432, 34, C.accent);
  s += `<polyline points="1066,432 1078,444 1098,418" fill="none" stroke="${C.card}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += lines(1040, 496, [340, 300, 320], { gap: 16, h: 12 });
  s += R(1360, 496, 16, 16, C.accent, 4);
  return s;
}

// ---- Blog: CI/CD -------------------------------------------------------------
function cicdImg() {
  let s = '';
  const xs = [230, 480, 730, 980, 1230];
  const py = 370;
  s += LINE(230, py, 1230, py, C.border, 4);
  s += xs
    .map((x, i) => {
      const last = i === xs.length - 1;
      return (
        CIR(x, py, 44, last ? C.accent : C.card, `stroke="${last ? C.accent : C.ink}" stroke-width="4"`) +
        R(x - 16, py - 16, 32, 32, last ? C.card : C.neutral, 6)
      );
    })
    .join('');
  s += R(230, 540, 100, 12, C.body, 6);
  s += R(230, 566, 1000, 40, C.neutral, 20);
  s += R(230, 646, 100, 12, C.body, 6);
  s += R(230, 672, 700, 40, C.accent, 20);
  s += arrowDown(966, 606, 672, C.ink, 3);
  return s;
}

// ---- Blog: Three-VPS Architecture -------------------------------------------
function threeVpsImg() {
  let s = '';

  // Reverse proxy / TLS entrypoint (top center)
  const px = 520, py = 150, pw = 560, ph = 172;
  s += card(px, py, pw, ph);
  s += R(px + 40, py + 42, 150, 18, C.ink, 9);
  s += lines(px + 40, py + 86, [300, 250], { gap: 16, h: 12 });
  const lx = px + pw - 78, ly = py + 56;
  s += `<path d="M ${lx - 18} ${ly} v -14 a 18 18 0 0 1 36 0 v 14" fill="none" stroke="${C.accent}" stroke-width="7" stroke-linecap="round"/>`;
  s += R(lx - 26, ly, 52, 46, C.ink, 10);
  s += CIR(lx, ly + 20, 7, C.accent);

  // Load-balanced fan-out to three servers
  const busY = 402;
  const centers = [360, 800, 1240];
  s += LINE(px + pw / 2, py + ph, px + pw / 2, busY, C.accent, 3);
  s += LINE(centers[0], busY, centers[2], busY, C.accent, 3);
  s += centers.map((cx) => arrowDown(cx, busY, 458, C.accent, 3)).join('');
  s += centers.map((cx) => CIR(cx, busY, 7, C.accent)).join('');

  // Three VPS racks
  const rackY = 472, rackW = 380, rackH = 428;
  [170, 610, 1050].forEach((rx, i) => {
    const primary = i === 1;
    s += card(rx, rackY, rackW, rackH, primary ? { f: C.alt, stroke: C.accent, sw: 2.5 } : {});
    s += CIR(rx + 34, rackY + 46, 10, primary ? C.accent : C.neutral);
    s += R(rx + 58, rackY + 38, 150, 16, C.ink, 8);
    for (let u = 0; u < 4; u++) {
      const uy = rackY + 96 + u * 76;
      s += R(rx + 30, uy, rackW - 60, 56, C.card, 10, `stroke="${C.border}" stroke-width="1.5"`);
      s += CIR(rx + 58, uy + 28, 8, u === 0 ? C.accent : C.neutral);
      s += R(rx + 82, uy + 22, rackW - 168, 12, C.body, 6);
    }
  });

  return s;
}

// ---- Project: Notification Middleware --------------------------------------
function notificationMiddlewareCover() {
  let s = '';
  // left system: commerce & inventory
  s += card(140, 290, 300, 420);
  s += R(172, 322, 150, 16, C.ink, 8);
  s += [0, 1, 2]
    .map((r) =>
      [0, 1, 2]
        .map((c) =>
          R(172 + c * 70, 372 + r * 70, 54, 54, (r + c) % 3 === 0 ? C.accentSoft : C.alt, 8, `stroke="${C.border}" stroke-width="1.5"`),
        )
        .join(''),
    )
    .join('');
  s += lines(172, 604, [230, 190], { gap: 14, h: 12 });
  // right system: notifications
  s += card(1160, 290, 300, 420);
  s += R(1192, 322, 150, 16, C.ink, 8);
  const bx = 1300;
  const by = 430;
  s += `<path d="M ${bx} ${by - 40} c -34 0 -52 30 -52 68 v 26 h 104 v -26 c 0 -38 -18 -68 -52 -68 z" fill="${C.ink}"/>`;
  s += CIR(bx, by - 46, 9, C.ink);
  s += CIR(bx, by + 70, 12, C.accent);
  s += CIR(bx + 46, by - 42, 15, C.accent);
  s += lines(1192, 560, [230, 200, 220], { gap: 14, h: 12 });
  // center event pipeline
  const midY = 500;
  s += LINE(440, midY, 1160, midY, C.accent, 3);
  const nodes = [540, 730, 920];
  s += nodes.map((nx) => card(nx, midY - 52, 150, 104, { f: C.card })).join('');
  s += nodes.map((nx) => R(nx + 22, midY - 22, 106, 12, C.ink, 6) + R(nx + 22, midY + 4, 82, 10, C.body, 5)).join('');
  s += [478, 1092].map((dx) => CIR(dx, midY, 8, C.accent)).join('');
  s += arrowR(1078, midY, 1160, C.accent, 3);
  return s;
}

// ---- Project: Event Ingestion Pipeline -------------------------------------
function eventIngestionCover() {
  let s = '';
  const dots = [
    [180, 320], [244, 300], [306, 340], [200, 402], [272, 430], [336, 410],
    [190, 500], [252, 522], [322, 540], [212, 610], [286, 620], [196, 690], [306, 690],
  ];
  s += dots.map(([x, y], i) => CIR(x, y, 12, i % 3 === 0 ? C.accent : C.neutral)).join('');
  s += dots.filter((_, i) => i % 2 === 0).map(([x, y]) => LINE(x + 14, y, 520, 500, C.border, 1.5, 'opacity="0.5"')).join('');
  // buffer / queue
  s += card(520, 380, 180, 240);
  s += [0, 1, 2, 3].map((r) => R(548, 410 + r * 52, 124, 32, r === 0 ? C.accentSoft : C.alt, 6, `stroke="${C.border}" stroke-width="1.5"`)).join('');
  s += arrowR(700, 500, 780, C.accent, 3);
  // transform
  s += card(780, 420, 180, 160);
  s += lines(812, 456, [116, 96, 108], { gap: 12, h: 10 });
  s += arrowR(960, 500, 1040, C.accent, 3);
  // read store
  s += card(1040, 350, 380, 300);
  s += R(1072, 386, 150, 16, C.ink, 8);
  s += [0, 1, 2].map((r) => lines(1072, 430 + r * 44, [300], { h: 12 }) + LINE(1072, 460 + r * 44, 1388, 460 + r * 44, C.border, 1)).join('');
  s += barChart(1072, 566, 300, 52, [0.5, 0.7, 0.6, 0.9, 0.75, 1, 0.85], 5);
  return s;
}

// ---- Project: Customer Communication Modernization --------------------------
function customerCommunicationCover() {
  let s = '';
  // the message
  s += card(140, 340, 380, 320);
  s += `<polyline points="140,360 330,500 520,360" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>`;
  s += lines(180, 560, [220, 160], { gap: 16, h: 12 });
  s += arrowR(520, 500, 672, C.accent, 3.5);
  // the consent check
  s += CIR(790, 500, 110, C.card, `stroke="${C.accent}" stroke-width="5"`);
  s += `<polyline points="740,502 776,538 844,462" fill="none" stroke="${C.accent}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
  // the markets
  s += LINE(900, 500, 1000, 500, C.accent, 3.5) + LINE(1000, 290, 1000, 710, C.accent, 3.5);
  s += [290, 500, 710]
    .map(
      (y, i) =>
        arrowR(1000, y, 1090, C.accent, 3.5) +
        card(1100, y - 80, 360, 160) +
        CIR(1156, y, 24, i === 1 ? C.accent : C.accentSoft) +
        R(1204, y - 26, 150, 16, C.ink, 8) +
        lines(1204, y + 8, [210], { h: 12 }),
    )
    .join('');
  return s;
}

function foodyShopyCover() {
  const text = (x, y, label, size, fill = C.ink, weight = 600) =>
    `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}">${label}</text>`;
  const phone = (x) =>
    card(x, 286, 260, 506, { r: 28, stroke: C.neutral, sw: 3 }) +
    R(x + 102, 306, 56, 7, C.neutral, 3.5);

  let s = text(140, 179, 'Foody Shopy', 76);
  s += LINE(140, 219, 1460, 219, C.line, 2);
  s += R(140, 216, 114, 6, C.accent, 3);

  s += phone(140);
  s += text(163, 366, 'Order food', 31);
  s += R(162, 390, 216, 143, C.accentSoft, 12);
  s += CIR(270, 462, 49, C.card);
  s += `<path d="M243 462h54a27 27 0 0 1-54 0zm7-10c0-8 9-13 17-10 4-9 17-8 21 2m-30 37h24" fill="none" stroke="${C.accent}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += lines(163, 560, [143, 198, 174], { gap: 22 });
  s += R(162, 682, 216, 56, C.accent, 10);
  s += text(190, 718, 'Place order', 24, C.card);

  s += phone(428);
  s += text(451, 366, 'On delivery', 31);
  s += R(450, 390, 216, 225, C.alt, 12);
  s += `<path d="M468 445h180m-180 68h180m-180 64h180M500 403v198m70-198v198m54-198v198" fill="none" stroke="${C.line}" stroke-width="4"/>`;
  s += `<path d="M484 564h80v-90h59v-52" fill="none" stroke="${C.accent}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += CIR(484, 564, 9, C.card, `stroke="${C.accent}" stroke-width="4"`);
  s += CIR(623, 422, 10, C.accent);
  s += text(451, 668, 'Pickup  →  Drop-off', 22);
  s += lines(451, 694, [174, 125], { gap: 23 });

  s += browser(725, 286, 735, 506);
  s += text(767, 411, 'Manage orders', 38);
  s += text(767, 475, 'ORDER', 20) + text(944, 475, 'WORKFLOW', 20) + text(1250, 475, 'STATUS', 20);
  [['#1042', 'Customer order', 'Placed'], ['#1041', 'Restaurant prep', 'Preparing'], ['#1040', 'Rider delivery', 'Delivered']].forEach(([order, workflow, status], i) => {
    const y = 507 + i * 80;
    s += LINE(767, y - 12, 1417, y - 12, C.line, 2);
    s += text(767, y + 33, order, 24);
    s += text(944, y + 33, workflow, 24, C.ink, 400);
    s += R(1240, y + 1, 177, 47, i === 0 ? C.accentSoft : C.alt, 8);
    s += text(1253, y + 32, status, 23);
  });

  s += text(140, 846, 'Customer app', 28) + text(428, 846, 'Rider app', 28) + text(725, 846, 'Admin portal', 28);
  return s;
}

const wrap = (inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${bg()}${inner}</svg>`;

const jobs = [
  ['public/images/projects/foody-shopy-showcase.webp', foodyShopyCover()],
  ['public/images/projects/ai-wiki-cover.webp', aiWikiCover()],
  ['public/images/projects/ai-wiki-screen.webp', aiWikiScreen()],
  ['public/images/projects/enterprise-dashboard-cover.webp', enterpriseCover()],
  ['public/images/projects/enterprise-dashboard-screen.webp', enterpriseScreen()],
  ['public/images/projects/devops-insights-cover.webp', devopsCover()],
  ['public/images/projects/devops-insights-screen.webp', devopsScreen()],
  ['public/images/projects/notification-middleware-cover.webp', notificationMiddlewareCover()],
  ['public/images/projects/event-ingestion-cover.webp', eventIngestionCover()],
  ['public/images/projects/customer-communication-cover.webp', customerCommunicationCover()],
  ['public/assets/blogs/designing-rbac.webp', rbacImg()],
  ['public/assets/blogs/grounding-llms.webp', groundingImg()],
  ['public/assets/blogs/pragmatic-cicd.webp', cicdImg()],
  ['public/assets/blogs/three-vps-architecture.webp', threeVpsImg()],
];

const target = process.argv[2];
const selected = target ? jobs.filter(([out]) => path.basename(out) === target) : jobs;
if (!selected.length) throw new Error(`Unknown cover: ${target}`);

for (const [out, inner] of selected) {
  await sharp(Buffer.from(wrap(inner)))
    .webp({ quality: 90 })
    .toFile(path.join(process.cwd(), out));
  console.log('wrote', out);
}
