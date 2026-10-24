/**
 * Prepares web-ready source images from the owner's original photographs.
 *
 *   npm run images
 *
 * Originals live in /assets/photos (untouched). Output goes to /src/assets/images
 * as high-quality JPEGs; Next.js <Image> then serves responsive AVIF/WebP.
 *
 * "Detail" images are crops of the SAME real photographs (no generated imagery),
 * so every picture on the site shows the actual Dharamshala.
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const SRC = path.resolve("assets/photos");
const OUT = path.resolve("src/assets/images");
await mkdir(OUT, { recursive: true });

/** [output name, source file, optional crop {left, top, width, height}] */
const jobs = [
  ["front-facade", "front-facade.png"],
  ["exterior-facade", "exterior-facade.png"],
  ["courtyard-mandir", "courtyard-mandir.png"],
  ["passage", "passage.png", { left: 0, top: 180, width: 837, height: 1150 }],
  ["balcony", "balcony.png"],
  ["guest-room", "guest-room.png"],
  ["guest-room-beds", "guest-room-beds.png"],
  ["guest-room-panorama", "guest-room-panorama.png"],
  ["bathroom", "bathroom.png"],
  // Details cropped from the originals
  ["shah-stores-storefront", "front-facade.png", { left: 92, top: 608, width: 606, height: 400 }],
  ["mandir-entrance-door", "front-facade.png", { left: 700, top: 618, width: 330, height: 390 }],
  ["facade-signboard", "front-facade.png", { left: 380, top: 150, width: 690, height: 400 }],
  ["mandir-shrine", "courtyard-mandir.png", { left: 330, top: 700, width: 440, height: 380 }],
  ["courtyard-skylight", "courtyard-mandir.png", { left: 200, top: 0, width: 700, height: 620 }],
  ["balcony-jaali", "balcony-view.png", { left: 150, top: 40, width: 1500, height: 700 }],
  ["passage-lanterns", "passage.png", { left: 170, top: 540, width: 440, height: 400 }],
  // Shree Gopal Krishna Mandir — darshan & utsav photographs
  ["murti-darshan", "murti-darshan.jpeg"],
  ["murti-shringar", "murti-shringar.jpeg"],
  ["murti-canopy", "murti-canopy.jpeg"],
  ["murti-flute", "murti-flute.jpeg"],
  ["murti-pushp", "murti-pushp.jpeg"],
  ["murti-mukh", "murti-mukh.jpeg"],
  ["shrine-garlands", "shrine-garlands.jpeg"],
  ["mandir-utsav", "mandir-utsav.jpeg"],
  ["courtyard-utsav", "courtyard-utsav.jpeg"],
  // Bunk-bed room with lockers
  ["bunk-beds", "bunk-beds.png"],
  ["bunk-lockers", "bunk-beds.png", { left: 0, top: 760, width: 1086, height: 560 }],
];

for (const [name, file, crop] of jobs) {
  let img = sharp(path.join(SRC, file)).rotate(); // honour camera orientation
  if (crop) img = img.extract(crop);
  const info = await img
    .resize({ width: 2000, withoutEnlargement: true })
    .jpeg({ quality: 86, mozjpeg: true, progressive: true })
    .toFile(path.join(OUT, `${name}.jpg`));
  console.log(`${name}.jpg  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
}
