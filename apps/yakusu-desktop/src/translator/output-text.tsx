import { cn } from "@r_masseater/masseater-utils/ui/cn";
import type { ReactNode } from "react";

import { useDirection, useTranslation } from "#/translation/index.ts";

/** @hime5 yakusu-desktop.translator.output-placeholder */
const PLACEHOLDER = "翻訳";

/** @hime5 yakusu-desktop.translator.translating-label */
const TRANSLATING = "翻訳しています...";

export const OutputText = (): ReactNode => {
  const output = useTranslation();
  const { target } = useDirection();
  if (output.status === "empty") {
    return <span className="text-muted-foreground">{PLACEHOLDER}</span>;
  }
  if (output.status === "translating") {
    return <span className="text-muted-foreground">{TRANSLATING}</span>;
  }
  if (output.status === "failed") {
    return <span className="text-destructive text-base">{output.message}</span>;
  }
  return (
    <span className={cn(output.stale && "text-muted-foreground")} lang={target}>
      {output.text}
    </span>
  );
};
