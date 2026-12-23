import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

/**
 * Usage:
 *   node scripts/process-media.mjs [--out-root="d:\EGCO-Anna nagar east"] <slug>=<rawFilePath> [...]
 */
const rawArgs = process.argv.slice(2);
const outRootFlag = rawArgs.find((a) => a.startsWith('--out-root='));
const OUT_ROOT = outRootFlag
  ? outRootFlag.slice('--out-root='.length).replace(/^"|"$/g, '')
  : process.cwd();
const args = rawArgs.filter((a) => !a.startsWith('--out-root='));

const MANIFEST_PATH = path.resolve(OUT_ROOT, 'scripts/media-manifest.json');

if (args.length === 0) {
  console.error('Provide at least one slug=rawFilePath pair');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));

for (const pair of args) {
  const eqIndex = pair.indexOf('=');
  if (eqIndex === -1) continue;
  const slug = pair.slice(0, eqIndex).trim();
  const rawPath = pair.slice(eqIndex + 1).trim();
  const entry = manifest.assets.find((a) => a.slug === slug);
  if (!entry) {
    console.warn(`Unknown slug in manifest: ${slug}`);
    continue;
  }
  if (!fs.existsSync(rawPath)) {
    console.error(`Missing raw image for ${slug}: ${rawPath}`);
    continue;
  }

  const outPath = path.resolve(OUT_ROOT, entry.output);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  if (entry.type === 'hero') {
    await sharp(rawPath)
      .resize(1600, 900, { fit: 'cover', position: 'center' })
      .jpeg({ quality: 86, mozjpeg: true })
      .toFile(outPath);
  } else {
    await sharp(rawPath)
      .resize(800, 640, { fit: 'cover', position: 'center' })
      .webp({ quality: 84 })
      .toFile(outPath);
  }

  entry.status = 'done';
  entry.rawPath = rawPath;
  entry.source = 'studio-generated';
  console.log(`Processed ${slug} -> ${outPath}`);
}

// Ensure previously processed studio assets carry source metadata
for (const slug of ['hero-banner', 'curry-leaves-benedict']) {
  const e = manifest.assets.find((a) => a.slug === slug);
  if (e && e.status === 'done' && !e.source) {
    e.source = 'studio-generated';
  }
}

manifest.updatedAt = new Date().toISOString();
fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf-8');
