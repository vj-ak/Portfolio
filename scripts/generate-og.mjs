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
  accent: '#B4482E',
  border: '#E4E1D9',
};
const photoW = 470;

const portrait = await sharp('public/images/profile.webp')
  .resize(photoW, H, { fit: 'cover', position: 'top' })
  .toBuffer();

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="${C.paper}"/>
  <line x1="${W - photoW - 2}" y1="0" x2="${W - photoW - 2}" y2="${H}" stroke="${C.accent}" stroke-width="3"/>
  <circle cx="84" cy="118" r="7" fill="${C.accent}"/>
  <text x="104" y="126" font-family="Arial, Helvetica, sans-serif" font-size="21" letter-spacing="3" fill="${C.ink2}">SOFTWARE ENGINEER / SYSTEMS BUILDER</text>
  <text x="78" y="252" font-family="Georgia, 'Times New Roman', serif" font-size="84" fill="${C.ink}">Vijay Akash M</text>
  <rect x="82" y="286" width="120" height="8" rx="4" fill="${C.accent}"/>
  <text x="82" y="360" font-family="Arial, Helvetica, sans-serif" font-size="29" fill="${C.ink2}">Systems that hold up in production,</text>
  <text x="82" y="400" font-family="Arial, Helvetica, sans-serif" font-size="29" fill="${C.ink2}">and move the numbers that matter.</text>
  <text x="82" y="574" font-family="Arial, Helvetica, sans-serif" font-size="23" letter-spacing="2" fill="${C.ink}">vijayakash.com</text>
</svg>`;

const out = path.join(process.cwd(), 'public', 'og-image.png');
await sharp(Buffer.from(svg))
  .composite([{ input: portrait, left: W - photoW, top: 0 }])
  .png()
  .toFile(out);
console.log('wrote', out);
