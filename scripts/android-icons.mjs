// Ícono adaptativo de Android a tamaño completo (sin el margen extra que agrega @capacitor/assets).
// Android muestra el 66% central de la capa de 108dp, recortado con la forma del launcher.
import sharp from 'sharp';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const RES = 'android/app/src/main/res';
const BG = '#1f3b5c';
const svg = readFileSync('www/icon.svg', 'utf8');
const fg = svg.replace(/<rect width="512" height="512" fill="[^"]+"\/>/, '');
const D = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [d, k] of Object.entries(D)) {
  const s = Math.round(108 * k), dir = `${RES}/mipmap-${d}`;
  if (!existsSync(dir)) continue;
  await sharp(Buffer.from(fg), { density: 600 }).resize(s, s).png().toFile(`${dir}/ic_launcher_foreground.png`);
  await sharp({ create: { width: s, height: s, channels: 4, background: BG } }).png().toFile(`${dir}/ic_launcher_background.png`);
}
const xml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@mipmap/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
`;
for (const f of ['ic_launcher.xml', 'ic_launcher_round.xml']) writeFileSync(`${RES}/mipmap-anydpi-v26/${f}`, xml);
console.log('Ícono adaptativo de Android listo');
