import { useAtomSet, useAtomValue } from "@effect/atom-react";
import { Duration, Effect } from "effect";
import { Atom } from "effect/reactivity";

/** @hime5 yakusu-desktop.copy-translation.status */
export type Copy = "idle" | "copied" | "failed";

/** @hime5 yakusu-desktop.copy-translation.feedback-duration */
const SHOWN_FOR = Duration.fromInputUnsafe("1500 millis");

/** @hime5 yakusu-desktop.copy-translation.copied-atom */
const copiedAtom = Atom.make<Copy>("idle");

/** @hime5 yakusu-desktop.copy-translation.copy-atom */
const copyAtom = Atom.fn<string>()((text, get) =>
  Effect.gen(function* copy() {
    const outcome = yield* Effect.tryPromise({
      try: () => navigator.clipboard.writeText(text),
      catch: () => "denied" as const,
    }).pipe(
      Effect.match({
        onFailure: (): Copy => "failed",
        onSuccess: (): Copy => "copied",
      }),
    );
    get.set(copiedAtom, outcome);
    yield* Effect.sleep(SHOWN_FOR);
    get.set(copiedAtom, "idle");
  }),
);

export const useCopy = (): Copy => useAtomValue(copiedAtom);

export const useCopyText = (): ((text: string) => void) => useAtomSet(copyAtom);
