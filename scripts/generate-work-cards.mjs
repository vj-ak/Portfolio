// Draws the pictures on the hero's 3D cards (components/sections/WorkFan.tsx): the customers the work is
// for, then the cloud, tools and AI models behind it. Each card is about 165px wide on the page and mostly
// shows its top left, so logos are large and the first ones matter most. Every product shown is in the
// skills list (lib/data/skills.ts); keep it that way. Logos are their owners' trademarks, used to name them.
//   node scripts/generate-work-cards.mjs
// Then render `still-stack.webp` again from the live scene.
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SiClaude, SiDocker, SiGithubcopilot, SiKubernetes, SiOpenai } from 'react-icons/si';

const W = 480;
const H = 672;
const OUT = 'public/images/work-cards';

const paper = '#F6F5F1';
const ink = '#1A1815';
const line = '#D8D3CA';

const rect = (x, y, w, h, fill, r = 8, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const text = (x, y, words, size, fill, weight = 600) =>
  `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}">${words}</text>`;
const picture = (x, y, w, h, png) => `<image x="${x}" y="${y}" width="${w}" height="${h}" href="data:image/png;base64,${png.toString('base64')}"/>`;

/** A single-colour brand mark. */
const mark = (Icon, color) => (x, y, size) =>
  `<g transform="translate(${x} ${y})">${renderToStaticMarkup(createElement(Icon, { size, color }))}</g>`;

/** A full-colour logo from public/images/technologies. */
async function logo(name) {
  const svg = fs.readFileSync(`public/images/technologies/${name}.svg`);
  const png = await sharp(svg, { density: 400 }).resize(360, 360, { fit: 'contain', background: '#0000' }).png().toBuffer();
  return (x, y, size) => picture(x, y, size, size, png);
}

const [azure, googleCloud, gemini, vsCode, jira] = await Promise.all(
  ['microsoft-azure', 'google-cloud', 'google-gemini-icon', 'visual-studio-code', 'jira'].map(logo),
);
const copilot = mark(SiGithubcopilot, ink);

/** freestocks.org, commons.wikimedia.org/wiki/File:Shopping_freak_(Unsplash).jpg (CC0). Mirrored to keep the hand in view. */
async function customers() {
  const photo = await sharp('scripts/assets/shopper.webp').flop().extract({ left: 0, top: 30, width: 400, height: 473 }).resize(W, H - 104).png().toBuffer();
  return rect(0, 0, W, H, ink, 0) + picture(0, 104, W, H - 104, photo) + text(36, 72, 'Customers', 48, '#FFFFFF');
}

function cloud() {
  const tile = (x, y, draw) => rect(x, y, 112, 112, '#FFFFFF', 20) + draw(x + 16, y + 16, 80);
  return (
    rect(0, 0, W, H, '#0B4F9E', 0) +
    text(36, 74, 'Cloud', 50, '#FFFFFF') +
    tile(28, 110, azure) +
    tile(150, 110, googleCloud)
  );
}

function assistant() {
  return (
    rect(0, 0, W, H, '#3B2A86', 0) +
    text(36, 74, 'Copilot', 50, '#FFFFFF') +
    `<circle cx="196" cy="226" r="112" fill="#FFFFFF"/>` +
    copilot(122, 152, 148)
  );
}

/** `inset` moves the rows' content right, clear of the portrait. */
function rows(items, { top, height, gap, size, font, inset = 24 }) {
  return items
    .map(([name, draw], i) => {
      const y = top + i * (height + gap);
      return rect(28, y, 424, height, '#FFFFFF', 20, `stroke="${line}" stroke-width="3"`) + draw(28 + inset, y + (height - size) / 2, size) + text(28 + inset + size + 24, y + height / 2 + font * 0.35, name, font, ink);
    })
    .join('');
}

function tools() {
  const items = [['VS Code', vsCode], ['Docker', mark(SiDocker, '#1D63ED')], ['Kubernetes', mark(SiKubernetes, '#326CE5')], ['Jira', jira]];
  return rect(0, 0, W, H, '#1F2933', 0) + text(36, 74, 'Tools', 50, '#FFFFFF') + rows(items, { top: 112, height: 112, gap: 18, size: 68, font: 42 });
}

function models() {
  const items = [['OpenAI', mark(SiOpenai, '#000000')], ['Claude', mark(SiClaude, '#D97757')], ['Gemini', gemini]];
  return rect(0, 0, W, H, paper, 0) + rect(0, 0, W, 100, ink, 0) + text(36, 68, 'AI models', 48, '#FFFFFF') + rows(items, { top: 128, height: 154, gap: 20, size: 96, font: 54, inset: 78 });
}

const cards = { customers, cloud, copilot: assistant, tools, models };
for (const [name, draw] of Object.entries(cards)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${await draw()}</svg>`;
  const { size } = await sharp(Buffer.from(svg)).webp({ quality: 86 }).toFile(path.join(OUT, `${name}.webp`));
  console.log(`wrote ${OUT}/${name}.webp`, size);
}
