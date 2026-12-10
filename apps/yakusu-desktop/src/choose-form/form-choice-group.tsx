import { Array, pipe } from "effect";
import { ToggleGroup } from "radix-ui";
import { useCallback } from "react";
import type { ReactNode } from "react";

import { LANGUAGE_CODE } from "#/language/index.ts";
import {
  useDirection,
  FORM_OPTIONS,
  useFormChoice,
  useSetFormChoice,
} from "#/translation/index.ts";
import type { FormChoice } from "#/translation/index.ts";

import { FormChoiceItem } from "./form-choice-item.tsx";

/** @hime5 yakusu-desktop.choose-form.group-label */
const LABEL = "文体";

const isFormChoice = (value: string): value is FormChoice =>
  pipe(
    FORM_OPTIONS,
    Array.some(({ choice }) => choice === value),
  );

export const FormChoiceGroup = (): ReactNode => {
  const { target } = useDirection();
  const current = useFormChoice();
  const setChoice = useSetFormChoice();
  const onValueChange = useCallback(
    (value: string) => {
      if (isFormChoice(value)) {
        setChoice(value);
      }
    },
    [setChoice],
  );
  if (target !== LANGUAGE_CODE.ja) {
    return false;
  }
  return (
    <ToggleGroup.Root
      aria-label={LABEL}
      className="inline-flex rounded-full border p-0.5 text-xs"
      type="single"
      value={current}
      onValueChange={onValueChange}
    >
      {pipe(
        FORM_OPTIONS,
        Array.map((option) => <FormChoiceItem key={option.choice} option={option} />),
      )}
    </ToggleGroup.Root>
  );
};
