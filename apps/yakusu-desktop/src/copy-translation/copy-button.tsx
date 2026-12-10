import { Button } from "@r_masseater/masseater-utils/ui/button";
import { useCallback } from "react";
import type { ReactNode } from "react";

import { useTranslation } from "#/translation/index.ts";

import { CopyIcon } from "./copy-icon.tsx";
import { CopyStatus } from "./copy-status.tsx";
import { useCopyText } from "./copy.ts";

/** @hime5 yakusu-desktop.copy-translation.button-label */
const LABEL = "翻訳をコピー";

export const CopyButton = (): ReactNode => {
  const output = useTranslation();
  const copyText = useCopyText();
  const onClick = useCallback(() => {
    if (output.status === "translated") {
      copyText(output.text);
    }
  }, [copyText, output]);
  if (output.status !== "translated") {
    return false;
  }
  return (
    <>
      <Button
        aria-label={LABEL}
        className="ml-auto rounded-full"
        size="icon"
        variant="ghost"
        onClick={onClick}
      >
        <CopyIcon />
      </Button>
      <CopyStatus />
    </>
  );
};
