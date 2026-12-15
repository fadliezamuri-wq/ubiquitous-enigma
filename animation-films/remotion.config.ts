import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setMuted(true); // the films are silent

// This cloud container can't download Remotion's browser; use the preinstalled headless shell when present.
import { existsSync } from "node:fs";
const localShell = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
if (existsSync(localShell)) Config.setBrowserExecutable(localShell);
