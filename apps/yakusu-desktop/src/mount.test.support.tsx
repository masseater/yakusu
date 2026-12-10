import { QueryClient } from "@tanstack/react-query";
import { Effect } from "effect";
import type { Scope } from "effect";
import { createRoot } from "react-dom/client";
import type { Root } from "react-dom/client";

import type { Engine } from "#/api/index.ts";
import { Providers } from "#/state.tsx";
import { TranslatorPage } from "#/translator/index.ts";

import styles from "#/styles.css?inline";
import fixedFonts from "./fixed-fonts.test.support.css?inline";

/** @hime5 yakusu-desktop.test.mount.mounted-screen */
type Mounted = Readonly<{ style: HTMLStyleElement; container: HTMLDivElement; root: Root }>;

const attach = (engine: Engine): Effect.Effect<Mounted> =>
  Effect.sync(() => {
    const style = document.createElement("style");
    style.textContent = styles + fixedFonts;
    document.head.append(style);
    const container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);
    root.render(
      <Providers client={new QueryClient()} engine={engine}>
        <TranslatorPage />
      </Providers>,
    );
    return { style, container, root };
  });

/** @hime5 yakusu-desktop.test.mount.fonts-loaded */
const fontsLoaded = Effect.gen(function* fontsLoaded() {
  const faces = yield* Effect.sync(() => [...document.fonts]);
  yield* Effect.forEach(faces, (face) => Effect.promise(() => face.load()), {
    concurrency: "unbounded",
    discard: true,
  });
});

export const mount = (engine: Engine): Effect.Effect<void, never, Scope.Scope> =>
  Effect.acquireRelease(attach(engine), ({ style, container, root }) =>
    Effect.sync(() => {
      root.unmount();
      container.remove();
      style.remove();
      document.documentElement.classList.remove("dark");
    }),
  ).pipe(Effect.andThen(fontsLoaded));
