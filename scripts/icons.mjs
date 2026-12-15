// Genera los PNG de los íconos a partir de www/icon.svg (web y Android).
import sharp from 'sharp';
import { mkdirSync, readFileSync } from 'node:fs';
const svg = readFileSync('www/icon.svg');
mkdirSync('www/icons', { recursive: true });
mkdirSync('assets', { recursive: true });
for (const s of [192, 512]) await sharp(svg, { density: 300 }).resize(s, s).png().toFile(`www/icons/icon-${s}.png`);
await sharp(svg, { density: 600 }).resize(1024, 1024).png().toFile('assets/icon-only.png');
// Ícono adaptativo de Android: fondo rojo + círculo con R$ un poco más chico
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: '#e3120b' } }).png().toFile('assets/icon-background.png');
const fg = Buffer.from(svg.toString().replace('<rect width="512" height="512" rx="0" fill="#e3120b"/>', '').replace('r="168"', 'r="120"').replace('font-size="140"', 'font-size="100"').replace('y="300"', 'y="288"'));
await sharp(fg, { density: 600 }).resize(1024, 1024).png().toFile('assets/icon-foreground.png');
await sharp({ create: { width: 2732, height: 2732, channels: 4, background: '#e3120b' } }).composite([{ input: await sharp(svg, { density: 600 }).resize(800, 800).png().toBuffer() }]).png().toFile('assets/splash.png');
console.log('Íconos listos');
