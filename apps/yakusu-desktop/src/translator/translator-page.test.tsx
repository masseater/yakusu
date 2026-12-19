import { describe, expect, it } from "@effect/vitest";
import { QueryClient } from "@tanstack/react-query";
import { Array, Effect, Option, pipe, Stream, String } from "effect";
import type { Scope } from "effect";
import { createRoot } from "react-dom/client";
import type { Root } from "react-dom/client";
import { page, userEvent } from "vite-plus/test/browser";
import type { Locator } from "vite-plus/test/browser";

import type { Engine, Progress } from "#/api/index.ts";
import { Providers } from "#/state.tsx";

import { TranslatorPage } from "./translator-page.tsx";

import styles from "#/styles.css?inline";
import notoSansJp from "@fontsource-variable/noto-sans-jp/wght.css?inline";

/** @hime5 yakusu-desktop.test.fake-engine.translate-request */
type TranslateRequest = Engine["translate"] extends (request: infer Request) => unknown
  ? Request
  : never;

/** @hime5 yakusu-desktop.test.fake-engine.broken-trigger */
const BROKEN = "壊れた";

/** @hime5 yakusu-desktop.test.fake-engine.failure-message */
const FAILURE = "翻訳エンジンが起動しません";

const translated = (request: TranslateRequest): string => {
  const form = pipe(
    request.form,
    Option.map((choice) => ` ${choice}`),
    Option.getOrElse(() => ""),
  );
  return `${String.toUpperCase(request.target)}${form}: ${request.text}`;
};

const reply = (request: TranslateRequest): Stream.Stream<string, Readonly<{ message: string }>> =>
  pipe(
    Option.liftPredicate(request.text, String.includes(BROKEN)),
    Option.match({
      onNone: () => Stream.fromIterable(translated(request)),
      onSome: () => Stream.fail({ message: FAILURE }),
    }),
  );

/** @hime5 yakusu-desktop.test.fake-engine.fake-engine */
type FakeEngine = Readonly<{ engine: Engine; requests: readonly TranslateRequest[] }>;

/** @hime5 yakusu-desktop.test.fake-engine.failure */
type Failure = Readonly<{ message: string }>;

/** @hime5 yakusu-desktop.test.fake-engine.prepare */
type Prepare = () => Stream.Stream<Progress, Failure>;

const fakeEngineWith = (prepare: Prepare): FakeEngine => {
  const requests: TranslateRequest[] = [];
  return {
    requests,
    engine: {
      prepare: () => Stream.toAsyncIterable(prepare()),
      translate: (request): AsyncIterable<string> => {
        requests.push(request);
        return Stream.toAsyncIterable(reply(request));
      },
    },
  };
};

const fakeEngine = (): FakeEngine => fakeEngineWith(() => Stream.empty);

/** @hime5 yakusu-desktop.test.mount.fixed-font */
const FIXED_FONT = ':root { --font-sans: "Noto Sans JP Variable", sans-serif; }';

/** @hime5 yakusu-desktop.test.mount.mounted-screen */
type Mounted = Readonly<{ style: HTMLStyleElement; container: HTMLDivElement; root: Root }>;

const attach = (engine: Engine): Effect.Effect<Mounted> =>
  Effect.sync(() => {
    const style = document.createElement("style");
    style.textContent = styles + notoSansJp + FIXED_FONT;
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

const mount = (engine: Engine): Effect.Effect<void, never, Scope.Scope> =>
  Effect.acquireRelease(attach(engine), ({ style, container, root }) =>
    Effect.sync(() => {
      root.unmount();
      container.remove();
      style.remove();
      document.documentElement.classList.remove("dark");
    }),
  ).pipe(Effect.andThen(fontsLoaded));

/** @hime5 yakusu-desktop.test.screen.source-textbox */
const source = page.getByRole("textbox", { name: "原文" });

/** @hime5 yakusu-desktop.test.screen.output-status */
const output = page.getByRole("status", { name: "訳文" });

/** @hime5 yakusu-desktop.test.screen.main-region */
const main = page.getByRole("main");

describe("choosing a language", () => {
  it.live("chooses a target language from the picker", () =>
    Effect.gen(function* test() {
      yield* mount(fakeEngine().engine);
      yield* Effect.promise(() => page.getByRole("button", { name: "翻訳先の言語を選ぶ" }).click());
      yield* Effect.promise(() => expect(main).toMatchScreenshot("picker"));
      yield* Effect.promise(() =>
        userEvent.fill(page.getByRole("textbox", { name: "言語を検索" }), "ドイツ"),
      );
      yield* Effect.promise(() => page.getByRole("button", { name: "ドイツ語" }).click());
      yield* Effect.promise(() => userEvent.fill(source, "Hello"));
      yield* Effect.promise(() => expect.element(output).toHaveTextContent("DE: Hello"));
      yield* Effect.promise(() =>
        expect
          .element(page.getByRole("button", { name: "ドイツ語" }))
          .toHaveAttribute("aria-pressed", "true"),
      );
    }),
  );
});

/** @hime5 yakusu-desktop.test.pick.single-call */
const ONCE = 1;

const tab = (name: string): Locator => page.getByRole("button", { name, exact: true });

describe("choosing the same language on both sides", () => {
  it.live("moves the target away from the chosen source", () =>
    Effect.gen(function* test() {
      yield* mount(fakeEngine().engine);
      yield* Effect.promise(() => tab("日本語").first().click());
      yield* Effect.promise(() =>
        expect.element(tab("英語").last()).toHaveAttribute("aria-pressed", "true"),
      );
    }),
  );

  it.live("swaps the languages when the target becomes the source", () =>
    Effect.gen(function* test() {
      yield* mount(fakeEngine().engine);
      yield* Effect.promise(() => tab("英語").first().click());
      yield* Effect.promise(() => tab("英語").last().click());
      yield* Effect.promise(() =>
        expect.element(tab("日本語").first()).toHaveAttribute("aria-pressed", "true"),
      );
      yield* Effect.promise(() =>
        expect.element(tab("英語").last()).toHaveAttribute("aria-pressed", "true"),
      );
    }),
  );
});

describe("recent languages", () => {
  it.live("puts a newly chosen language first and drops the oldest", () =>
    Effect.gen(function* test() {
      yield* mount(fakeEngine().engine);
      yield* Effect.promise(() => page.getByRole("button", { name: "翻訳先の言語を選ぶ" }).click());
      yield* Effect.promise(() => page.getByRole("button", { name: "韓国語" }).click());

      expect(tab("韓国語").elements()).toHaveLength(ONCE);
      expect(tab("簡体中国語").elements()).toHaveLength(ONCE);
    }),
  );
});

/** @hime5 yakusu-desktop.test.prepare.sample-progress */
const PROGRESS = { received: 123_456_789, total: 573_126_848 };

/** @hime5 yakusu-desktop.test.prepare.sample-failure */
const PREPARE_FAILURE = "モデルを取得できません";

/** @hime5 yakusu-desktop.test.prepare.first-attempt */
const FIRST = 1;

/** @hime5 yakusu-desktop.test.prepare.retry-button */
const retry = page.getByRole("button", { name: "再試行" });

describe("preparing", () => {
  it.live("shows how much of the model has arrived and translates nothing yet", () =>
    Effect.gen(function* test() {
      const fake = fakeEngineWith(() => Stream.concat(Stream.make(PROGRESS), Stream.never));
      yield* mount(fake.engine);
      yield* Effect.promise(() => expect.element(page.getByText("123 / 573 MB")).toBeVisible());
      yield* Effect.promise(() =>
        expect
          .element(page.getByRole("progressbar", { name: "モデルを取得中" }))
          .toHaveValue(PROGRESS.received),
      );
      yield* Effect.promise(() => userEvent.fill(source, "Hello"));
      yield* Effect.promise(() => expect.element(output).toHaveTextContent("翻訳しています..."));

      expect(fake.requests).toStrictEqual([]);

      yield* Effect.promise(() => expect(main).toMatchScreenshot("downloading"));
    }),
  );

  it.live("tries again after a failure and then translates", () =>
    Effect.gen(function* test() {
      const attempts: number[] = [];
      const fake = fakeEngineWith(() => {
        attempts.push(attempts.length);
        if (attempts.length === FIRST) {
          return Stream.fail({ message: PREPARE_FAILURE });
        }
        return Stream.empty;
      });
      yield* mount(fake.engine);
      yield* Effect.promise(() => expect.element(page.getByText(PREPARE_FAILURE)).toBeVisible());
      yield* Effect.promise(() => userEvent.fill(source, "Hello"));
      yield* Effect.promise(() => retry.click());
      yield* Effect.promise(() => expect.element(output).toHaveTextContent("JA: Hello"));
      yield* Effect.promise(() => expect.element(retry).not.toBeInTheDocument());
    }),
  );
});

describe("translating", () => {
  it.live("shows two empty panes", () =>
    Effect.gen(function* test() {
      yield* mount(fakeEngine().engine);
      yield* Effect.promise(() => expect.element(output).toHaveTextContent("翻訳"));
      yield* Effect.promise(() => expect.element(page.getByText("0 / 5,000")).toBeVisible());
      yield* Effect.promise(() => expect(main).toMatchScreenshot("empty"));
    }),
  );

  it.live("translates detected Japanese into English once typing pauses", () =>
    Effect.gen(function* test() {
      const fake = fakeEngine();
      yield* mount(fake.engine);
      yield* Effect.promise(() => userEvent.fill(source, "会議は来週の月曜日です。"));
      yield* Effect.promise(() =>
        expect.element(output).toHaveTextContent("EN: 会議は来週の月曜日です。"),
      );
      yield* Effect.promise(() =>
        expect
          .element(page.getByRole("button", { name: "日本語 - 検出" }))
          .toHaveAttribute("aria-pressed", "true"),
      );

      expect(Array.last(fake.requests)).toStrictEqual(
        Option.some({
          text: "会議は来週の月曜日です。",
          source: Option.none(),
          target: "en",
          form: Option.none(),
        }),
      );

      yield* Effect.promise(() => expect(main).toMatchScreenshot("translated"));
    }),
  );

  it.live("follows the dark color scheme", () =>
    Effect.gen(function* test() {
      yield* mount(fakeEngine().engine);
      document.documentElement.classList.add("dark");
      yield* Effect.promise(() => userEvent.fill(source, "Good morning"));
      yield* Effect.promise(() => expect.element(output).toHaveTextContent("JA: Good morning"));
      yield* Effect.promise(() => expect(main).toMatchScreenshot("translated-dark"));
    }),
  );
});

describe("editing", () => {
  it.live("swaps the languages and moves the translation into the source", () =>
    Effect.gen(function* test() {
      const fake = fakeEngine();
      yield* mount(fake.engine);
      yield* Effect.promise(() => userEvent.fill(source, "Hello"));
      yield* Effect.promise(() => expect.element(output).toHaveTextContent("JA: Hello"));
      yield* Effect.promise(() => page.getByRole("button", { name: "言語を入れ替える" }).click());
      yield* Effect.promise(() => expect.element(source).toHaveValue("JA: Hello"));
      yield* Effect.promise(() => expect.element(output).toHaveTextContent("EN: JA: Hello"));
      const last = Array.last(fake.requests);

      expect(
        pipe(
          last,
          Option.map((request) => request.source),
        ),
      ).toStrictEqual(Option.some(Option.some("ja")));
      expect(
        pipe(
          last,
          Option.map((request) => request.target),
        ),
      ).toStrictEqual(Option.some("en"));
    }),
  );

  it.live("asks for a polite style in Japanese", () =>
    Effect.gen(function* test() {
      yield* mount(fakeEngine().engine);
      yield* Effect.promise(() => userEvent.fill(source, "Thanks"));
      yield* Effect.promise(() => page.getByRole("radio", { name: "です・ます" }).click());
      yield* Effect.promise(() => expect.element(output).toHaveTextContent("JA polite: Thanks"));
    }),
  );

  it.live("clears the source and the translation", () =>
    Effect.gen(function* test() {
      yield* mount(fakeEngine().engine);
      yield* Effect.promise(() => userEvent.fill(source, "Hello"));
      yield* Effect.promise(() => expect.element(output).toHaveTextContent("JA: Hello"));
      yield* Effect.promise(() => page.getByRole("button", { name: "消去" }).click());
      yield* Effect.promise(() => expect.element(source).toHaveValue(""));
      yield* Effect.promise(() => expect.element(output).toHaveTextContent("翻訳"));
    }),
  );
});

describe("failing", () => {
  it.live("shows why a translation failed", () =>
    Effect.gen(function* test() {
      yield* mount(fakeEngine().engine);
      yield* Effect.promise(() => userEvent.fill(source, "壊れた文"));
      yield* Effect.promise(() =>
        expect.element(output).toHaveTextContent("翻訳エンジンが起動しません"),
      );
    }),
  );
});
