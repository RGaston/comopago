// Genera los PNG de los íconos a partir de www/icon.svg (web y Android).
import sharp from 'sharp';
import { mkdirSync, readFileSync } from 'node:fs';
const svg = readFileSync('www/icon.svg', 'utf8');
mkdirSync('www/icons', { recursive: true });
mkdirSync('assets', { recursive: true });
const png = (s, size, density = 400) => sharp(Buffer.from(s), { density }).resize(size, size).png();
for (const s of [192, 512]) await png(svg, s).toFile(`www/icons/icon-${s}.png`);
await png(svg, 1024, 800).toFile('assets/icon-only.png');
// Ícono adaptativo de Android: fondo celeste + billete más chico (zona segura)
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: '#dbe8f3' } }).png().toFile('assets/icon-background.png');
const fg = svg.replace('<rect width="512" height="512" fill="#dbe8f3"/>', '').replace('<g id="bill">', '<g id="bill" transform="translate(256 256) scale(.62) translate(-256 -256)">');
await png(fg, 1024, 800).toFile('assets/icon-foreground.png');
await sharp({ create: { width: 2732, height: 2732, channels: 4, background: '#dbe8f3' } })
  .composite([{ input: await png(svg.replace('fill="#dbe8f3"', 'fill="none"'), 900, 800).toBuffer() }]).png().toFile('assets/splash.png');
console.log('Íconos listos');
