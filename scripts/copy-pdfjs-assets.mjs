import { cp, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assets = [
  ["node_modules/pdfjs-dist/cmaps", "public/pdfjs/cmaps"],
  ["node_modules/pdfjs-dist/standard_fonts", "public/pdfjs/standard_fonts"],
  ["node_modules/pdfjs-dist/wasm", "public/pdfjs/wasm"],
  ["node_modules/pdfjs-dist/iccs", "public/pdfjs/iccs"],
  ["node_modules/pdfjs-dist/web/images", "public/pdfjs/images"],
];

for (const [source, destination] of assets) {
  const target = path.join(root, destination);
  await mkdir(path.dirname(target), { recursive: true });
  await cp(path.join(root, source), target, { recursive: true, force: true });
}
console.log("Copied PDF.js CMaps, fonts, decoders, ICC profiles, and viewer images.");
