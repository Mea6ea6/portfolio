// Fails the build when index.html or the TS sources use a dictionary key that does not exist.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { en } from "../src/i18n/en.ts";
import { ru } from "../src/i18n/ru.ts";

const known = new Set(Object.keys(en));
let bad = 0;
const fail = (m: string) => { console.error("i18n:", m); bad++; };

for (const k of Object.keys(en)) if (!(k in ru)) fail(`ru is missing "${k}"`);
for (const k of Object.keys(ru)) if (!known.has(k)) fail(`ru has unknown "${k}"`);

const walk = (d: string): string[] =>
  readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const files = ["index.html", ...walk("src").filter((f) => f.endsWith(".ts") && !f.includes("i18n/") && !f.endsWith("ts/i18n.ts"))];
for (const f of files) {
  const text = readFileSync(f, "utf8");
  for (const m of text.matchAll(/data-i18n(?:-[a-z-]+)?="([^"]+)"/g)) {
    for (const part of m[1]!.split(";")) {
      const key = part.includes(":") ? part.split(":")[1]!.trim() : part.trim();
      if (key && !known.has(key)) fail(`${f}: unknown key "${key}"`);
    }
  }
}

const { shots } = await import("../src/data/shots.ts");
for (const [id, list] of Object.entries(shots)) for (const s of list) {
  if (!known.has(`shot.${s.stem}`)) fail(`no caption "shot.${s.stem}" for project ${id}`);
}
if (bad) process.exit(1);
console.log(`i18n ok: ${known.size} keys, en/ru in sync`);
