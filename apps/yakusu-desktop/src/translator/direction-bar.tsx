import type { ReactNode } from "react";

import { LanguageBar } from "#/pick-language/index.ts";
import { SwapButton } from "#/swap-languages/index.ts";
import { useDirection } from "#/translation/index.ts";

export const DirectionBar = (): ReactNode => {
  const { detected, target } = useDirection();
  return (
    <LanguageBar detected={detected} target={target}>
      <SwapButton />
    </LanguageBar>
  );
};
