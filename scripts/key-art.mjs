import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const sourceDir = "C:/Users/Hp/.grok/agent-host-daemon/projects/d-allprojects-invitation/assets";
const outDir = path.resolve("public/art");
const jobs = [
  ["kavya-stand.jpg", "kavya-stand.png"],
  ["mayur-stand.jpg", "mayur-stand.png"],
  ["couple-join.jpg", "couple-join.png"],
  ["couple-walk-a.jpg", "couple-walk-a.png"],
  ["couple-walk-b-2.jpg", "couple-walk-b.png"],
  ["couple-finale-2.jpg", "couple-finale.png"],
  ["couple-namaste.jpg", "couple-namaste.png"],
];

function alphaFor(r, g, b) {
  const dominance = g - Math.max(r, b);
  const screen = g > 118 && dominance > 32 && r < 180 && b < 160;
  if (!screen) return 255;
  const strength = Math.min(1, (dominance - 18) / 40);
  return Math.round(255 * (1 - strength));
}

await mkdir(outDir, { recursive: true });

for (const [srcName, destName] of jobs) {
  const { data, info } = await sharp(path.join(sourceDir, srcName))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const alpha = alphaFor(r, g, b);
    data[i + 3] = alpha;
    if (alpha < 250 && g > r && g > b) {
      data[i + 1] = Math.max(0, g - (g - Math.max(r, b)) * (1 - alpha / 255) * 0.65);
    }
  }
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .png()
    .toFile(path.join(outDir, destName));
  console.log(destName);
}
