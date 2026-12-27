import fs from 'node:fs/promises';
import path from 'node:path';

const DEFAULT_REF =
  process.env.SWB_ASSETS_REF || 'e5f3bc2e917dac4ee19653d6bdfa338b02b499e6';
const LOCAL_CANDIDATE =
  process.env.SWB_ASSETS_LOCAL_DIR ||
  path.resolve(process.cwd(), '../swb-system/SoWeBuild-assets');
const RAW_BASE = `https://raw.githubusercontent.com/MonsterFlick/SoWeBuild-assets/${DEFAULT_REF}`;

const ASSET_MAP = [
  ['tokens/brand.tokens.css', 'src/brand/brand.tokens.css'],
  ['tokens/brand.tokens.json', 'src/brand/brand.tokens.json'],
  ['tokens/motion.tokens.ts', 'src/brand/motion.tokens.ts'],
  ['logos/sowebuild-logo-light.svg', 'public/brand/logos/sowebuild-logo-light.svg'],
  ['logos/sowebuild-logo-dark.svg', 'public/brand/logos/sowebuild-logo-dark.svg'],
  ['logos/sowebuild-symbol.svg', 'public/brand/logos/sowebuild-symbol.svg'],
  ['logos/sowebuild-symbol-dark.svg', 'public/brand/logos/sowebuild-symbol-dark.svg'],
  ['logos/sowebuild-symbol-badge.svg', 'public/brand/logos/sowebuild-symbol-badge.svg'],
  ['logos/sowebuild-icon.svg', 'public/brand/logos/sowebuild-icon.svg'],
  ['logos/sowebuild-icon.png', 'public/brand/logos/sowebuild-icon.png'],
  ['logos/sowebuild-favicon.ico', 'public/favicon.ico'],
  ['avatars/sowebuild-apple-icon.png', 'public/apple-touch-icon.png'],
  ['banners/sowebuild-og-image.png', 'public/brand/og-default.png'],
  ['banners/og-website-development-1200x630.jpg', 'public/brand/og-website-development.jpg'],
];

async function hasLocalAssets(dir) {
  try {
    await fs.access(path.resolve(dir, 'tokens/brand.tokens.css'));
    return true;
  } catch {
    return false;
  }
}

async function sync() {
  const useLocal =
    Boolean(process.env.SWB_ASSETS_LOCAL_DIR) ||
    (!process.env.SWB_ASSETS_FORCE_REMOTE && (await hasLocalAssets(LOCAL_CANDIDATE)));

  console.log(
    useLocal
      ? `[BRAND SYNC] Using local directory: ${LOCAL_CANDIDATE}`
      : `[BRAND SYNC] Fetching pinned commit ${DEFAULT_REF} from GitHub`
  );

  for (const [srcRel, destRel] of ASSET_MAP) {
    const destAbs = path.resolve(process.cwd(), destRel);
    await fs.mkdir(path.dirname(destAbs), { recursive: true });

    let data;
    if (useLocal) {
      data = await fs.readFile(path.resolve(LOCAL_CANDIDATE, srcRel));
    } else {
      const res = await fetch(`${RAW_BASE}/${srcRel}`);
      if (!res.ok) {
        throw new Error(`Failed to fetch ${srcRel}: HTTP ${res.status}`);
      }
      data = Buffer.from(await res.arrayBuffer());
    }

    // Strip external Google Fonts @import when vendoring brand.tokens.css for Next.js next/font/google
    if (srcRel === 'tokens/brand.tokens.css') {
      const cleaned = data
        .toString('utf8')
        .replace(/@import\s+url\([^)]*fonts\.googleapis\.com[^)]*\);\r?\n?/g, '');
      await fs.writeFile(destAbs, cleaned, 'utf8');
    } else {
      await fs.writeFile(destAbs, data);
    }

    // Assert zero live <text> nodes in vendored logo SVGs
    if (destRel.endsWith('.svg')) {
      const svgText = data.toString('utf8');
      if (/<text[\s>]/i.test(svgText)) {
        throw new Error(`Brand violation: <text> node found in ${destRel}`);
      }
    }

    console.log(`[SYNC] ${srcRel} -> ${destRel}`);
  }
}

sync().catch((err) => {
  console.error(err);
  process.exit(1);
});
