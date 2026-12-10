import { PageFooter } from "@r_masseater/masseater-utils/ui/page-footer";
import type { ReactNode } from "react";

/** @hime5 yakusu-desktop.translator.credit-label */
const CREDIT = "Built with PLaMo";

export const Credit = (): ReactNode => <PageFooter variant="credit">{CREDIT}</PageFooter>;
