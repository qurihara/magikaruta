// ==========================
// match-archive.js
// ==========================
// 試合映像アーカイブのページ（match-archive.html）の一覧を組み立てる（v0.29.0 で about.js から分けた）。
// ==========================

import { matchList } from "./matches.js?v=0.29.0";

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
