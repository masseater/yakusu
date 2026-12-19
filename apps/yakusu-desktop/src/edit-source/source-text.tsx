import { Option } from "effect";
import { useCallback } from "react";
import type { ChangeEvent, ReactNode } from "react";

import { MAX_CHARACTERS, useDirection, useDraft, useSetDraft } from "#/translation/index.ts";

/** @hime5 yakusu-desktop.edit-source.source-label */
const LABEL = "原文";

export const SourceText = (): ReactNode => {
  const draft = useDraft();
  const setDraft = useSetDraft();
  const { source, detected } = useDirection();
  const onChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => {
      setDraft(event.currentTarget.value);
    },
    [setDraft],
  );
  return (
    <textarea
      aria-label={LABEL}
      className="min-h-56 flex-1 resize-none bg-transparent py-5 pr-14 pl-6 text-2xl leading-relaxed outline-none"
      lang={source.pipe(
        Option.orElse(() => detected),
        Option.getOrUndefined,
      )}
      maxLength={MAX_CHARACTERS}
      spellCheck={false}
      value={draft}
      onChange={onChange}
    />
  );
};
