import { Argument } from "effect/cli";

/**
 * @hime5 yakusu-desktop.platform.by-name
 * @internal
 */
export const PLATFORM = {
  linuxX64: "linux-x64",
  macosArm64: "macos-arm64",
  windowsX64: "windows-x64",
} as const;

const PLATFORMS = [PLATFORM.linuxX64, PLATFORM.macosArm64, PLATFORM.windowsX64] as const;

/** @internal */
export type Platform = (typeof PLATFORMS)[number];

/**
 * @hime5 yakusu-desktop.platform.cli-argument
 * @internal
 */
export const platform = Argument.Literals("platform", PLATFORMS);
