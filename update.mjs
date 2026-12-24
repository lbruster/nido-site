// Put new app files on the page.
//   node update.mjs 0.2.0 ..\nido\nido.exe
//   node update.mjs 0.2.0 Nido-Mac-Intel.zip
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const [version, ...files] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(version ?? "") || !files.length || files.some((f) => !/\.(exe|zip)$/i.test(f))) {
  console.error("Use: node update.mjs VERSION FILE.exe or FILE.zip");
  process.exit(1);
}
const at = (p) => fileURLToPath(new URL(`public/${p}`, import.meta.url));
const MAX = 25 * 1024 * 1024; // Cloudflare's limit for one file
let sha = readFileSync(at("release.js"), "utf8").match(/windowsSha256: "(\w*)"/)[1];

for (const file of files) {
  const data = readFileSync(file);
  if (data.length > MAX) {
    console.error(`${file} is over 25 MB, too big for Cloudflare.`);
    process.exit(1);
  }
  const windows = /\.exe$/i.test(file);
  const name = windows ? "Nido-Windows.exe" : "Nido-Mac-Intel.zip";
  mkdirSync(at("downloads"), { recursive: true });
  copyFileSync(file, at(`downloads/${name}`));
  if (windows) sha = createHash("sha256").update(data).digest("hex");
  console.log(`Updated ${name}`);
}
writeFileSync(at("release.js"), `const RELEASE = {\n  version: "${version}",\n  windowsSha256: "${sha}",\n};\n`);
console.log(`The page now shows version ${version}. Commit and push to publish it.`);
