export type Lang = 'en' | 'ar';

/** One piece of prose in both languages. The Arabic is its own wording, not a translation. */
export interface Text {
  en: string;
  ar: string;
}

/** Invisible left-to-right marks: without them "C++" next to Arabic is drawn as "++C". */
const keepOrder = (ar: string) => ar.replace(/[Cg]\+\+/g, '\u200e$&\u200e');

export const t = (en: string, ar: string): Text => ({ en, ar: keepOrder(ar) });
