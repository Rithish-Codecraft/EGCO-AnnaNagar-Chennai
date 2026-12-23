import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const DISHES = [
  { slug: 'classic-blt-sourdough', query: 'BLT bacon lettuce tomato sandwich' },
  { slug: 'carbonara-ramen', query: 'ramen noodles egg yolk bowl' },
  { slug: 'aglio-olio-spaghetti', query: 'spaghetti aglio olio garlic pasta' },
  { slug: 'creamy-alfredo-penne', query: 'creamy alfredo penne mushroom pasta' },
  { slug: 'basil-pesto-pasta', query: 'basil pesto pasta cherry tomatoes' },
  { slug: 'caramelized-butter-french-toast', query: 'french toast maple syrup berries' },
  { slug: 'nutella-chocochip-waffle', query: 'belgian waffle chocolate ice cream' },
  { slug: 'mixed-berry-smoothie-bowl', query: 'berry smoothie bowl granola' },
  { slug: 'biscoff-choco-bombon', query: 'espresso chocolate glass coffee' },
  { slug: 'artisan-cappuccino', query: 'cappuccino latte art ceramic cup' },
  { slug: 'salted-caramel-latte', query: 'caramel latte coffee cup' },
  { slug: 'canned-salted-caramel-cold-coffee', query: 'iced caramel coffee glass' },
  { slug: 'strawberry-matcha-latte', query: 'iced matcha latte glass' },
];

const rawArgs = process.argv.slice(2);
const outRootFlag = rawArgs.find((a) => a.startsWith('--out-root='));
const OUT_ROOT = outRootFlag
  ? outRootFlag.slice('--out-root='.length).replace(/^"|"$/g, '')
  : process.cwd();
const pickFlag = rawArgs.find((a) => a.startsWith('--pick='));
const pickIndex = pickFlag ? Math.max(0, parseInt(pickFlag.split('=')[1], 10) || 0) : 0;
const customQueryFlag = rawArgs.find((a) => a.startsWith('--query='));
const customQuery = customQueryFlag ? customQueryFlag.slice('--query='.length) : null;
const onlySlugs = rawArgs.filter((a) => !a.startsWith('--'));

const RAW_DIR = path.resolve(process.cwd(), 'raw-images');
const OUT_DIR = path.resolve(OUT_ROOT, 'public/images/dishes');
const MANIFEST_PATH = path.resolve(OUT_ROOT, 'scripts/media-manifest.json');

fs.mkdirSync(RAW_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8'));

const targetDishes =
  onlySlugs.length > 0 ? DISHES.filter((d) => onlySlugs.includes(d.slug)) : DISHES;

const HEADERS = {
  'User-Agent': 'EGCO-MediaFetcher/1.0 (https://egco-anna-nagar-east.vercel.app)',
  Accept: 'application/json',
};

async function searchOpenverse(query) {
  const url = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(
    query
  )}&aspect_ratio=wide&page_size=12`;
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) return [];
  const data = await res.json();
  return (data.results || [])
    .filter((r) => r && r.url && (r.width || 0) >= 800 && /\.(jpe?g|png|webp)(\?|$)/i.test(r.url))
    .map((r) => ({
      url: r.url,
      width: r.width,
      height: r.height,
      id: r.id,
      provider: 'openverse-cc',
    }));
}

async function searchWikimedia(query) {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
    query
  )}&gsrlimit=12&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=1200&format=json`;
  const res = await fetch(url, { headers: HEADERS });
  if (!res.ok) return [];
  const data = await res.json();
  const pages = Object.values(data.query?.pages || {});
  return pages
    .map((p) => p.imageinfo?.[0])
    .filter(
      (ii) =>
        ii &&
        (ii.thumburl || ii.url) &&
        ii.width >= 800 &&
        ii.width >= ii.height * 0.9 &&
        /^image\/(jpeg|png|webp)$/i.test(ii.mime || '')
    )
    .map((ii) => ({
      url: ii.thumburl || ii.url,
      width: ii.width,
      height: ii.height,
      id: ii.url,
      provider: 'wikimedia-commons',
    }));
}

for (const dish of targetDishes) {
  const q = customQuery && onlySlugs.length === 1 ? customQuery : dish.query;
  let candidates = [];
  try {
    candidates = await searchOpenverse(q);
  } catch {
    candidates = [];
  }
  if (candidates.length <= pickIndex) {
    try {
      const wm = await searchWikimedia(q);
      candidates = [...candidates, ...wm];
    } catch {
      // ignore
    }
  }

  let saved = false;
  for (let offset = 0; offset < Math.min(4, candidates.length); offset++) {
    const idx = (pickIndex + offset) % candidates.length;
    const chosen = candidates[idx];
    try {
      const imgRes = await fetch(chosen.url, {
        headers: { 'User-Agent': HEADERS['User-Agent'] },
      });
      if (!imgRes.ok) continue;
      const buf = Buffer.from(await imgRes.arrayBuffer());
      if (buf.length < 15000) continue;

      const rawPath = path.join(RAW_DIR, `${dish.slug}.jpg`);
      const outPath = path.join(OUT_DIR, `${dish.slug}.webp`);
      fs.writeFileSync(rawPath, buf);

      await sharp(buf)
        .rotate()
        .resize(800, 640, { fit: 'cover', position: 'center' })
        .modulate({ saturation: 1.05 })
        .webp({ quality: 84 })
        .toFile(outPath);

      const entry = manifest.assets.find((a) => a.slug === dish.slug);
      if (entry) {
        entry.status = 'done';
        entry.rawPath = rawPath;
        entry.source = chosen.provider;
        entry.sourceUrl = chosen.url;
      }
      console.log(`[OK] ${dish.slug} <- ${chosen.provider} (${chosen.width}x${chosen.height})`);
      saved = true;
      break;
    } catch {
      continue;
    }
  }

  if (!saved) {
    console.error(`[FAIL] Could not download valid photo for ${dish.slug}`);
    process.exitCode = 1;
  }
}

manifest.updatedAt = new Date().toISOString();
fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf-8');

// Build contact sheet (4 cols x 4 rows) for visual verification
const COLS = 4;
const TILE_W = 360;
const TILE_H = 288;
const LABEL_H = 32;
const CELL_H = TILE_H + LABEL_H;
const ROWS = Math.ceil(DISHES.length / COLS);

const composites = [];
for (let i = 0; i < DISHES.length; i++) {
  const dish = DISHES[i];
  const webpPath = path.join(OUT_DIR, `${dish.slug}.webp`);
  if (!fs.existsSync(webpPath)) continue;

  const col = i % COLS;
  const row = Math.floor(i / COLS);
  const left = col * TILE_W;
  const top = row * CELL_H;

  const resized = await sharp(webpPath)
    .resize(TILE_W - 8, TILE_H - 8, { fit: 'cover' })
    .toBuffer();

  const labelSvg = Buffer.from(
    `<svg width="${TILE_W}" height="${LABEL_H}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${TILE_W}" height="${LABEL_H}" fill="#1C1510"/>
      <text x="12" y="21" font-family="Arial, sans-serif" font-size="12" font-weight="700" fill="#F2DFC4">${i + 1}. ${dish.slug}</text>
    </svg>`
  );

  composites.push({ input: resized, left: left + 4, top: top + 4 });
  composites.push({ input: labelSvg, left, top: top + TILE_H });
}

const sheetPath = path.join(RAW_DIR, 'remaining-13-sheet.jpg');
await sharp({
  create: {
    width: COLS * TILE_W,
    height: ROWS * CELL_H,
    channels: 3,
    background: { r: 250, g: 247, b: 242 },
  },
})
  .composite(composites)
  .jpeg({ quality: 86 })
  .toFile(sheetPath);

console.log(`Contact sheet saved -> ${sheetPath}`);
