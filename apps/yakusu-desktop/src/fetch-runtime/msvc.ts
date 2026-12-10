import { outputOf } from "@r_masseater/masseater-utils/process";
import { Array as Arr, Effect, FileSystem, Option, Order, Path, String as Str, pipe } from "effect";
import type { PlatformError } from "effect";
import type { ChildProcessSpawner } from "effect/process";

/** @hime5 yakusu-desktop.fetch-runtime.msvc.vswhere-path */
const VSWHERE = String.raw`C:\Program Files (x86)\Microsoft Visual Studio\Installer\vswhere.exe`;
/** @hime5 yakusu-desktop.fetch-runtime.msvc.system32-path */
const SYSTEM32 = String.raw`C:\Windows\System32`;
/** @hime5 yakusu-desktop.fetch-runtime.msvc.crt-glob */
const CRT = "VC/Redist/MSVC/*/x64/Microsoft.VC*.CRT";
/** @hime5 yakusu-desktop.fetch-runtime.msvc.dumpbin-glob */
const DUMPBIN = "VC/Tools/MSVC/*/bin/Hostx64/x64/dumpbin.exe";
/** @hime5 yakusu-desktop.fetch-runtime.msvc.dll-extension */
const DLL_EXTENSION = ".dll";
/** @hime5 yakusu-desktop.fetch-runtime.msvc.binary-extensions */
const BINARY_EXTENSIONS: readonly string[] = [".exe", DLL_EXTENSION];
/** @hime5 yakusu-desktop.fetch-runtime.msvc.api-set-prefixes */
const API_SET_PREFIXES: readonly string[] = ["api-ms-win-", "ext-ms-win-"];

/**
 * @hime5 yakusu-desktop.fetch-runtime.msvc.tools
 * @internal
 */
export type Tools = Readonly<{ llama: string; crt: string; dumpbin: string }>;

/**
 * @hime5 yakusu-desktop.fetch-runtime.msvc.dependent
 * @internal
 */
export type Dependent = Readonly<{ file: string; name: string }>;

/** @hime5 yakusu-desktop.fetch-runtime.msvc.requirements */
type Requirements = FileSystem.FileSystem | Path.Path | ChildProcessSpawner.ChildProcessSpawner;

const linesOf = (text: string): readonly string[] =>
  pipe(Str.split(text, "\n"), Arr.map(Str.trimEnd), Arr.filter(Str.isNonEmpty));

const latest = Effect.fn("msvc.latest")(function* latest(pattern: string) {
  const found = yield* outputOf({
    command: VSWHERE,
    args: ["-latest", "-products", "*", "-find", pattern],
  });
  const last = Arr.last(Arr.sort(linesOf(found), Order.String));
  if (Option.isNone(last)) {
    return yield* Effect.die(
      `${pattern} was not found; install Visual Studio with the C++ workload`,
    );
  }
  return last.value;
});

const isWhitespaceChar = (ch: string): boolean => Str.isEmpty(Str.trim(ch));

const isDependentLine = (line: string): boolean => {
  if (!Str.startsWith(" ")(line)) {
    return false;
  }
  const rest = pipe(
    Str.split(line, ""),
    Arr.dropWhile((ch) => ch === " "),
    Arr.join(""),
  );
  const lower = Str.toLowerCase(rest);
  return (
    rest.length > DLL_EXTENSION.length &&
    Str.endsWith(DLL_EXTENSION)(lower) &&
    !pipe(Str.split(rest, ""), Arr.some(isWhitespaceChar))
  );
};

const isBinaryName = (name: string): boolean => {
  const lower = Str.toLowerCase(name);
  return pipe(
    BINARY_EXTENSIONS,
    Arr.some((extension) => Str.endsWith(extension)(lower)),
  );
};

const isApiSetName = (name: string): boolean => {
  const lower = Str.toLowerCase(name);
  return pipe(
    API_SET_PREFIXES,
    Arr.some((prefix) => Str.startsWith(prefix)(lower)),
  );
};

const dependents = Effect.fn("msvc.dependents")(function* dependents(
  dumpbin: string,
  file: string,
) {
  const listed = yield* outputOf({ command: dumpbin, args: ["-nologo", "-dependents", file] });
  return pipe(
    linesOf(listed),
    Arr.filter(isDependentLine),
    Arr.map((line): Dependent => ({ file, name: Str.trim(line) })),
  );
});

const allDependents = Effect.fn("msvc.allDependents")(function* allDependents(
  llama: string,
  dumpbin: string,
) {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const names = yield* fileSystem.readDirectory(llama);
  const listed = yield* pipe(names, Arr.filter(isBinaryName), (items) =>
    Effect.forEach(items, (name) => dependents(dumpbin, path.join(llama, name)), {
      concurrency: 1,
    }),
  );
  return Arr.flatten(listed);
});

const absentFrom = Effect.fn("msvc.absentFrom")(function* absentFrom(
  directory: string,
  name: string,
) {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const present = yield* fileSystem.exists(path.join(directory, name));
  return !present;
});

const shippable = Effect.fn("msvc.shippable")(function* shippable(
  { llama, crt }: Tools,
  name: string,
) {
  const absent = yield* absentFrom(llama, name);
  const unavailable = yield* absentFrom(crt, name);
  return absent && !unavailable;
});

const foreign = Effect.fn("msvc.foreign")(function* foreign(llama: string, name: string) {
  const absent = yield* absentFrom(llama, name);
  const outsideWindows = yield* absentFrom(SYSTEM32, name);
  return absent && outsideWindows;
});

const copyRuntime = (
  tools: Tools,
): Effect.Effect<void, PlatformError.PlatformError | Error, Requirements> =>
  Effect.gen(function* copied() {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const listed = yield* allDependents(tools.llama, tools.dumpbin);
    const names = pipe(
      listed,
      Arr.map(({ name }) => name),
      Arr.dedupe,
    );
    const flags = yield* Effect.forEach(names, (name) => shippable(tools, name), {
      concurrency: 1,
    });
    const wanted = pipe(
      Arr.zip(names, flags),
      Arr.filter(([, shipped]) => shipped),
      Arr.map(([name]) => name),
    );
    if (Arr.isReadonlyArrayEmpty(wanted)) {
      return;
    }
    yield* Effect.forEach(
      wanted,
      (name) => fileSystem.copyFile(path.join(tools.crt, name), path.join(tools.llama, name)),
      { concurrency: 1 },
    );
    yield* copyRuntime(tools);
  });

const requireShipped = Effect.fn("msvc.requireShipped")(function* requireShipped(
  llama: string,
  dumpbin: string,
) {
  const listed = yield* allDependents(llama, dumpbin);
  const checked = pipe(
    listed,
    Arr.filter(({ name }) => !isApiSetName(name)),
  );
  const flags = yield* Effect.forEach(checked, ({ name }) => foreign(llama, name), {
    concurrency: 1,
  });
  const lines = pipe(
    Arr.zip(checked, flags),
    Arr.filter(([, missing]) => missing),
    Arr.map(
      ([{ file, name }]) => `${file} needs ${name}, which is neither shipped nor part of Windows`,
    ),
  );
  if (Arr.isReadonlyArrayNonEmpty(lines)) {
    return yield* Effect.die(Arr.join(lines, "\n"));
  }
  return listed;
});

/** @internal */
export const shipMsvcRuntime = Effect.fn("msvc.shipMsvcRuntime")(function* shipMsvcRuntime(
  llama: string,
) {
  const crt = yield* latest(CRT);
  const dumpbin = yield* latest(DUMPBIN);
  yield* copyRuntime({ llama, crt, dumpbin });
  return yield* requireShipped(llama, dumpbin);
});
