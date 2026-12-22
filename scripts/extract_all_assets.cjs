const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const UPLOADED_DIR = 'C:/Users/shahi/.gemini/antigravity/brain/2741fcb3-f241-49c3-a8e4-0aabf0e0da15/uploaded_files';
const OUT_DIR = path.join(__dirname, '../public/assets/invitation');

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

// ─────────────────────────────────────────────────────────────
// 1. EXTRACT ENVELOPE TEXTURE & WAX SEAL
// ─────────────────────────────────────────────────────────────
async function extractEnvelope() {
  console.log('Processing envelope and wax seal...');
  const envPath = path.join(UPLOADED_DIR, 'unwarped_ref01.png');
  const { data, info } = await sharp(envPath).raw().toBuffer({ resolveWithObject: true });

  const width = info.width;   // 780
  const height = info.height; // 1688

  // Clean the top status bar area (y: 0 to 145) by cloning the ivory texture from y: 150-250
  const cleanEnvBuf = Buffer.from(data);

  // Inpaint top status bar area
  for (let y = 0; y < 145; y++) {
    const srcY = 150 + (y % 40);
    for (let x = 0; x < width; x++) {
      const dstIdx = (y * width + x) * 3;
      const srcIdx = (srcY * width + x) * 3;
      cleanEnvBuf[dstIdx] = data[srcIdx];
      cleanEnvBuf[dstIdx + 1] = data[srcIdx + 1];
      cleanEnvBuf[dstIdx + 2] = data[srcIdx + 2];
    }
  }

  // Adjust white balance to warm ivory (#FAF7F0)
  // Current average around (390, 500) has R~170, G~170, B~205.
  // We want R~245, G~242, B~235
  const warmBuf = Buffer.alloc(width * height * 3);
  for (let i = 0; i < width * height; i++) {
    const idx = i * 3;
    let r = cleanEnvBuf[idx];
    let g = cleanEnvBuf[idx + 1];
    let b = cleanEnvBuf[idx + 2];

    // Convert from cool-tinted camera to warm luxury paper
    // Normalize: r -> r*1.38, g -> g*1.36, b -> b*1.12
    r = Math.min(255, Math.round(r * 1.34));
    g = Math.min(255, Math.round(g * 1.32));
    b = Math.min(255, Math.round(b * 1.10));

    warmBuf[idx] = r;
    warmBuf[idx + 1] = g;
    warmBuf[idx + 2] = b;
  }

  await sharp(warmBuf, { raw: { width, height, channels: 3 } })
    .png({ quality: 95 })
    .toFile(path.join(OUT_DIR, 'envelope-texture.png'));

  console.log('Saved envelope-texture.png');

  // Now extract the Wax Seal with transparent background
  // Seal center is around x = 405, y = 1010, radius ~ 110px
  const sealSize = 260;
  const sealCenterX = 405;
  const sealCenterY = 1010;
  const sealLeft = sealCenterX - sealSize / 2;
  const sealTop = sealCenterY - sealSize / 2;

  const sealBuf = Buffer.alloc(sealSize * sealSize * 4);
  const sealRadius = 118; // outer scalloped radius

  for (let sy = 0; sy < sealSize; sy++) {
    for (let sx = 0; sx < sealSize; sx++) {
      const srcX = Math.round(sealLeft + sx);
      const srcY = Math.round(sealTop + sy);

      const dx = sx - sealSize / 2;
      const dy = sy - sealSize / 2;
      const dist = Math.sqrt(dx * dx + dy * dy);

      const dstIdx = (sy * sealSize + sx) * 4;

      if (srcX >= 0 && srcX < width && srcY >= 0 && srcY < height) {
        const srcIdx = (srcY * width + srcX) * 3;
        let r = warmBuf[srcIdx];
        let g = warmBuf[srcIdx + 1];
        let b = warmBuf[srcIdx + 2];

        // Soft circular edge anti-aliasing
        let alpha = 255;
        if (dist > sealRadius - 4) {
          alpha = Math.max(0, Math.min(255, Math.round((sealRadius - dist) * 64)));
        }

        sealBuf[dstIdx] = r;
        sealBuf[dstIdx + 1] = g;
        sealBuf[dstIdx + 2] = b;
        sealBuf[dstIdx + 3] = alpha;
      }
    }
  }

  await sharp(sealBuf, { raw: { width: sealSize, height: sealSize, channels: 4 } })
    .png()
    .toFile(path.join(OUT_DIR, 'wax-seal.png'));

  console.log('Saved wax-seal.png');
}

// ─────────────────────────────────────────────────────────────
// 2. EXTRACT HERO ARTWORK
// ─────────────────────────────────────────────────────────────
async function extractHero() {
  console.log('Processing hero illustration...');
  const heroPath = path.join(UPLOADED_DIR, 'unwarped_ref04.png');
  const { data, info } = await sharp(heroPath).raw().toBuffer({ resolveWithObject: true });

  const width = info.width;
  const height = info.height;
  const outBuf = Buffer.alloc(width * height * 3);

  // Warm color grading
  for (let i = 0; i < width * height; i++) {
    const idx = i * 3;
    let r = data[idx];
    let g = data[idx + 1];
    let b = data[idx + 2];

    r = Math.min(255, Math.round(r * 1.30));
    g = Math.min(255, Math.round(g * 1.28));
    b = Math.min(255, Math.round(b * 1.10));

    outBuf[idx] = r;
    outBuf[idx + 1] = g;
    outBuf[idx + 2] = b;
  }

  // Smooth the text area inside the arch opening (y: 200 to 520, x: 180 to 600)
  // so dynamic couple names can be cleanly overlaid
  for (let y = 210; y <= 500; y++) {
    // Sky gradient inside arch goes from soft lavender-blue at y=210 to pale misty peach at y=500
    const t = (y - 210) / (500 - 210);
    const skyR = Math.round(230 + t * 18);
    const skyG = Math.round(232 + t * 15);
    const skyB = Math.round(242 - t * 10);

    for (let x = 200; x <= 580; x++) {
      // Check if inside arch opening (between pillar inner curves)
      // Arch curve roughly: peak at (390, 200), width widens to x in (190..590)
      const distFromCenter = Math.abs(x - 390);
      const maxAllowedDist = 175 + Math.min(25, (y - 210) * 0.1);

      if (distFromCenter < maxAllowedDist) {
        const idx = (y * width + x) * 3;
        // Blend softly towards edges
        const edgeDist = maxAllowedDist - distFromCenter;
        const blend = Math.min(1, edgeDist / 20);

        outBuf[idx] = Math.round(outBuf[idx] * (1 - blend) + skyR * blend);
        outBuf[idx + 1] = Math.round(outBuf[idx + 1] * (1 - blend) + skyG * blend);
        outBuf[idx + 2] = Math.round(outBuf[idx + 2] * (1 - blend) + skyB * blend);
      }
    }
  }

  await sharp(outBuf, { raw: { width, height, channels: 3 } })
    .png({ quality: 95 })
    .toFile(path.join(OUT_DIR, 'hero-bg.png'));

  console.log('Saved hero-bg.png');
}

// ─────────────────────────────────────────────────────────────
// 3. EXTRACT DATE SECTION ASSETS
// ─────────────────────────────────────────────────────────────
async function extractDateAssets() {
  console.log('Processing date section assets...');
  const datePath = path.join(UPLOADED_DIR, 'unwarped_ref06.png');
  const { data, info } = await sharp(datePath).raw().toBuffer({ resolveWithObject: true });

  const width = info.width;
  const height = info.height;

  // Extract Top Floral Banner (y: 140 to 420, x: 0 to width)
  const floralTop = 150;
  const floralH = 260;
  const floralBuf = Buffer.alloc(width * floralH * 4);

  for (let y = 0; y < floralH; y++) {
    for (let x = 0; x < width; x++) {
      const srcIdx = ((floralTop + y) * width + x) * 3;
      const dstIdx = (y * width + x) * 4;

      let r = Math.min(255, Math.round(data[srcIdx] * 1.30));
      let g = Math.min(255, Math.round(data[srcIdx + 1] * 1.28));
      let b = Math.min(255, Math.round(data[srcIdx + 2] * 1.10));

      // Make ivory background transparent (r > 240, g > 235, b > 225)
      // Keep floral artwork (leaves, petals, gold branches)
      const isBg = (r > 235 && g > 230 && b > 220);
      let alpha = 255;
      if (isBg) {
        // Soft fade
        const brightness = (r + g + b) / 3;
        alpha = Math.max(0, Math.min(255, Math.round((255 - brightness) * 8)));
      }

      floralBuf[dstIdx] = r;
      floralBuf[dstIdx + 1] = g;
      floralBuf[dstIdx + 2] = b;
      floralBuf[dstIdx + 3] = alpha;
    }
  }

  await sharp(floralBuf, { raw: { width, height: floralH, channels: 4 } })
    .png()
    .toFile(path.join(OUT_DIR, 'floral-header.png'));

  console.log('Saved floral-header.png');

  // Extract one of the Frosted Gold Tiles (y: 650 to 950, x: 300 to 480)
  const tileW = 200;
  const tileH = 240;
  const tileLeft = 290;
  const tileTop = 640;

  await sharp(datePath)
    .extract({ left: tileLeft, top: tileTop, width: tileW, height: tileH })
    .modulate({ brightness: 1.12, saturation: 1.15 })
    .png()
    .toFile(path.join(OUT_DIR, 'tile-gold-frost.png'));

  console.log('Saved tile-gold-frost.png');
}

// ─────────────────────────────────────────────────────────────
// 4. EXTRACT INVITE CARD ARCH FRAME & BISMILLAH
// ─────────────────────────────────────────────────────────────
async function extractInviteCard() {
  console.log('Processing invite card arch frame...');
  const cardPath = path.join(UPLOADED_DIR, 'unwarped_ref07.png');
  const { data, info } = await sharp(cardPath).raw().toBuffer({ resolveWithObject: true });

  const width = info.width;
  const height = info.height;

  // Extract Bismillah crest (y: 350 to 480, x: 260 to 520)
  const bishW = 300;
  const bishH = 120;
  const bishLeft = 240;
  const bishTop = 350;

  const bishBuf = Buffer.alloc(bishW * bishH * 4);
  for (let y = 0; y < bishH; y++) {
    for (let x = 0; x < bishW; x++) {
      const srcIdx = ((bishTop + y) * width + (bishLeft + x)) * 3;
      const dstIdx = (y * bishW + x) * 4;

      let r = data[srcIdx];
      let g = data[srcIdx + 1];
      let b = data[srcIdx + 2];

      // Gold calligraphy stands out from light ivory background
      const isDark = (r < 180 || g < 180 || b < 190);
      let alpha = 0;
      if (isDark) {
        // Invert luminance to alpha
        const lum = (r * 0.299 + g * 0.587 + b * 0.114);
        alpha = Math.max(0, Math.min(255, Math.round((220 - lum) * 3)));
        // Tint to rich champagne gold
        r = 197;
        g = 160;
        b = 89;
      }

      bishBuf[dstIdx] = r;
      bishBuf[dstIdx + 1] = g;
      bishBuf[dstIdx + 2] = b;
      bishBuf[dstIdx + 3] = alpha;
    }
  }

  await sharp(bishBuf, { raw: { width: bishW, height: bishH, channels: 4 } })
    .png()
    .toFile(path.join(OUT_DIR, 'bismillah-crest.png'));

  console.log('Saved bismillah-crest.png');

  // Extract the Embossed Scalloped Arch Frame
  // Arch starts at y: 220, extends to y: 1500, width: 700 (x: 40 to 740)
  const archW = 680;
  const archH = 1200;
  const archLeft = 50;
  const archTop = 220;

  await sharp(cardPath)
    .extract({ left: archLeft, top: archTop, width: archW, height: archH })
    .modulate({ brightness: 1.15, saturation: 1.1 })
    .png()
    .toFile(path.join(OUT_DIR, 'card-arch-frame.png'));

  console.log('Saved card-arch-frame.png');
}

// ─────────────────────────────────────────────────────────────
// 5. EXTRACT TIMELINE ICONS
// ─────────────────────────────────────────────────────────────
async function extractTimelineIcons() {
  console.log('Processing timeline icons...');
  const ref8 = path.join(UPLOADED_DIR, 'unwarped_ref08.png');
  const ref9 = path.join(UPLOADED_DIR, 'unwarped_ref09.png');

  // Helper to isolate artwork on transparent background
  async function cropTransparent(srcPath, left, top, w, h, outFile) {
    const { data, info } = await sharp(srcPath).raw().toBuffer({ resolveWithObject: true });
    const outBuf = Buffer.alloc(w * h * 4);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const srcX = Math.round(left + x);
        const srcY = Math.round(top + y);
        const dstIdx = (y * w + x) * 4;

        if (srcX >= 0 && srcX < info.width && srcY >= 0 && srcY < info.height) {
          const srcIdx = (srcY * info.width + srcX) * 3;
          let r = data[srcIdx];
          let g = data[srcIdx + 1];
          let b = data[srcIdx + 2];

          // Gold/color artwork is darker or more saturated than ivory paper (r~220, g~220, b~235)
          const lum = r * 0.299 + g * 0.587 + b * 0.114;
          let alpha = 0;
          if (lum < 225) {
            alpha = Math.max(0, Math.min(255, Math.round((225 - lum) * 4)));
          }

          // Warm gold boost
          r = Math.min(255, Math.round(r * 1.35));
          g = Math.min(255, Math.round(g * 1.30));
          b = Math.min(255, Math.round(b * 1.10));

          outBuf[dstIdx] = r;
          outBuf[dstIdx + 1] = g;
          outBuf[dstIdx + 2] = b;
          outBuf[dstIdx + 3] = alpha;
        }
      }
    }

    await sharp(outBuf, { raw: { width: w, height: h, channels: 4 } })
      .png()
      .toFile(path.join(OUT_DIR, outFile));

    console.log('Saved', outFile);
  }

  // 1. Arrival Arch (ref_08, left side: x ~ 30..280, y ~ 450..750)
  await cropTransparent(ref8, 30, 440, 270, 320, 'timeline-arrival.png');

  // 2. Bride in Gown (ref_08, right side: x ~ 480..750, y ~ 780..1080)
  await cropTransparent(ref8, 480, 760, 280, 320, 'timeline-entrance.png');

  // 3. Prayer Mat with Lantern (ref_09, left side: x ~ 60..260, y ~ 320..560)
  await cropTransparent(ref9, 60, 320, 220, 240, 'timeline-prayer.png');

  // 4. Buffet Platter Cloche (ref_09, right side: x ~ 480..720, y ~ 520..760)
  await cropTransparent(ref9, 480, 520, 240, 240, 'timeline-buffet.png');

  // 5. Celebration Drum (ref_09, left side: x ~ 90..310, y ~ 760..1000)
  await cropTransparent(ref9, 90, 760, 230, 240, 'timeline-music.png');

  // 6. Central floral jewel node (ref_08, center: x ~ 340..440, y ~ 850..950)
  await cropTransparent(ref8, 345, 850, 90, 90, 'timeline-jewel.png');

  // 7. Timeline end flourish (ref_09, center bottom: x ~ 360..420, y ~ 980..1120)
  await cropTransparent(ref9, 360, 980, 70, 140, 'timeline-end.png');
}

// ─────────────────────────────────────────────────────────────
// 6. EXTRACT LOCATION & COUNTDOWN ASSETS
// ─────────────────────────────────────────────────────────────
async function extractLocationAssets() {
  console.log('Processing location & countdown assets...');
  const locPath = path.join(UPLOADED_DIR, 'unwarped_ref10.png');
  const { data, info } = await sharp(locPath).raw().toBuffer({ resolveWithObject: true });

  const width = info.width;
  const height = info.height;

  // Extract Side Floral Accent (right edge: x ~ 520..780, y ~ 800..1200)
  const sideW = 260;
  const sideH = 400;
  const sideLeft = 520;
  const sideTop = 800;

  const sideBuf = Buffer.alloc(sideW * sideH * 4);
  for (let y = 0; y < sideH; y++) {
    for (let x = 0; x < sideW; x++) {
      const srcIdx = ((sideTop + y) * width + (sideLeft + x)) * 3;
      const dstIdx = (y * sideW + x) * 4;

      let r = data[srcIdx];
      let g = data[srcIdx + 1];
      let b = data[srcIdx + 2];

      const lum = r * 0.299 + g * 0.587 + b * 0.114;
      let alpha = 0;
      if (lum < 235) {
        alpha = Math.max(0, Math.min(255, Math.round((235 - lum) * 4)));
      }

      r = Math.min(255, Math.round(r * 1.35));
      g = Math.min(255, Math.round(g * 1.30));
      b = Math.min(255, Math.round(b * 1.10));

      sideBuf[dstIdx] = r;
      sideBuf[dstIdx + 1] = g;
      sideBuf[dstIdx + 2] = b;
      sideBuf[dstIdx + 3] = alpha;
    }
  }

  await sharp(sideBuf, { raw: { width: sideW, height: sideH, channels: 4 } })
    .png()
    .toFile(path.join(OUT_DIR, 'floral-side.png'));

  console.log('Saved floral-side.png');

  // Extract Skyline Silhouette (bottom: y ~ 1380..1688, x ~ 0..780)
  const skyTop = 1380;
  const skyH = 300;
  const skyBuf = Buffer.alloc(width * skyH * 4);

  for (let y = 0; y < skyH; y++) {
    for (let x = 0; x < width; x++) {
      const srcIdx = ((skyTop + y) * width + x) * 3;
      const dstIdx = (y * width + x) * 4;

      let r = data[srcIdx];
      let g = data[srcIdx + 1];
      let b = data[srcIdx + 2];

      const lum = r * 0.299 + g * 0.587 + b * 0.114;
      let alpha = 0;
      if (lum < 240) {
        alpha = Math.max(0, Math.min(255, Math.round((240 - lum) * 3)));
      }

      // Warm bronze/taupe silhouette tint
      r = Math.min(255, Math.round(r * 1.25));
      g = Math.min(255, Math.round(g * 1.20));
      b = Math.min(255, Math.round(b * 1.05));

      skyBuf[dstIdx] = r;
      skyBuf[dstIdx + 1] = g;
      skyBuf[dstIdx + 2] = b;
      skyBuf[dstIdx + 3] = alpha;
    }
  }

  await sharp(skyBuf, { raw: { width, height: skyH, channels: 4 } })
    .png()
    .toFile(path.join(OUT_DIR, 'skyline-silhouette.png'));

  console.log('Saved skyline-silhouette.png');

  // Extract Floating Music Button (ref_10 bottom right: x ~ 640..740, y ~ 1380..1480)
  const btnSize = 100;
  const btnLeft = 640;
  const btnTop = 1380;

  const btnBuf = Buffer.alloc(btnSize * btnSize * 4);
  const btnRadius = 46;

  for (let y = 0; y < btnSize; y++) {
    for (let x = 0; x < btnSize; x++) {
      const srcIdx = ((btnTop + y) * width + (btnLeft + x)) * 3;
      const dstIdx = (y * btnSize + x) * 4;

      const dx = x - btnSize / 2;
      const dy = y - btnSize / 2;
      const dist = Math.sqrt(dx * dx + dy * dy);

      let alpha = 0;
      if (dist < btnRadius) {
        alpha = 255;
        if (dist > btnRadius - 2) {
          alpha = Math.round((btnRadius - dist) * 128);
        }
      }

      btnBuf[dstIdx] = data[srcIdx];
      btnBuf[dstIdx + 1] = data[srcIdx + 1];
      btnBuf[dstIdx + 2] = data[srcIdx + 2];
      btnBuf[dstIdx + 3] = alpha;
    }
  }

  await sharp(btnBuf, { raw: { width: btnSize, height: btnSize, channels: 4 } })
    .png()
    .toFile(path.join(OUT_DIR, 'music-button.png'));

  console.log('Saved music-button.png');
}

async function main() {
  await extractEnvelope();
  await extractHero();
  await extractDateAssets();
  await extractInviteCard();
  await extractTimelineIcons();
  await extractLocationAssets();
  console.log('ALL ASSETS EXTRACTED SUCCESSFULLY TO', OUT_DIR);
}

main().catch(console.error);
