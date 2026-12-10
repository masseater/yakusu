import { Option, Stream, String, pipe } from "effect";

import type { Engine, Progress } from "#/api/index.ts";

/** @hime5 yakusu-desktop.test.fake-engine.translate-request */
export type TranslateRequest = Engine["translate"] extends (request: infer Request) => unknown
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
export type FakeEngine = Readonly<{ engine: Engine; requests: readonly TranslateRequest[] }>;

/** @hime5 yakusu-desktop.test.fake-engine.failure */
export type Failure = Readonly<{ message: string }>;

/** @hime5 yakusu-desktop.test.fake-engine.prepare */
export type Prepare = () => Stream.Stream<Progress, Failure>;

export const fakeEngineWith = (prepare: Prepare): FakeEngine => {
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

export const fakeEngine = (): FakeEngine => fakeEngineWith(() => Stream.empty);
