// Copia l'app compilata (sorgente/dist) nella cartella principale del repository,
// che è quella pubblicata da GitHub Pages su https://c1962-2012.github.io/cronagol/
// Uso: npm run pubblica   (poi commit e push)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const qui = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(qui, "..", "dist");
const radice = path.resolve(qui, "..", "..");

if (!fs.existsSync(path.join(dist, "index.html"))) {
  console.error("Manca dist/index.html: esegui prima npm run build.");
  process.exit(1);
}
// i vecchi file compilati vengono sostituiti
fs.rmSync(path.join(radice, "assets"), { recursive: true, force: true });
for (const voce of fs.readdirSync(dist)) {
  fs.cpSync(path.join(dist, voce), path.join(radice, voce), { recursive: true });
}
console.log("Pubblicazione pronta in " + radice + ": ora fai commit e push.");
