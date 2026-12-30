// The score viewer's own texts, so it is complete on its own. English is always there; every
// other language is a file of its own under ./locales, loaded when it is chosen, so a page only
// downloads the language it shows. t() is synchronous: await initLocale() (the browser's language)
// or setLocale() before creating anything.
// Adding a language: ./locales/<code>.ts and one line in LOADERS.
import en from "./locales/en";

export type Dict = Record<string, string>;

const LOADERS: Record<string, () => Promise<{ default: Dict }>> = {
  fr: () => import("./locales/fr"),
  ja: () => import("./locales/ja"),
  es: () => import("./locales/es"),
  de: () => import("./locales/de"),
  pt: () => import("./locales/pt"),
  ru: () => import("./locales/ru"),
  zh: () => import("./locales/zh"),
  it: () => import("./locales/it"),
  pl: () => import("./locales/pl"),
  ko: () => import("./locales/ko"),
  tr: () => import("./locales/tr"),
  nl: () => import("./locales/nl"),
  sv: () => import("./locales/sv"),
  nb: () => import("./locales/nb"),
  da: () => import("./locales/da"),
  uk: () => import("./locales/uk"),
  cs: () => import("./locales/cs"),
  sk: () => import("./locales/sk"),
  bg: () => import("./locales/bg"),
  sr: () => import("./locales/sr"),
  hr: () => import("./locales/hr"),
  hu: () => import("./locales/hu"),
  ro: () => import("./locales/ro"),
  el: () => import("./locales/el"),
  fi: () => import("./locales/fi"),
  vi: () => import("./locales/vi"),
  id: () => import("./locales/id"),
  he: () => import("./locales/he"),
  ar: () => import("./locales/ar"),
  fa: () => import("./locales/fa"),
  "zh-TW": () => import("./locales/zh-TW"),
};

const loaded: Record<string, Dict> = { en };
let active: Dict = en;
let activeCode = "en";

/** The first of the browser's languages there is a dictionary for, else English. */
function detectLocale(): string {
  const langs = typeof navigator !== "undefined" ? navigator.languages ?? [navigator.language] : [];
  for (const l of langs) {
    const base = localeOf(l || "");
    if (base === "en" || LOADERS[base]) return base;
  }
  return "en";
}

/** Loads a language and switches to it ("fr", "pt-BR"...); unknown codes and failed loads give English. */
export async function setLocale(code: string): Promise<void> {
  const base = localeOf(code || "");
  const want = (activeCode = LOADERS[base] ? base : "en");
  let dict = loaded[want];
  if (!dict) {
    try {
      dict = loaded[want] = (await LOADERS[want]!()).default;
    } catch {
      dict = en;
    }
  }
  if (activeCode !== want) return; // another switch came in meanwhile
  active = dict;
}

/** Loads the browser's language. Await it, or setLocale(), before creating anything: until then the texts are English. */
export function initLocale(): Promise<void> {
  return setLocale(detectLocale());
}

export function t(key: string): string {
  return active[key] ?? en[key] ?? key;
}

/** Dictionary code for a language tag: zh-TW/HK/MO/Hant is Traditional Chinese, no/nn Bokmål, iw Hebrew, in Indonesian. */
function localeOf(tag: string): string {
  const parts = tag.toLowerCase().split("-");
  const base = parts[0]!;
  if (base === "zh" && parts.some((p) => p === "tw" || p === "hk" || p === "mo" || p === "hant")) return "zh-TW";
  if (base === "no" || base === "nn") return "nb";
  if (base === "in") return "id";
  return base === "iw" ? "he" : base;
}
