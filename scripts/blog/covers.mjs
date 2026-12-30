// Draws the blog's covers with Capybaroar's cover kit, in our blue. The kit isn't copied here: point this at a checkout.
//
//   node scripts/blog/covers.mjs ../capybaroar            every post without a cover
//   node scripts/blog/covers.mjs ../capybaroar <slug> ... only these, drawn again
//
// It reads each post's tools, shows its first five logos and writes public/blog/covers/<slug>.webp (2400x1260) and .jpg
// (1200x630, for link previews). A cover only changes when its post's first tools do. Look at each one before you push,
// and keep the post's "cover:" line (its alt text) true to the picture. Needs Playwright; sharp comes with Next.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const [from, ...only] = process.argv.slice(2);
const site = from && join(resolve(from), "site");
if (!site || !existsSync(join(site, "build/covers.mjs"))) throw new Error("Give the path of a Capybaroar checkout first.");
const root = resolve(import.meta.dirname, "../..");
const out = join(root, "public/blog/covers");
const tools = JSON.parse(readFileSync(join(root, "content/blog/tools.json"), "utf8"));

const BLUE = {
  "#ffd202": "#266df0", "#f2bf00": "#1b57c8", "#b58d00": "#123f96", "#fff2b1": "#c9dbfd", "#c79f00": "#1b57c8", "#ffe58a": "#a9c5fb",
  "#fff8d6": "#f0f5fe", "#ffefab": "#dce8fd", "#ffdf57": "#a9c5fb", "#ffe98a": "#c9dbfd", "#fac900": "#1f62dc", "#ffe15a": "#4d87f3",
  "#fafafa": "#fdfcfc", "#efefec": "#f0eeed", "#262209": "#0c2350", "#5d5420": "#3a5690", "#c9c3a0": "#9db4dd",
};

// The kit calls its owner's own mark "capybaroar" and draws icon.svg for it. Here that's Xcalibruh's icon.
const specs = [];
for (const file of readdirSync(join(root, "content/blog")).filter((f) => f.endsWith(".md"))) {
  const slug = file.slice(0, -3);
  if (only.length ? !only.includes(slug) : existsSync(join(out, `${slug}.webp`))) continue;
  const text = readFileSync(join(root, "content/blog", file), "utf8");
  const subject = /^subject: (\S+)$/m.exec(text)?.[1];
  const logos = [...text.matchAll(/^```tool (\S+)$/gm)].map((m) => (m[1] === "xcalibruh" ? "capybaroar" : tools[m[1]].domain));
  const kind = /^kind: (\S+)$/m.exec(text)[1];
  const heads = (/^heads: (.+)$/m.exec(text)?.[1] ?? "").split(",").map((id) => (id.trim() === "xcalibruh" ? "capybaroar" : tools[id.trim()]?.domain));
  if (kind === "versus") specs.push({ slug, type: "versus", subject: heads[0], vs: heads[1] });
  else if (kind === "pricing") specs.push({ slug, type: "price", tool: tools[subject].domain });
  else specs.push(subject ? { slug, type: "alternatives", subject: tools[subject].domain, others: logos.slice(0, 4) } : { slug, type: "list", tools: [logos[1], logos[3], logos[0], logos[2], logos[4]] });
}
if (!specs.length) process.exit(console.log("Every post has its cover."));

const dir = mkdtempSync(join(tmpdir(), "covers-"));
try {
  const build = join(dir, "site/build");
  mkdirSync(join(dir, "site/public/img/blog"), { recursive: true });
  mkdirSync(join(build, "cover-logos"), { recursive: true });
  cpSync(join(site, "build/cover-art"), join(build, "cover-art"), { recursive: true });
  cpSync(join(site, "build/cover-logos"), join(build, "cover-logos"), { recursive: true });
  for (const [id, t] of Object.entries(tools)) if (existsSync(join(root, `public/blog/logos/${id}.png`))) cpSync(join(root, `public/blog/logos/${id}.png`), join(build, "cover-logos", `${t.domain}.png`));
  for (const f of ["hairline.js", "covers.mjs", "cover-kit.mjs", "cover-scenes.mjs", "cover-stage.mjs"]) {
    const code = readFileSync(join(site, "build", f), "utf8");
    writeFileSync(join(build, f), f === "hairline.js" ? code : code.replace(/#[0-9a-f]{6}/g, (c) => BLUE[c] ?? c));
  }
  cpSync(join(site, "public/index.html"), join(dir, "site/public/index.html"));
  cpSync(join(root, "src/app/icon.svg"), join(dir, "site/public/icon.svg"));
  symlinkSync(join(root, "node_modules"), join(dir, "node_modules"));
  writeFileSync(join(build, "run.mjs"), `import { render } from "./covers.mjs";\nawait render(${JSON.stringify(specs)});\n`);
  execFileSync("node", [join(build, "run.mjs")], { stdio: "inherit" });
  mkdirSync(out, { recursive: true });
  cpSync(join(dir, "site/public/img/blog"), out, { recursive: true });
} finally {
  rmSync(dir, { recursive: true, force: true });
}
