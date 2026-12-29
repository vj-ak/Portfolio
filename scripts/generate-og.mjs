// Generates the social share (Open Graph) card: 1200x630 PNG with the
// wordmark, tagline, and portrait composited on the right.
import sharp from 'sharp';
import path from 'path';

const W = 1200;
const H = 630;
const C = {
  paper: '#F6F5F1',
  ink: '#1A1815',
  ink2: '#575249',
  accent: '#DC143C',
};
const photoW = 552;
const photoH = 437;
const photoLeft = W - photoW - 16;
const photoTop = (H - photoH) / 2;

const portrait = await sharp('public/images/profile-halftone.webp')
  .resize(photoW, photoH)
  .toBuffer();

const copy = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <circle cx="84" cy="118" r="7" fill="${C.accent}"/>
  <text x="104" y="126" font-family="Arial, Helvetica, sans-serif" font-size="21" letter-spacing="3" fill="${C.ink2}">AI FORWARD DEPLOYED ENGINEERING</text>
  <text x="78" y="252" font-family="Georgia, 'Times New Roman', serif" font-size="84" fill="${C.ink}">Vijay Akash M</text>
  <rect x="82" y="286" width="120" height="8" rx="4" fill="${C.accent}"/>
  <text x="82" y="360" font-family="Arial, Helvetica, sans-serif" font-size="29" fill="${C.ink2}">Grounded AI and the systems</text>
  <text x="82" y="400" font-family="Arial, Helvetica, sans-serif" font-size="29" fill="${C.ink2}">that make it useful.</text>
  <text x="82" y="574" font-family="Arial, Helvetica, sans-serif" font-size="23" letter-spacing="2" fill="${C.ink}">vijayakash.com</text>
</svg>`;

const out = path.join(process.cwd(), 'public', 'og-image.png');
await sharp({ create: { width: W, height: H, channels: 4, background: C.paper } })
  .composite([
    { input: portrait, left: photoLeft, top: Math.floor(photoTop), blend: 'multiply' },
    { input: Buffer.from(copy) },
  ])
  .png()
  .toFile(out);
console.log('wrote', out);
