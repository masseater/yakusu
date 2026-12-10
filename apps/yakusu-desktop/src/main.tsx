import { startScreenTelemetry } from "@r_masseater/masseater-utils/desktop-shell/telemetry";
import { followColorScheme } from "@r_masseater/masseater-utils/ui/color-scheme";
import { QueryClient } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { tauriEngine } from "#/api/index.ts";
import { TranslatorPage } from "#/translator/index.ts";

import { Providers } from "./state.tsx";

startScreenTelemetry("yakusu-screen");

followColorScheme();

/** @hime5 yakusu-desktop.app.mount-root */
const root = document.querySelector("#root");

if (root !== null) {
  createRoot(root).render(
    <StrictMode>
      <Providers client={new QueryClient()} engine={tauriEngine}>
        <TranslatorPage />
      </Providers>
    </StrictMode>,
  );
}
