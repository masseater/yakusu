import type { ReactNode } from "react";

import { LanguagePicker } from "#/features/pick-language/index.ts";
import { usePicker } from "#/shared/language/index.ts";

import { Panes } from "./panes.tsx";

export const Workspace = (): ReactNode => {
  const picker = usePicker();
  if (picker.kind === "open") {
    return <LanguagePicker side={picker.side} />;
  }
  return <Panes />;
};
