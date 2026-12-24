export type Lang = 'en' | 'ar';

/** One piece of prose in both languages. The Arabic is its own wording, not a translation. */
export interface Text {
  en: string;
  ar: string;
}

/** Invisible left-to-right marks: without them "C++" next to Arabic is drawn as "++C". */
const keepOrder = (ar: string) => ar.replace(/\u200e*([Cg]\+\+)\u200e*/g, '\u200e$1\u200e');

export const t = (en: string, ar: string): Text => ({ en, ar: keepOrder(ar) });
