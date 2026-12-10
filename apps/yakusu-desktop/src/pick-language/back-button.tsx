import { Button } from "@r_masseater/masseater-utils/ui/button";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

import { useClosePicker } from "./search.ts";

/** @hime5 yakusu-desktop.pick-language.back-label */
const LABEL = "戻る";

export const BackButton = (): ReactNode => (
  <Button
    aria-label={LABEL}
    className="rounded-full"
    size="icon"
    variant="ghost"
    onClick={useClosePicker()}
  >
    <ArrowLeft className="size-5" />
  </Button>
);
