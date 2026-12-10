import { useAtomSet, useAtomValue } from "@effect/atom-react";
import { Duration } from "effect";
import { Atom } from "effect/reactivity";

/** @hime5 yakusu-desktop.translation.max-characters */
export const MAX_CHARACTERS = 5000;

/** @hime5 yakusu-desktop.translation.typing-pause */
const TYPING_PAUSE = Duration.fromInputUnsafe("300 millis");

/** @hime5 yakusu-desktop.translation.draft-atom */
const draftAtom = Atom.make("");

/** @hime5 yakusu-desktop.translation.settled-draft-atom */
const settledDraftAtom = Atom.debounce(draftAtom, TYPING_PAUSE);

export const useDraft = (): string => useAtomValue(draftAtom);

export const useSettledDraft = (): string => useAtomValue(settledDraftAtom);

export const useSetDraft = (): ((draft: string) => void) => useAtomSet(draftAtom);
