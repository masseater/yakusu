import { page } from "vite-plus/test/browser";

/** @hime5 yakusu-desktop.test.screen.source-textbox */
export const source = page.getByRole("textbox", { name: "原文" });

/** @hime5 yakusu-desktop.test.screen.output-status */
export const output = page.getByRole("status", { name: "訳文" });

/** @hime5 yakusu-desktop.test.screen.main-region */
export const main = page.getByRole("main");
