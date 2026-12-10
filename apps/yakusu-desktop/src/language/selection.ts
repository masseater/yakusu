import { useAtomSet, useAtomValue } from "@effect/atom-react";
import { Array, pipe } from "effect";
import { Atom } from "effect/reactivity";

import { LANGUAGE_CODE } from "./languages.ts";
import type { LanguageCode } from "./languages.ts";

/** @hime5 yakusu-desktop.language.source */
export type Source =
  | Readonly<{ kind: "detect" }>
  | Readonly<{ kind: "language"; code: LanguageCode }>;

/** @hime5 yakusu-desktop.language.side */
export type Side = "source" | "target";

/** @hime5 yakusu-desktop.language.picker */
export type Picker = Readonly<{ kind: "closed" }> | Readonly<{ kind: "open"; side: Side }>;

/** @hime5 yakusu-desktop.language.selection */
export type Selection = Readonly<{ source: Source; target: LanguageCode }>;

/** @hime5 yakusu-desktop.language.recent-size */
const RECENT_SIZE = 3;

/** @hime5 yakusu-desktop.language.source-atom */
const sourceAtom = Atom.make<Source>({ kind: "detect" });

/** @hime5 yakusu-desktop.language.target-atom */
const targetAtom = Atom.make<LanguageCode>(LANGUAGE_CODE.ja);

/** @hime5 yakusu-desktop.language.recent-sources-atom */
const recentSourcesAtom = Atom.make<readonly LanguageCode[]>([
  LANGUAGE_CODE.ja,
  LANGUAGE_CODE.en,
  LANGUAGE_CODE["zh-hans"],
]);

/** @hime5 yakusu-desktop.language.recent-targets-atom */
const recentTargetsAtom = Atom.make<readonly LanguageCode[]>([
  LANGUAGE_CODE.ja,
  LANGUAGE_CODE.en,
  LANGUAGE_CODE["zh-hans"],
]);

/** @hime5 yakusu-desktop.language.picker-atom */
const pickerAtom = Atom.make<Picker>({ kind: "closed" });

const withRecent = ({
  recents,
  code,
}: Readonly<{ recents: readonly LanguageCode[]; code: LanguageCode }>): readonly LanguageCode[] => {
  if (Array.contains(recents, code)) {
    return recents;
  }
  return pipe(recents, Array.prepend(code), Array.take(RECENT_SIZE));
};

export const useSource = (): Source => useAtomValue(sourceAtom);

const useTarget = (): LanguageCode => useAtomValue(targetAtom);

export const useSelection = (): Selection => ({ source: useSource(), target: useTarget() });

export const useRecentSources = (): readonly LanguageCode[] => useAtomValue(recentSourcesAtom);

export const useRecentTargets = (): readonly LanguageCode[] => useAtomValue(recentTargetsAtom);

export const usePicker = (): Picker => useAtomValue(pickerAtom);

export const useSetPicker = (): ((picker: Picker) => void) => useAtomSet(pickerAtom);

export const useSelect = (): ((selection: Selection) => void) => {
  const setSource = useAtomSet(sourceAtom);
  const setTarget = useAtomSet(targetAtom);
  const setRecentSources = useAtomSet(recentSourcesAtom);
  const setRecentTargets = useAtomSet(recentTargetsAtom);
  const setPicker = useAtomSet(pickerAtom);
  return ({ source, target }) => {
    setSource(source);
    setTarget(target);
    if (source.kind === "language") {
      setRecentSources((recents) => withRecent({ recents, code: source.code }));
    }
    setRecentTargets((recents) => withRecent({ recents, code: target }));
    setPicker({ kind: "closed" });
  };
};
