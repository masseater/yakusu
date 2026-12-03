import { Button } from "@r_masseater/masseater-utils/ui/button";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

import { useClosePicker } from "#/features/pick-language/model/search.ts";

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
