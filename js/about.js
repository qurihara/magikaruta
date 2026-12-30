// ==========================
// about.js
// ==========================
// 紹介のページ（about.html）の言語を切り替える（v0.24.0）。
// 本文は about.html の article[data-lang] に3つの言語で書いてあり、ここではどれを見せるかだけを決める。
// 言語の決め方はアプリと同じで、URL の ?lang=、保存した選択、端末の言語の順に決める（i18n.js の resolveLang）。
// 選んだ言語はアプリと同じ場所に保存するので、紹介のページで選んだ言語のまま、アプリを開ける。
// ==========================

import { resolveLang, normalizeLang, htmlLangOf } from "./i18n.js?v=0.29.0";
import { loadLang, saveLang } from "./storage.js?v=0.29.0";
import { APP_VERSION } from "./config.js?v=0.29.0";

// 試合映像アーカイブのページ（match-archive.html、v0.29.0）でも、このスクリプトで言語を切り替える。
const TITLES = document.body.dataset.page === "match-archive"
  ? { ja: "まじかるた 試合映像アーカイブ", hira: "まじかるた しあいの どうが", en: "MagiKaruta Match Archive" }
  : { ja: "まじかるたについて", hira: "まじかるたって なに？", en: "About MagiKaruta" };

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

// 動画を再生したら、ほかの動画を止める（2つの音が重ならないようにする）。
document.addEventListener("play", (ev) => {
  document.querySelectorAll("video").forEach((v) => { if (v !== ev.target && !v.paused) v.pause(); });
}, true);

document.querySelectorAll(".lang-btn").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
const ver = document.getElementById("version");
if (ver) ver.textContent = `v${APP_VERSION}`;
apply();
