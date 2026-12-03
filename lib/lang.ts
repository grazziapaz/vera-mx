export type Lang = "en" | "es";

export const LANG_KEY = "vera.lang";

export function detectLang(): Lang {
  if (typeof navigator === "undefined") return "en";
  return navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
}
