// ==========================
// about.js
// ==========================
// 紹介のページ（about.html）の言語を切り替える（v0.24.0）。
// 本文は about.html の article[data-lang] に3つの言語で書いてあり、ここではどれを見せるかだけを決める。
// 言語の決め方はアプリと同じで、URL の ?lang=、保存した選択、端末の言語の順に決める（i18n.js の resolveLang）。
// 選んだ言語はアプリと同じ場所に保存するので、紹介のページで選んだ言語のまま、アプリを開ける。
// ==========================

import { resolveLang, normalizeLang, htmlLangOf } from "./i18n.js?v=0.28.1";
import { loadLang, saveLang } from "./storage.js?v=0.28.1";
import { APP_VERSION } from "./config.js?v=0.28.1";
import { matchList } from "./matches.js?v=0.28.1";

const TITLES = { ja: "まじかるたについて", hira: "まじかるたって なに？", en: "About MagiKaruta" };

let lang = resolveLang({ query: location.search, stored: loadLang(), navLang: navigator.language });

function apply() {
  document.documentElement.lang = htmlLangOf(lang);
  document.title = TITLES[lang] || TITLES.ja;
  document.querySelectorAll("article[data-lang]").forEach((a) => { a.hidden = a.dataset.lang !== lang; });
  document.querySelectorAll("[data-l]").forEach((el) => { el.hidden = el.dataset.l !== lang; });
  document.querySelectorAll(".lang-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  // アプリへのリンクに、いまの言語を付ける。
  document.querySelectorAll(".app-link").forEach((a) => a.setAttribute("href", `index.html?lang=${lang}`));
  // 見えなくなった言語の動画は止める。
  document.querySelectorAll("article[hidden] video").forEach((v) => { if (!v.paused) v.pause(); });
}

function setLang(next) {
  const l = normalizeLang(next);
  if (!l) return;
  lang = l;
  saveLang(lang);
  try {
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(history.state, "", url);
  } catch (_) { /* 書き換えられなくても切り替えは効く */ }
  apply();
}

/** 「試合映像アーカイブ」の一覧を組み立てる（v0.28.0）。映像は、試合を開いたときに初めて読み込む。 */
function buildMatchArchive(box) {
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };
  box.replaceChildren(...matchList(box.dataset.lang).map((g) => {
    const group = el("div", "match-group");
    const h = el("h3", "", g.title);
    h.append(" ", el("small", "", g.interval));
    group.append(h, ...g.matches.map((m) => {
      const d = el("details", "match-item");
      const s = el("summary");
      s.append(el("b", "", m.title), " ", el("span", "", m.blanks), " ", el("span", "match-length", m.length));
      d.append(s);
      if (m.note) d.append(el("p", "match-item-note", m.note));
      d.addEventListener("toggle", () => {
        let v = d.querySelector("video");
        if (!d.open) { if (v) v.pause(); return; }
        if (v) return;
        v = document.createElement("video");
        v.controls = true;
        v.playsInline = true;
        v.preload = "metadata";
        v.setAttribute("aria-label", `${m.title} ${g.title}`);
        v.src = m.url;
        d.append(v);
      });
      return d;
    }));
    return group;
  }));
}
document.querySelectorAll(".match-archive").forEach(buildMatchArchive);

// 動画を再生したら、ほかの動画を止める（2つの音が重ならないようにする）。
document.addEventListener("play", (ev) => {
  document.querySelectorAll("video").forEach((v) => { if (v !== ev.target && !v.paused) v.pause(); });
}, true);

document.querySelectorAll(".lang-btn").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
const ver = document.getElementById("version");
if (ver) ver.textContent = `v${APP_VERSION}`;
apply();
