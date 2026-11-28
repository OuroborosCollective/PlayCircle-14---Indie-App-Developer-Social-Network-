export type SupportedLanguage = 'de' | 'en' | 'es' | 'fr';

export interface LanguageOption {
  code: SupportedLanguage;
  nativeName: string;
  countryCode: 'DE' | 'GB' | 'ES' | 'FR';
  shortLabel: 'DE' | 'EN' | 'ES' | 'FR';
}

export const LANGUAGE_STORAGE_KEY = 'playcircle14_lang';

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    code: 'de',
    nativeName: 'Deutsch',
    countryCode: 'DE',
    shortLabel: 'DE',
  },
  {
    code: 'en',
    nativeName: 'English',
    countryCode: 'GB',
    shortLabel: 'EN',
  },
  {
    code: 'es',
    nativeName: 'Español',
    countryCode: 'ES',
    shortLabel: 'ES',
  },
  {
    code: 'fr',
    nativeName: 'Français',
    countryCode: 'FR',
    shortLabel: 'FR',
  },
];

export function resolveSupportedLanguage(raw?: string | null): SupportedLanguage {
  if (!raw || typeof raw !== 'string') return 'de';
  const normalized = raw.trim().toLowerCase().split(/[-_]/)[0];
  if (normalized === 'de' || normalized === 'en' || normalized === 'es' || normalized === 'fr') {
    return normalized;
  }
  return 'de';
}

export function interpolate(
  template: string,
  params?: Record<string, string | number>
): string {
  if (!params) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, key: string) => {
    const val = params[key];
    return val !== undefined && val !== null ? String(val) : `{${key}}`;
  });
}
