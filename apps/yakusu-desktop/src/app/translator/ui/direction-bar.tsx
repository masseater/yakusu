import type { ReactNode } from "react";

import { LanguageBar } from "#/features/pick-language/index.ts";
import { SwapButton } from "#/features/swap-languages/index.ts";
import { useDirection } from "#/shared/translation/index.ts";

export const DirectionBar = (): ReactNode => {
  const { detected, target } = useDirection();
  return (
    <LanguageBar detected={detected} target={target}>
      <SwapButton />
    </LanguageBar>
  );
};
