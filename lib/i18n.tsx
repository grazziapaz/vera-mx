"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { detectLang, LANG_KEY, type Lang } from "./lang";
import { messages, type Messages } from "./messages";

type Api = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  m: Messages;
};

const Ctx = createContext<Api | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const stored = window.localStorage.getItem(LANG_KEY);
    const next: Lang = stored === "en" || stored === "es" ? stored : detectLang();
    setLangState(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = lang === "es" ? "Vera — La casa, lista antes del primer día" : "Vera — Home sorted before day one";
  }, [lang]);

  const api = useMemo<Api>(() => ({
    lang,
    setLang: (next) => {
      setLangState(next);
      window.localStorage.setItem(LANG_KEY, next);
    },
    m: messages[lang],
  }), [lang]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const value = useContext(Ctx);
  if (!value) throw new Error("useI18n outside LanguageProvider");
  return value;
}

export function LangToggle({ light = false }: { light?: boolean }) {
  const { lang, setLang } = useI18n();
  const base = light ? "border-white/30 text-white" : "border-[#E3E3DE] text-[#56564F]";
  const on = light ? "bg-white text-[#141413]" : "bg-[#141413] text-white";
  return (
    <div className={`flex h-8 items-center rounded-[6px] border p-0.5 font-mono text-[11px] font-medium tracking-[0.06em] ${base}`} role="group" aria-label={lang === "es" ? "Idioma" : "Language"}>
      {(["en", "es"] as const).map((option) => (
        <button key={option} type="button" onClick={() => setLang(option)} className={`h-7 rounded-[4px] px-2 ${lang === option ? on : ""}`}>
          {option.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function formatMxn(value: number, lang: Lang) {
  return `MXN ${Math.round(value).toLocaleString(lang === "es" ? "es-MX" : "en-US")}`;
}
