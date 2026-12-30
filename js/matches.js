// ==========================
// matches.js
// ==========================
// 試合映像アーカイブのページ（match-archive.html）の一覧（v0.28.0）。
// 映像は、大きいので別のリポジトリ qurihara/magikaruta-match-archive に置いてある。
// 映像の置き場所を替えるときは、matchVideoUrl だけを直す。
// 勝敗は、見る前に結果が分からないように、ここにも画面にも書かない。
// ==========================

/** 試合の番号から、映像の URL を作る。 */
export function matchVideoUrl(no) {
  // 同じ配信先の、隣のリポジトリを指す（公開先では https://unryu.org/magikaruta-match-archive/video/ になる）。
  // パスに /video/ を含めると、サービスワーカー（sw.js）が映像に手を出さない。
  return new URL(`../../magikaruta-match-archive/video/match-${String(no).padStart(2, "0")}.mp4`, import.meta.url).href;
}

const PLAYERS = {
  nishimaki: { ja: "西牧 美渚さん", hira: "にしまきさん", en: "Nishimaki-san" },
  takehana: { ja: "竹花 勇人さん", hira: "たけはなさん", en: "Takehana-san" },
  kumehara: { ja: "粂原 圭太郎さん", hira: "くめはらさん", en: "Kumehara-san" },
  jimi: { ja: "自見 壮二朗さん", hira: "じみさん", en: "Jimi-san" },
};

// 対戦の組み合わせごとに3試合ずつ。players は、映像の左、右の順。interval は電子音の間隔（秒）。
// matches は、試合の番号、空札の枚数、映像の長さ（秒。再生の画面と同じく、秒未満を切り捨てる）。
export const MATCH_GROUPS = [
  { players: ["nishimaki", "kumehara"], interval: 0.4, matches: [[1, 0, 146], [2, 3, 196], [3, 0, 206]] },
  { players: ["jimi", "takehana"], interval: 0.4, matches: [[4, 3, 137], [5, 0, 419], [6, 3, 211]] },
  { players: ["jimi", "nishimaki"], interval: 0.2, matches: [[7, 0, 172], [8, 3, 147], [9, 0, 233]] },
  { players: ["kumehara", "takehana"], interval: 0.2, matches: [[10, 3, 237], [11, 0, 200], [12, 3, 249]] },
];

// 試合ごとの注記。試合を開いたときに、映像の上に出す。
const NOTES = {
  1: {
    ja: "この試合は、♠2 が場に無いまま、6枚対5枚で始まっています。",
    hira: "この しあいは、♠2 が ばに ない まま、6まい と 5まいで はじまって います。",
    en: "This match starts with 6 cards against 5: the 2 of spades is not on the table.",
  },
};

const TEXT = {
  ja: {
    vs: (a, b) => `${a} 対 ${b}`,
    interval: (s) => `音の間隔 ${s.toFixed(1)}秒`,
    match: (n) => `第${n}試合`,
    blanks: (n) => (n ? `空札${n}枚` : "空札なし"),
    length: (m, s) => (s ? `${m}分${s}秒` : `${m}分`),
  },
  hira: {
    vs: (a, b) => `${a} と ${b}`,
    interval: (s) => `おとの あいだ ${s.toFixed(1)}びょう`,
    match: (n) => `だい${n}しあい`,
    blanks: (n) => (n ? `からふだ ${n}まい` : "からふだ なし"),
    // 1、3、4、6、8、10分は「ぷん」、それ以外は「ふん」と読む。
    length: (m, s) => `${m}${[1, 3, 4, 6, 8, 0].includes(m % 10) ? "ぷん" : "ふん"}${s ? ` ${s}びょう` : ""}`,
  },
  en: {
    vs: (a, b) => `${a} vs ${b}`,
    interval: (s) => `Beep interval ${s.toFixed(1)} s`,
    match: (n) => `Match ${n}`,
    blanks: (n) => (n ? `${n} dead cards` : "No dead cards"),
    length: (m, s) => (s ? `${m} min ${s} s` : `${m} min`),
  },
};

/** 画面に出す文字を、言語ごとに組み立てる。 */
export function matchList(lang) {
  const t = TEXT[lang] || TEXT.ja;
  const key = TEXT[lang] ? lang : "ja";
  return MATCH_GROUPS.map((g) => ({
    title: t.vs(...g.players.map((p) => PLAYERS[p][key])),
    interval: t.interval(g.interval),
    matches: g.matches.map(([no, blanks, sec]) => ({
      no,
      title: t.match(no),
      blanks: t.blanks(blanks),
      length: t.length(Math.floor(sec / 60), sec % 60),
      url: matchVideoUrl(no),
      note: NOTES[no]?.[key] ?? "",
    })),
  }));
}
