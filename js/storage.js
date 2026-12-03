// ==========================
// storage.js
// ==========================
// localStorage への保存と読み出し。このアプリは設定（ルールと電子音の間隔）と、画面の言語（v0.4.0）だけを保存し、
// ゲームの記録は残さない。プライベートブラウズなどで使えない場合も、アプリは動き続ける。すべての読み書きを try/catch で包む。
// ==========================

import { STORAGE_PREFIX } from "./config.js?v=0.11.0";

const SETTINGS_KEY = STORAGE_PREFIX + "settings";
const LANG_KEY = STORAGE_PREFIX + "lang";

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw !== null ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

export function saveSettings(s) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ rule: s.rule, tSec: s.tSec }));
    return true;
  } catch (_) {
    return false;
  }
}

// 画面の言語（"ja" か "en"）。読めなければ null を返し、呼び出し元が端末の言語から決める。
export function loadLang() {
  try {
    return localStorage.getItem(LANG_KEY);
  } catch (_) {
    return null;
  }
}

export function saveLang(lang) {
  try {
    localStorage.setItem(LANG_KEY, lang);
    return true;
  } catch (_) {
    return false;
  }
}
