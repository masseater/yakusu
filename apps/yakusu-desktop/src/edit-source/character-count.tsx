import type { ReactNode } from "react";

import { MAX_CHARACTERS, useDraft } from "#/translation/index.ts";

/** @hime5 yakusu-desktop.edit-source.number-formatter */
const counter = new Intl.NumberFormat("ja");

/** @hime5 yakusu-desktop.edit-source.formatted-limit */
const LIMIT = counter.format(MAX_CHARACTERS);

export const CharacterCount = (): ReactNode => (
  <p className="text-muted-foreground px-6 pb-3 text-right text-xs tabular-nums">
    {`${counter.format(useDraft().length)} / ${LIMIT}`}
  </p>
);
