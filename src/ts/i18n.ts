// Language state, typed lookups and DOM translation. English is the default.
import { en, type Dict } from "../i18n/en";
import { ru } from "../i18n/ru";
import type { L, Lang } from "../data/projects";
import { load, save } from "./utils";

export type Key = keyof Dict;
const dicts: Record<Lang, Dict> = { en, ru };
const STORAGE_KEY = "lang";

let lang: Lang = load(STORAGE_KEY) === "ru" ? "ru" : "en";
export const getLang = (): Lang => lang;

/** t("about.caption", { age: "22" }) replaces {age}. */
export function t(key: Key, vars: Record<string, string | number> = {}): string {
  return dicts[lang][key].replace(/\{(\w+)\}/g, (m, name: string) => String(vars[name] ?? m));
}

/** Picks the text of the current language from an {en, ru} pair. */
export const loc = (l: L): string => l[lang];

type PluralBase = "unit.year" | "unit.exp";
/** Word for a number with the plural rules of the current language ("1 год", "2 года", "5 лет"). */
export function plural(base: PluralBase, n: number): string {
  const rule = new Intl.PluralRules(lang).select(n);
  const key = `${base}.${rule === "zero" || rule === "two" ? "other" : rule}` as Key;
  return t(key);
}

/** Fills data-i18n="key" (text) and data-i18n-attr="attr:key;attr2:key2" (attributes). */
export function applyI18n(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n as Key);
  });
  root.querySelectorAll<HTMLElement>("[data-i18n-attr]").forEach((el) => {
    for (const pair of (el.dataset.i18nAttr ?? "").split(";")) {
      const [attr, key] = pair.split(":").map((s) => s.trim());
      if (attr && key) el.setAttribute(attr, t(key as Key));
    }
  });
}

/** Meta tags that depend on the language. */
function applyMeta(): void {
  document.documentElement.lang = lang;
  document.title = t("meta.title");
  const set = (sel: string, value: string) => document.querySelector(sel)?.setAttribute("content", value);
  set('meta[name="description"]', t("meta.description"));
  set('meta[property="og:title"]', t("meta.title"));
  set('meta[property="og:description"]', t("meta.description"));
  set('meta[name="twitter:title"]', t("meta.title"));
  set('meta[name="twitter:description"]', t("meta.description"));
  set('meta[property="og:locale"]', lang === "ru" ? "ru_RU" : "en_US");
}

export function setLang(next: Lang): void {
  lang = next;
  save(STORAGE_KEY, next);
  applyMeta();
  applyI18n();
  document.dispatchEvent(new CustomEvent("langchange", { detail: next }));
}

/** Call once at start: translates the static markup with the stored language. */
export function initI18n(): void {
  applyMeta();
  applyI18n();
}

/** Re-render hook for modules that build their DOM from data. */
export const onLangChange = (fn: () => void): void => document.addEventListener("langchange", fn);
