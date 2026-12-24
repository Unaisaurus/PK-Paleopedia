import { languages } from '#lib/i18n/i18n.ts';

export const entries = () => Object.keys(languages).map((lang) => ({ lang }));
