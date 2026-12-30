// js/config.js の APP_VERSION を、ファイルを読み込むすべての箇所に「?v=バージョン」として書き込む。
// あわせて、sw.js の保存領域の名前と package.json の version もそろえる。
//   node tools/stamp_version.mjs          書き込む（npm run stamp）
//   node tools/stamp_version.mjs --check  書き込み漏れがあれば失敗する（npm test の最初に実行する）
//
// 公開先の unryu.org は JavaScript と CSS のファイルをブラウザに4時間保存させるので、
// URL を変えないと、新しいバージョンを公開しても古いファイルが使われ続ける。
// 元にしたのは breath-detector の tools/stamp_version.mjs である。
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const configSrc = fs.readFileSync(path.join(root, "js", "config.js"), "utf8");
const m = configSrc.match(/APP_VERSION\s*=\s*"([^"]+)"/);
if (!m) throw new Error("js/config.js に APP_VERSION が見つからない");
const V = m[1];
const check = process.argv.includes("--check");

// 書き換えの規則。ファイルごとに、元の文字列から書き換えたあとの文字列を作る関数を持つ。
const targets = [
  // index.html の src と href のうち、手元のファイル（css/style.css、js/app.js）を指すもの。
  ["index.html", (s) => s.replace(/\b(src|href)="((?:\.\/)?(?:[\w-]+\/)*[\w-]+\.(?:js|css))(\?v=[^"]*)?"/g,
    (_, attr, f) => `${attr}="${f}?v=${V}"`)],
  // about.html（紹介のページ、v0.24.0）の src と href。手元の JavaScript と CSS のほか、写真（img/）と映像（video/）にも付ける。
  ["about.html", (s) => s
    .replace(/\b(src|href)="((?:\.\/)?(?:[\w-]+\/)*[\w-]+\.(?:js|css))(\?v=[^"]*)?"/g, (_, attr, f) => `${attr}="${f}?v=${V}"`)
    .replace(/\b(src)="((?:img|video)\/[\w-]+\.(?:jpg|png|mp4))(\?v=[^"]*)?"/g, (_, attr, f) => `${attr}="${f}?v=${V}"`)],
  // match-archive.html（試合映像アーカイブのページ、v0.29.0）。
  ["match-archive.html", (s) => s
    .replace(/\b(src|href)="((?:\.\/)?(?:[\w-]+\/)*[\w-]+\.(?:js|css))(\?v=[^"]*)?"/g, (_, attr, f) => `${attr}="${f}?v=${V}"`)],
  // sw.js の保存領域の名前。
  ["sw.js", (s) => s.replace(/const CACHE = "magikaruta-v[^"]*";/, `const CACHE = "magikaruta-v${V}";`)],
  // package.json の version。
  ["package.json", (s) => s.replace(/"version": "[^"]*"/, `"version": "${V}"`)],
];
// js/ の下の import 文と import() の中の './名前.js'。
// あわせて、辞書の中の映像へのリンク（video/名前.mp4）にも付ける（v0.16.0。映像を作り直したときに古い映像が出ないようにする）。
for (const name of fs.readdirSync(path.join(root, "js"))) {
  if (!name.endsWith(".js")) continue;
  targets.push([path.join("js", name), (s) => s
    .replace(/(["'])(\.\/[\w-]+\.js)(\?v=[^"']*)?\1/g, (_, q, f) => `${q}${f}?v=${V}${q}`)
    .replace(/(video\/[\w-]+\.mp4)(\?v=[0-9.]+)?/g, (_, f) => `${f}?v=${V}`)]);
}

let stale = 0;
for (const [rel, rewrite] of targets) {
  const p = path.join(root, rel);
  const src = fs.readFileSync(p, "utf8");
  const out = rewrite(src);
  if (out === src) continue;
  stale++;
  if (check) console.log(`書き込み漏れ: ${rel}`);
  else { fs.writeFileSync(p, out); console.log(`書き込んだ: ${rel}`); }
}
if (check && stale > 0) {
  console.log(`node tools/stamp_version.mjs を実行してください（バージョン ${V}）`);
  process.exit(1);
}
if (check) console.log(`バージョン ${V} の書き込み漏れはない`);
else console.log(`バージョン ${V} を書き込んだ（${stale} 個のファイル）`);
