/**
 * Gera os ícones PWA, o ícone Apple e a imagem de compartilhamento.
 * Uso: npm run icons
 */
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = (p) => path.join(root, p);

const mark = (size, { padding = 0, radius = 0.28, bg = true } = {}) => {
  const inner = size - padding * 2;
  const s = inner / 32;
  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#A78BFA"/><stop offset="0.55" stop-color="#8B5CF6"/><stop offset="1" stop-color="#6D28D9"/>
      </linearGradient>
    </defs>
    ${bg ? `<rect width="${size}" height="${size}" fill="#09090B"/>` : ""}
    <g transform="translate(${padding} ${padding}) scale(${s})">
      <rect width="32" height="32" rx="${32 * radius}" fill="url(#g)"/>
      <rect x="8.5" y="6.5" width="4" height="19" rx="2" fill="#fff"/>
      <circle cx="17.75" cy="19.25" r="5.25" fill="none" stroke="#fff" stroke-width="4"/>
      <circle cx="17.75" cy="19.25" r="1.25" fill="#fff"/>
    </g>
  </svg>`;
};

// Ícone "maskable": fundo cheio com a marca dentro da zona segura (80%).
const maskable = (size) => {
  const s = (size * 0.56) / 32;
  const o = size * 0.22;
  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#A78BFA"/><stop offset="0.55" stop-color="#8B5CF6"/><stop offset="1" stop-color="#6D28D9"/>
    </linearGradient></defs>
    <rect width="${size}" height="${size}" fill="url(#g)"/>
    <g transform="translate(${o} ${o}) scale(${s})">
      <rect x="8.5" y="6.5" width="4" height="19" rx="2" fill="#fff"/>
      <circle cx="17.75" cy="19.25" r="5.25" fill="none" stroke="#fff" stroke-width="4"/>
      <circle cx="17.75" cy="19.25" r="1.25" fill="#fff"/>
    </g>
  </svg>`;
};

const og = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <radialGradient id="r" cx="0.15" cy="0.1" r="0.9">
      <stop offset="0" stop-color="#8B5CF6" stop-opacity="0.45"/><stop offset="1" stop-color="#09090B" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#A78BFA"/><stop offset="0.55" stop-color="#8B5CF6"/><stop offset="1" stop-color="#6D28D9"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#09090B"/>
  <rect width="1200" height="630" fill="url(#r)"/>
  <g transform="translate(96 150) scale(4)">
    <rect width="32" height="32" rx="9" fill="url(#g)"/>
    <rect x="8.5" y="6.5" width="4" height="19" rx="2" fill="#fff"/>
    <circle cx="17.75" cy="19.25" r="5.25" fill="none" stroke="#fff" stroke-width="4"/>
    <circle cx="17.75" cy="19.25" r="1.25" fill="#fff"/>
  </g>
  <text x="96" y="390" font-family="Helvetica, Arial, sans-serif" font-size="104" font-weight="700" fill="#FAFAFA" letter-spacing="-4">bora<tspan fill="#A78BFA">peba</tspan></text>
  <text x="100" y="458" font-family="Helvetica, Arial, sans-serif" font-size="40" fill="#A1A1AA">Sua cidade. Suas experiências.</text>
  <text x="100" y="540" font-family="Helvetica, Arial, sans-serif" font-size="26" fill="#71717A">Parauapebas · PA</text>
</svg>`;

await mkdir(out("public/icons"), { recursive: true });
const png = (svg, size) => sharp(Buffer.from(svg)).resize(size, size).png().toBuffer();

await writeFile(out("public/icons/icon-192.png"), await png(mark(192, { padding: 16 }), 192));
await writeFile(out("public/icons/icon-512.png"), await png(mark(512, { padding: 44 }), 512));
await writeFile(out("public/icons/maskable-512.png"), await png(maskable(512), 512));
await writeFile(out("src/app/apple-icon.png"), await png(maskable(180), 180));
await writeFile(out("src/app/icon.png"), await png(mark(64, { bg: false }), 64));
await writeFile(out("public/og.png"), await sharp(Buffer.from(og)).png().toBuffer());
console.log("Ícones gerados.");
