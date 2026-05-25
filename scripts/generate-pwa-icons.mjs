import sharp from 'sharp';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ICONS_DIR = resolve(__dirname, '..', 'public', 'icons');

const TARGETS = [
  { src: 'pwa-192x192.svg', out: 'pwa-192x192.png', size: 192 },
  { src: 'pwa-512x512.svg', out: 'pwa-512x512.png', size: 512 },
  { src: 'maskable-icon-512x512.svg', out: 'maskable-icon-512x512.png', size: 512 },
  { src: 'apple-touch-icon.svg', out: 'apple-touch-icon.png', size: 180 }
];

async function convert({ src, out, size }) {
  const svgPath = resolve(ICONS_DIR, src);
  const pngPath = resolve(ICONS_DIR, out);
  const svgBuf = await readFile(svgPath);
  const pngBuf = await sharp(svgBuf, { density: 384 })
    .resize(size, size, { fit: 'cover' })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer();
  await writeFile(pngPath, pngBuf);
  console.log(`✓ ${src} → ${out} (${size}×${size}, ${pngBuf.length} bytes)`);
}

async function main() {
  await mkdir(ICONS_DIR, { recursive: true });
  for (const t of TARGETS) {
    await convert(t);
  }
  console.log('\nAll PWA PNG icons generated.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
