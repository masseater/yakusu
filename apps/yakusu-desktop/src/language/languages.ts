import { Array, Option, Order, Record, pipe } from "effect";

/** @hime5 yakusu-desktop.language.code-by-name */
export const LANGUAGE_CODE = {
  ja: "ja",
  en: "en",
  "zh-hans": "zh-hans",
  "zh-hant": "zh-hant",
  ko: "ko",
  ar: "ar",
  az: "az",
  be: "be",
  bg: "bg",
  bn: "bn",
  ca: "ca",
  ceb: "ceb",
  de: "de",
  es: "es",
  et: "et",
  eu: "eu",
  fa: "fa",
  fr: "fr",
  gu: "gu",
  he: "he",
  hi: "hi",
  hr: "hr",
  hu: "hu",
  hy: "hy",
  id: "id",
  it: "it",
  jv: "jv",
  ka: "ka",
  kk: "kk",
  km: "km",
  lt: "lt",
  lv: "lv",
  ml: "ml",
  mr: "mr",
  ms: "ms",
  my: "my",
  ne: "ne",
  nl: "nl",
  pa: "pa",
  pl: "pl",
  ru: "ru",
  si: "si",
  sk: "sk",
  sl: "sl",
  sr: "sr",
  sw: "sw",
  ta: "ta",
  te: "te",
  th: "th",
  tl: "tl",
  ur: "ur",
  uz: "uz",
  vi: "vi",
} as const;

export type LanguageCode = (typeof LANGUAGE_CODE)[keyof typeof LANGUAGE_CODE];

/** @hime5 yakusu-desktop.language.language */
export type Language = Readonly<{ code: LanguageCode; name: string }>;

/** @hime5 yakusu-desktop.language.display-locale */
const DISPLAY_LOCALE = "ja";

/** @hime5 yakusu-desktop.language.equal-order */
const SAME = 0;

/** @hime5 yakusu-desktop.language.display-names */
const displayNames = new Intl.DisplayNames([DISPLAY_LOCALE], { type: "language" });

/** @hime5 yakusu-desktop.language.collator */
const collator = new Intl.Collator(DISPLAY_LOCALE);

export const languageName = (code: LanguageCode): string => displayNames.of(code) ?? code;

const READINGS: Record.ReadonlyRecord<string, string> = {
  日本語: "にほんご",
  英語: "えいご",
  簡体中国語: "かんたいちゅうごくご",
  繁体中国語: "はんたいちゅうごくご",
  韓国語: "かんこくご",
};

const readingOf = (name: string): string =>
  pipe(
    Record.get(READINGS, name),
    Option.getOrElse(() => name),
  );

const byName = Order.make<Language>((self, that) =>
  Order.Number(collator.compare(readingOf(self.name), readingOf(that.name)), SAME),
);

export const LANGUAGES: readonly Language[] = pipe(
  Record.values(LANGUAGE_CODE),
  Array.map((code) => ({ code, name: languageName(code) })),
  Array.sortBy(byName),
);

export const otherOf = (code: LanguageCode): LanguageCode => {
  if (code === LANGUAGE_CODE.en) {
    return LANGUAGE_CODE.ja;
  }
  return LANGUAGE_CODE.en;
};
