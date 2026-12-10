import { Option, String, pipe } from "effect";

/** @hime5 yakusu-desktop.translation.output */
export type Output =
  | Readonly<{ status: "empty" }>
  | Readonly<{ status: "translating" }>
  | Readonly<{ status: "translated"; text: string; stale: boolean }>
  | Readonly<{ status: "failed"; message: string }>;

/** @hime5 yakusu-desktop.translation.query-view */
export type QueryView = Readonly<{
  data: Option.Option<string>;
  failure: Option.Option<string>;
  isPlaceholderData: boolean;
}>;

export const outputOf = ({
  draft,
  query,
}: Readonly<{ draft: string; query: QueryView }>): Output => {
  if (pipe(draft, String.trim, String.isEmpty)) {
    return { status: "empty" };
  }
  if (Option.isSome(query.failure)) {
    return { status: "failed", message: query.failure.value };
  }
  const text = pipe(query.data, Option.filter(String.isNonEmpty));
  if (Option.isNone(text)) {
    return { status: "translating" };
  }
  return { status: "translated", text: text.value, stale: query.isPlaceholderData };
};
