import { en } from './en';

export type SupportedLocale = 'en';

const dictionaries = {
  en,
} as const;

export function useTranslation(locale: SupportedLocale = 'en') {
  return {
    t: dictionaries[locale],
    locale,
  };
}
