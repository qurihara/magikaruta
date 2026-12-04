// ==========================
// config.js
// ==========================
// まじかるた読み上げアプリの定数を、この1か所にまとめる。
// 版の数字（APP_VERSION）もここだけで管理する。直したら必ず上げ、README の変更履歴に1行書く。
// このファイルはブラウザと node --test の両方から読み込むので、DOM に触れない。
// ==========================

export const APP_VERSION = "0.21.0";

// --------------------------
// 電子音の間隔 t
// --------------------------

// 電子音の間隔 t の5水準（秒）。隣り合う水準の比が2倍の等比の並びである。
export const T_LEVELS = [0.1, 0.2, 0.4, 0.8, 1.6];

// 公開版で t の5水準に添える速さの言葉（とても速い〜とてもゆっくり）は、日本語と英語の両方を i18n.js の辞書に置く（v0.4.0）。

// 準備音が鳴り終わってから最初の電子音が鳴り始めるまでの無音の長さ（秒）。読みごとに、この範囲から一様に無作為に選ぶ。
// 読みの始まる時機を予想しにくくするためである（v0.11.0。それまでは準備音の鳴り始めから 1.0 秒の固定で、無音は約 0.78 秒だった）。
export const CUE_SILENCE_SEC = { min: 1.2, max: 2.0 };

// --------------------------
// 公開版
// --------------------------

// localStorage の鍵の接頭辞。このアプリは設定（ルールと間隔）と画面の言語だけを保存する。
// 同じ unryu.org の下で動く元のアプリ（https://unryu.org/magikaruta-reader/ 、鍵の接頭辞は majikaruta-reader:）と
// localStorage を共有するので、鍵がぶつからない別の接頭辞にする（v0.8.0）。
export const STORAGE_PREFIX = "magikaruta:v1:";

// 公開版のルール。値の範囲と札の種類の数を、ここで決める。
// 赤と黒は「ほかの遊び方」として目立たない位置に置く（other: true）。
// ルールの名前と要約の文言は、日本語と英語の両方を i18n.js の辞書（rule.<key>.name、rule.<key>.summary）に置く（v0.4.0）。
export const RULES = {
  standard: {
    key: "standard",
    maxValue: 12,
    kinds: 1,
    blank: false,
  },
  blank: {
    key: "blank",
    maxValue: 13,
    kinds: 1,
    blank: true,
  },
  redblack: {
    key: "redblack",
    maxValue: 6,
    kinds: 2,
    blank: false,
    other: true,
  },
};
export const RULE_KEYS = ["standard", "blank", "redblack"];

export const DEFAULT_PUBLIC_SETTINGS = {
  rule: "standard",
  tSec: 0.4,
};

// --------------------------
// 音
// --------------------------

// 電子音の高さと長さ。
export const AUDIO = {
  toneHz: 880,             // 通常の音（「ピン」）
  // 準備音（開始音）。ド・ミ・ソを素早く上がる分散和音「ポロロン」（v0.13.0。それまではドの1音だった）。
  // 数える電子音（880 Hz の正弦波の短い音）と聞き分けやすいように、三角波の柔らかい音色で、各音に余韻を残す。
  // 栗原さんが試聴のページの候補 M2 から選んだ（試聴のページは v0.21.0 で消した。git の履歴の docs/cue-candidates.html にある）。
  cue: {
    notesHz: [523.25, 659.25, 783.99], // ド、ミ、ソ
    stepSec: 0.07,                     // 隣り合う音の鳴り始めの間
    noteSec: 0.45,                     // 1つの音が消えるまでの長さ
    wave: "triangle",
    gain: 0.75,
  },
  prepDurationSec: 0.59,   // 準備音の全体の長さ（最初の音の鳴り始めから最後の音が消えるまで）。0.07 × 2 + 0.45
  maxToneDurationSec: 0.08,// 通常の音の長さの上限。実際の長さは min(t/2, この値)
  lastDurationSec: 0.22,   // 最後の音の長さ。色を聞き分けやすいように通常の音より長くする
  attackSec: 0.005,        // 立ち上がりの傾斜（クリック音を避ける）
  releaseSec: 0.012,       // 減衰の傾斜
  leadSec: 0.12,           // ボタンを押してから準備音までの余白（予約が過去にならないように）
};

// 札の種類。公開版の「赤と黒」で使う。種類が1つのルールでは、最後の音は赤（高い音）の定義を使う。
// 赤の札は通常の音の1オクターブ上、黒の札は1オクターブ下で終わる。
// ink は画面の文字の色である。種類の呼び名（赤、黒）は i18n.js の辞書（kind.<key>）に置く（v0.4.0）。
export const KIND_DEFS = [
  { key: "red",   lastHz: 1760, wave: "sine", gainScale: 1.0, ink: "#c8321e" },
  { key: "black", lastHz: 440,  wave: "sine", gainScale: 1.0, ink: "#2b2723" },
];

// --------------------------
// 点滅
// --------------------------

// 音に合わせて「読む」の札をほのかに光らせる長さ（秒）。色は css/style.css の .read-glow で決める。
export const GLOW = {
  maxToneFlashSec: 0.1,   // 通常の音の点滅の長さの上限。実際の長さは min(t/2, この値)
  prepFlashSec: 0.3,      // 準備音（「ポロロン」）に合わせて「読む」の札を光らせる長さ
  lastFlashSec: 0.35,
};

// 読み終えてから次の読みを受け付けるまでの間（秒）。最後の音が鳴り終わるのを待つ。
export const AFTER_READ_SEC = 0.35;

// 答えの確認の長押しの時間（ミリ秒）。app.js が、ui.js の setupHold にこの値を渡す。
// v0.2.2 で、長すぎるという栗原さんの指摘を受けて 900 から半分の 450 にした。短く押しただけでは答えを出さない。
export const REVEAL_HOLD_MS = 450;
// 答えを表示しておく時間（ミリ秒）。画面を触れば早く消せる。
export const REVEAL_SHOW_MS = 8000;
