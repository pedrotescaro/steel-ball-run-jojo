import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { loadContent, translateContent, type ContentDictionary } from './content';
import { en } from './en';
import { ja } from './ja';

/**
 * Interface translations. The Portuguese sentence is the key, so components read naturally
 * (`t('Personagens')`) and any phrase missing from a dictionary falls back to Portuguese.
 * `{name}` placeholders are filled from the second argument.
 */
export type Lang = 'pt' | 'en' | 'ja';
export const LANGS: { id: Lang; label: string; short: string; locale: string; flag: string }[] = [
  { id: 'pt', label: 'Português (Brasil)', short: 'PT', locale: 'pt-BR', flag: 'br' },
  { id: 'en', label: 'English (US)', short: 'EN', locale: 'en-US', flag: 'us' },
  { id: 'ja', label: '日本語', short: 'JA', locale: 'ja', flag: 'jp' },
];
const dictionaries: Record<Lang, Record<string, string>> = { pt: {}, en, ja };

type Vars = Record<string, string | number>;
const fill = (text: string, vars?: Vars) => vars ? text.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? '')) : text;

export function translate(lang: Lang, text: string, vars?: Vars) {
  return fill(dictionaries[lang][text] ?? text, vars);
}

interface I18n {
  lang: Lang;
  locale: string;
  setLang: (lang: Lang) => void;
  t: (text: string, vars?: Vars) => string;
  /** Catalogue text (bios, abilities, stages…): translated when a dictionary entry exists. */
  tc: {
    (text: string): string;
    (text: string | undefined): string | undefined;
  };
}

const Ctx = createContext<I18n | null>(null);

function initialLang(): Lang {
  const browser = typeof navigator === 'undefined' ? 'pt' : navigator.language.toLowerCase();
  if (browser.startsWith('ja')) return 'ja';
  if (browser.startsWith('pt')) return 'pt';
  return 'en';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useLocalStorage<Lang>('sbr:lang', initialLang());
  const lang: Lang = LANGS.some((l) => l.id === stored) ? stored : 'pt';
  const locale = LANGS.find((l) => l.id === lang)!.locale;
  const t = useCallback((text: string, vars?: Vars) => translate(lang, text, vars), [lang]);
  const [content, setContent] = useState<{ lang: Lang; dictionary: ContentDictionary } | null>(null);
  useEffect(() => {
    let live = true;
    loadContent(lang)?.then((dictionary) => { if (live) setContent({ lang, dictionary }); });
    return () => { live = false; };
  }, [lang]);
  const dictionary = content?.lang === lang ? content.dictionary : null;
  const tc = useCallback(((text: string | undefined) => translateContent(lang, dictionary, text)) as I18n['tc'], [lang, dictionary]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dataset.lang = lang;
  }, [lang, locale]);

  const value = useMemo(() => ({ lang, locale, setLang: setStored, t, tc }), [lang, locale, setStored, t, tc]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const value = useContext(Ctx);
  if (!value) throw new Error('useI18n must be used inside I18nProvider');
  return value;
}

export const useT = () => useI18n().t;
export const useTc = () => useI18n().tc;
