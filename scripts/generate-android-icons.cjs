/**
 * Generate Android launcher icons and adaptive icon assets from the four standalone logo variants:
 * 1. Light Mode:       src/assets/images/teiya_app_icon_light.png
 * 2. Dark Navy:        src/assets/images/teiya_app_icon_dark.png
 * 3. Soft Lavender:    src/assets/images/teiya_app_icon_lavender.png
 * 4. Midnight Gradient: src/assets/images/teiya_app_icon_midnight.png
 * 
 * Default launcher icon uses the Light Mode symbol as required.
 * Preserves each symbol's original shape, proportions, colors, and transparent backgrounds.
 */

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const IMAGES_DIR = path.resolve(__dirname, '../src/assets/images');
const RES_DIR = path.resolve(__dirname, '../android/app/src/main/res');

const VARIANTS = [
  {
    id: 'default', // Default launcher icon (Light Mode symbol)
    sourceFile: path.join(IMAGES_DIR, 'teiya_app_icon_light.png'),
    prefix: 'ic_launcher',
    bgColor: '#FFFFFF',
    nightBgColor: '#151C2B',
  },
  {
    id: 'dark', // Dark Navy variant
    sourceFile: path.join(IMAGES_DIR, 'teiya_app_icon_dark.png'),
    prefix: 'ic_launcher_dark',
    bgColor: '#151C2B',
  },
  {
    id: 'lavender', // Soft Lavender variant
    sourceFile: path.join(IMAGES_DIR, 'teiya_app_icon_lavender.png'),
    prefix: 'ic_launcher_lavender',
    bgColor: '#E9EAF8',
  },
  {
    id: 'midnight', // Midnight Gradient variant
    sourceFile: path.join(IMAGES_DIR, 'teiya_app_icon_midnight.png'),
    prefix: 'ic_launcher_midnight',
    bgColor: '#151C2B',
  },
];

const DENSITIES = [
  { name: 'mdpi', legacySize: 48, adaptiveSize: 108 },
  { name: 'hdpi', legacySize: 72, adaptiveSize: 162 },
  { name: 'xhdpi', legacySize: 96, adaptiveSize: 216 },
  { name: 'xxhdpi', legacySize: 144, adaptiveSize: 324 },
  { name: 'xxxhdpi', legacySize: 192, adaptiveSize: 432 },
];

// Adaptive icon safe zone scale: 72dp / 108dp = 2/3 ≈ 0.6667
const ADAPTIVE_SCALE = 2 / 3;

// Legacy icon scale: 44dp / 48dp ≈ 0.9167 (preserves squircle card proportions)
const LEGACY_SCALE = 11 / 12;

async function generateAdaptiveForeground(variant, density) {
  const canvasSize = density.adaptiveSize;
  const logoSize = Math.round(canvasSize * ADAPTIVE_SCALE);
  const pad = Math.round((canvasSize - logoSize) / 2);
  const outFileName = variant.id === 'default'
    ? 'ic_launcher_foreground.png'
    : `${variant.prefix}_foreground.png`;
  const outPath = path.join(RES_DIR, `mipmap-${density.name}`, outFileName);

  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const resizedLogo = await sharp(variant.sourceFile)
    .resize(logoSize, logoSize, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
      kernel: sharp.kernel.lanczos3,
    })
    .toBuffer();

  await sharp({
    create: {
      width: canvasSize,
      height: canvasSize,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      {
        input: resizedLogo,
        left: pad,
        top: pad,
      },
    ])
    .png()
    .toFile(outPath);
}

async function generateLegacyIcon(variant, density) {
  const canvasSize = density.legacySize;
  const logoSize = Math.round(canvasSize * LEGACY_SCALE);
  const pad = Math.round((canvasSize - logoSize) / 2);
  const outFileName = `${variant.prefix}.png`;
  const outPath = path.join(RES_DIR, `mipmap-${density.name}`, outFileName);

  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const resizedLogo = await sharp(variant.sourceFile)
    .resize(logoSize, logoSize, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
      kernel: sharp.kernel.lanczos3,
    })
    .toBuffer();

  await sharp({
    create: {
      width: canvasSize,
      height: canvasSize,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      {
        input: resizedLogo,
        left: pad,
        top: pad,
      },
    ])
    .png()
    .toFile(outPath);
}

async function generateLegacyRoundIcon(variant, density) {
  const canvasSize = density.legacySize;
  const logoSize = Math.round(canvasSize * LEGACY_SCALE);
  const pad = Math.round((canvasSize - logoSize) / 2);
  const outFileName = `${variant.prefix}_round.png`;
  const outPath = path.join(RES_DIR, `mipmap-${density.name}`, outFileName);

  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const resizedLogo = await sharp(variant.sourceFile)
    .resize(logoSize, logoSize, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
      kernel: sharp.kernel.lanczos3,
    })
    .toBuffer();

  const paddedBuffer = await sharp({
    create: {
      width: canvasSize,
      height: canvasSize,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      {
        input: resizedLogo,
        left: pad,
        top: pad,
      },
    ])
    .png()
    .toBuffer();

  const radius = canvasSize / 2;
  const circleSvg = Buffer.from(
    `<svg width="${canvasSize}" height="${canvasSize}"><circle cx="${radius}" cy="${radius}" r="${radius}" fill="#ffffff"/></svg>`
  );

  await sharp(paddedBuffer)
    .composite([{ input: circleSvg, blend: 'dest-in' }])
    .png()
    .toFile(outPath);
}

function updateXmlConfigurations() {
  const anydpiDir = path.join(RES_DIR, 'mipmap-anydpi-v26');
  const valuesDir = path.join(RES_DIR, 'values');
  const valuesNightDir = path.join(RES_DIR, 'values-night');

  fs.mkdirSync(anydpiDir, { recursive: true });
  fs.mkdirSync(valuesDir, { recursive: true });
  fs.mkdirSync(valuesNightDir, { recursive: true });

  // 1. Default adaptive icon (Light Mode symbol as default)
  const defaultAdaptiveXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
`;
  fs.writeFileSync(path.join(anydpiDir, 'ic_launcher.xml'), defaultAdaptiveXml, 'utf8');
  fs.writeFileSync(path.join(anydpiDir, 'ic_launcher_round.xml'), defaultAdaptiveXml, 'utf8');

  // Background colors: Light Mode default in values/, Dark Navy in values-night/
  const bgLightXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#FFFFFF</color>
    <color name="ic_launcher_background_dark">#151C2B</color>
    <color name="ic_launcher_background_lavender">#E9EAF8</color>
    <color name="ic_launcher_background_midnight">#151C2B</color>
</resources>
`;
  fs.writeFileSync(path.join(valuesDir, 'ic_launcher_background.xml'), bgLightXml, 'utf8');

  const bgNightXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#151C2B</color>
</resources>
`;
  fs.writeFileSync(path.join(valuesNightDir, 'ic_launcher_background.xml'), bgNightXml, 'utf8');

  // 2. Additional standalone variant adaptive XMLs
  for (const variant of VARIANTS) {
    if (variant.id === 'default') continue;

    const variantAdaptiveXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background_${variant.id}"/>
    <foreground android:drawable="@mipmap/${variant.prefix}_foreground"/>
</adaptive-icon>
`;
    fs.writeFileSync(path.join(anydpiDir, `${variant.prefix}.xml`), variantAdaptiveXml, 'utf8');
    fs.writeFileSync(path.join(anydpiDir, `${variant.prefix}_round.xml`), variantAdaptiveXml, 'utf8');
  }

  // Remove stale template vector file if it exists
  const staleVector = path.join(RES_DIR, 'drawable-v24', 'ic_launcher_foreground.xml');
  if (fs.existsSync(staleVector)) {
    fs.unlinkSync(staleVector);
  }
}

async function main() {
  console.log('--- Teiya Android Launcher Icon Generator ---');
  console.log('Verifying standalone logo variant source files:');

  for (const v of VARIANTS) {
    if (!fs.existsSync(v.sourceFile)) {
      console.error(`Missing source image: ${v.sourceFile}`);
      process.exit(1);
    }
    console.log(`  [OK] ${v.id}: ${path.basename(v.sourceFile)}`);
  }

  updateXmlConfigurations();
  console.log('[OK] Configured Android XML adaptive icon & background resources.');

  for (const variant of VARIANTS) {
    console.log(`Generating assets for variant: ${variant.id}...`);
    for (const density of DENSITIES) {
      await generateAdaptiveForeground(variant, density);
      await generateLegacyIcon(variant, density);
      await generateLegacyRoundIcon(variant, density);
    }
  }

  console.log('Successfully generated all Android launcher icon variants across all densities!');
}

main().catch((err) => {
  console.error('Asset generation failed:', err);
  process.exit(1);
});
