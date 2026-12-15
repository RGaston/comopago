// Genera los PNG de los íconos a partir de www/icon.svg (web, Android y Play Store).
import sharp from 'sharp';
import { mkdirSync, readFileSync } from 'node:fs';
const BG = '#1f3b5c';
const svg = readFileSync('www/icon.svg', 'utf8');
mkdirSync('www/icons', { recursive: true });
mkdirSync('assets', { recursive: true });
const png = (s, size, density = 600) => sharp(Buffer.from(s), { density }).resize(size, size).png();
for (const s of [192, 512]) await png(svg, s).toFile(`www/icons/icon-${s}.png`);
await png(svg, 1024).toFile('assets/icon-only.png');
// Ícono adaptativo de Android: fondo azul + dibujo a tamaño completo (Android recorta los bordes)
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: BG } }).png().toFile('assets/icon-background.png');
const fg = svg.replace(/<rect width="512" height="512" fill="[^"]+"\/>/, '');
await png(fg, 1024).toFile('assets/icon-foreground.png');
// Pantalla de inicio
await sharp({ create: { width: 2732, height: 2732, channels: 4, background: BG } })
  .composite([{ input: await png(fg, 1000).toBuffer() }]).png().toFile('assets/splash.png');
await sharp('assets/splash.png').toFile('assets/splash-dark.png');
console.log('Íconos listos');
