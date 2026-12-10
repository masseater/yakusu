import {
  experimental_streamedQuery as streamedQuery,
  queryOptions,
  useQuery,
} from "@tanstack/react-query";
import { Effect, Option } from "effect";
import { useCallback } from "react";

import { useEngine } from "#/api/index.ts";
import type { Progress } from "#/api/index.ts";

import type { Preparation } from "./preparation.ts";
import { preparationOf } from "./preparation.ts";

/** @hime5 yakusu-desktop.engine.no-progress */
const NOTHING = Option.none<Progress>();

const latest = (_previous: Option.Option<Progress>, progress: Progress): Option.Option<Progress> =>
  Option.some(progress);

export const usePreparation = (): Readonly<{ preparation: Preparation; retry: () => void }> => {
  const engine = useEngine();
  const query = useQuery(
    queryOptions({
      queryKey: ["preparation"],
      queryFn: streamedQuery({
        streamFn: () => engine.prepare(),
        reducer: latest,
        initialValue: NOTHING,
      }),
      staleTime: Number.POSITIVE_INFINITY,
      retry: false,
    }),
  );
  const { refetch } = query;
  const retry = useCallback(() => {
    Effect.runFork(Effect.promise(() => refetch()));
  }, [refetch]);
  return {
    retry,
    preparation: preparationOf({
      progress: Option.flatten(Option.fromNullishOr(query.data)),
      failure: Option.map(Option.fromNullishOr(query.error), ({ message }) => message),
      isFetching: query.isFetching,
      isSuccess: query.isSuccess,
    }),
  };
};
