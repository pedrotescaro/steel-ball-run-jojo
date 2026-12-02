import { useEffect } from 'react';
import { useI18n } from '../i18n';

const BASE = 'Steel Ball Run Archives';
const DESCRIPTION = 'Enciclopédia de personagens, Stands, etapas e técnicas do Spin de JoJo’s Bizarre Adventure Parte 7: Steel Ball Run.';
const OG_LOCALE = { pt: 'pt_BR', en: 'en_US', ja: 'ja_JP' } as const;

/** Page title plus the description and share-preview tags, in the current language. */
export function useDocumentTitle(title?: string, description?: string) {
  const { lang, t } = useI18n();
  const text = description ?? t(DESCRIPTION);
  useEffect(() => {
    const heading = title ? title + ' · ' + BASE : BASE + ' — Every rider has a story';
    document.title = heading;
    const set = (selector: string, value: string) => document.querySelector(selector)?.setAttribute('content', value);
    set('meta[name="description"]', text);
    set('meta[property="og:title"]', heading);
    set('meta[property="og:description"]', text);
    set('meta[name="twitter:title"]', heading);
    set('meta[name="twitter:description"]', text);
    set('meta[property="og:locale"]', OG_LOCALE[lang]);
  }, [title, text, lang]);
}
