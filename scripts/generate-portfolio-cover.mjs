// One-off asset generator: renders an editorial "cover" for the portfolio
// project tile so it reflects the current design instead of the old screenshot.
import sharp from 'sharp';
import path from 'path';

const W = 1600;
const H = 1000;

const c = {
  paper: '#F6F5F1',
  ink: '#1A1815',
  body: '#CFCBC2',
  accent: '#B4482E',
  border: '#E4E1D9',
  portrait: '#ECE8E1',
  portraitBorder: '#DAD6CC',
};

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${c.paper}"/>

  <!-- editorial column grid -->
  <g stroke="${c.border}" stroke-width="1" opacity="0.5">
    <line x1="400" y1="80" x2="400" y2="920"/>
    <line x1="672" y1="80" x2="672" y2="920"/>
    <line x1="944" y1="80" x2="944" y2="920"/>
    <line x1="1216" y1="80" x2="1216" y2="920"/>
  </g>

  <!-- top bar -->
  <circle cx="140" cy="160" r="9" fill="${c.accent}"/>
  <rect x="166" y="151" width="190" height="18" rx="5" fill="${c.ink}" opacity="0.85"/>
  <g fill="${c.ink}" opacity="0.3">
    <rect x="1104" y="154" width="54" height="12" rx="6"/>
    <rect x="1178" y="154" width="54" height="12" rx="6"/>
    <rect x="1252" y="154" width="54" height="12" rx="6"/>
  </g>
  <rect x="1330" y="142" width="142" height="38" rx="19" fill="${c.accent}"/>

  <!-- hero headline -->
  <g fill="${c.ink}">
    <rect x="128" y="340" width="780" height="48" rx="8"/>
    <rect x="128" y="404" width="910" height="48" rx="8"/>
    <rect x="128" y="468" width="560" height="48" rx="8"/>
  </g>
  <rect x="128" y="548" width="132" height="12" rx="6" fill="${c.accent}"/>

  <!-- intro paragraph -->
  <g fill="${c.body}">
    <rect x="128" y="606" width="700" height="14" rx="7"/>
    <rect x="128" y="636" width="650" height="14" rx="7"/>
    <rect x="128" y="666" width="540" height="14" rx="7"/>
  </g>

  <!-- call to action -->
  <rect x="128" y="724" width="176" height="48" rx="24" fill="${c.accent}"/>
  <rect x="320" y="724" width="176" height="48" rx="24" fill="none" stroke="${c.ink}" stroke-width="2"/>

  <!-- portrait plate -->
  <rect x="1080" y="300" width="392" height="560" rx="16" fill="${c.portrait}" stroke="${c.portraitBorder}" stroke-width="2"/>
  <rect x="1104" y="326" width="46" height="8" rx="4" fill="${c.accent}" opacity="0.85"/>

  <!-- footer hairline + tags -->
  <line x1="128" y1="908" x2="1472" y2="908" stroke="${c.border}" stroke-width="1.5"/>
  <g fill="none" stroke="${c.portraitBorder}" stroke-width="1.5">
    <rect x="128" y="932" width="96" height="30" rx="15"/>
    <rect x="240" y="932" width="112" height="30" rx="15"/>
    <rect x="368" y="932" width="86" height="30" rx="15"/>
    <rect x="470" y="932" width="104" height="30" rx="15"/>
  </g>
</svg>`;

const out = path.join(process.cwd(), 'public', 'images', 'projects', 'portfolio-monograph.webp');
await sharp(Buffer.from(svg)).webp({ quality: 92 }).toFile(out);
console.log('Wrote', out);
