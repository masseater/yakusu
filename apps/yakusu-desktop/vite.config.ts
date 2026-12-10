import {
  bundleCollect,
  tauriAppConfig,
  tauriAppTasks,
  tauriCargoTest,
} from "@r_masseater/masseater-utils/desktop-shell/vite";
import { cargoInputs } from "@r_masseater/msch/cargo-inputs";
import { Option } from "effect";
import { defineConfig } from "vite-plus";

/** @hime5 yakusu-desktop.vite.crate */
const crate = {
  crate: "yakusu",
  input: await cargoInputs({ directory: import.meta.dirname }),
};

export default defineConfig({
  msch: {
    dependencies: {
      "Browsers are auto-instrumented only by the official OpenTelemetry Browser SDK": {
        use: ["instrumentation"],
      },
    },
  },
  ...tauriAppConfig({ devPort: 1430, viewport: Option.some({ width: 1180, height: 760 }) }),
  run: {
    tasks: {
      ...tauriAppTasks(),
      "cargo-test": tauriCargoTest(crate),
      verify: { command: [], dependsOn: ["screen"] },
      "release:linux": {
        command: `node bin/fetch-runtime.ts linux-x64 && cargo test --package yakusu --lib --locked -- --ignored translates_with_the_downloaded_model && tauri build --config src-tauri/tauri.release.conf.json --bundles deb,appimage && ${bundleCollect(["deb", "appimage"])}`,
        cache: false,
      },
      "release:windows": {
        command: `node bin/fetch-runtime.ts windows-x64 && cargo test --package yakusu --lib --locked -- --ignored translates_with_the_downloaded_model && tauri build --config src-tauri/tauri.release.conf.json --bundles nsis && ${bundleCollect(["nsis"])}`,
        cache: false,
      },
      "release:macos": {
        command: `node bin/fetch-runtime.ts macos-arm64 && cargo test --package yakusu --lib --locked -- --ignored translates_with_the_downloaded_model && tauri build --config src-tauri/tauri.release.conf.json --bundles dmg && ${bundleCollect(["dmg"])}`,
        cache: false,
      },
      "release:check:linux": {
        command: "node bin/launch-installed.ts linux-x64 release-assets",
        cache: false,
      },
      "release:check:windows": {
        command: "node bin/launch-installed.ts windows-x64 release-assets",
        cache: false,
      },
      "release:check:macos": {
        command: "node bin/launch-installed.ts macos-arm64 release-assets",
        cache: false,
      },
    },
  },
});
