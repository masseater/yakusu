import { useAtomSet, useAtomValue } from "@effect/atom-react";
import { Option } from "effect";
import { Atom } from "effect/reactivity";

import { FORM_CHOICE } from "#/api/index.ts";
import type { Form, FormChoice } from "#/api/index.ts";
import { LANGUAGE_CODE } from "#/language/index.ts";
import type { LanguageCode } from "#/language/index.ts";

/** @hime5 yakusu-desktop.translation.form-option */
export type FormOption = Readonly<{ choice: FormChoice; label: string }>;

export const FORM_OPTIONS: readonly FormOption[] = [
  { choice: FORM_CHOICE.auto, label: "自動" },
  { choice: FORM_CHOICE.polite, label: "です・ます" },
  { choice: FORM_CHOICE.plain, label: "である" },
];

/** @hime5 yakusu-desktop.translation.form-choice-atom */
const formChoiceAtom = Atom.make<FormChoice>(FORM_CHOICE.auto);

export const formFor = ({
  target,
  choice,
}: Readonly<{ target: LanguageCode; choice: FormChoice }>): Option.Option<Form> => {
  if (target !== LANGUAGE_CODE.ja || choice === FORM_CHOICE.auto) {
    return Option.none();
  }
  return Option.some(choice);
};

export const useFormChoice = (): FormChoice => useAtomValue(formChoiceAtom);

export const useSetFormChoice = (): ((choice: FormChoice) => void) => useAtomSet(formChoiceAtom);
