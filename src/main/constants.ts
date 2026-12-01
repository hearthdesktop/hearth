/*
 * Hearth, a desktop app aiming to give you a snappier Discord Experience
 * Copyright (c) 2023 Vendicated and Vencord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { cpSync, existsSync, mkdirSync, rmSync } from "fs";
import { tmpdir, userInfo } from "os";
import { basename, dirname, join } from "path";

import { app } from "electron";

import { CommandLine } from "./cli";

const appDir = dirname(process.execPath);

export const PORTABLE =
    process.platform === "win32" &&
    !process.execPath.toLowerCase().endsWith("electron.exe") &&
    !existsSync(join(appDir, "Uninstall Hearth.exe"));

export const DATA_DIR =
    process.env.VENCORD_USER_DATA_DIR || (PORTABLE ? join(appDir, "Data") : join(app.getPath("userData")));

// caches are rebuilt on their own, and copied Singleton* links would point at a running Vesktop's lock
const SKIP_ON_MIGRATION = new Set([
    "Cache",
    "Code Cache",
    "GPUCache",
    "DawnGraphiteCache",
    "DawnWebGPUCache",
    "Crashpad",
    "SingletonLock",
    "SingletonSocket",
    "SingletonCookie"
]);

function migrateFromVesktop() {
    if (process.env.VENCORD_USER_DATA_DIR || PORTABLE) return;

    const legacyDir = join(app.getPath("appData"), "vesktop");
    const isFresh = !existsSync(join(DATA_DIR, "settings.json")) && !existsSync(join(DATA_DIR, "sessionData"));
    if (!isFresh || !existsSync(legacyDir)) return;

    try {
        cpSync(legacyDir, DATA_DIR, {
            recursive: true,
            force: false,
            filter: src => !SKIP_ON_MIGRATION.has(basename(src)) && !basename(src).startsWith(".org.chromium.")
        });
        console.log(`Migrated Vesktop data from ${legacyDir}`);
    } catch (err) {
        console.error("Failed to migrate Vesktop data:", err);
    }
}

migrateFromVesktop();

// Written by "Reset Hearth". Our data is deleted here on the next start, before anything uses it
export const RESET_MARKER_FILE = join(DATA_DIR, ".reset-pending");
if (existsSync(RESET_MARKER_FILE)) {
    try {
        for (const entry of ["sessionData", "settings", "themes", "userAssets", "settings.json", "state.json"]) {
            rmSync(join(DATA_DIR, entry), { recursive: true, force: true, maxRetries: 5 });
        }
        rmSync(RESET_MARKER_FILE);
    } catch (err) {
        console.error("Failed to reset Hearth data:", err);
    }
}

mkdirSync(DATA_DIR, { recursive: true });

export const SESSION_DATA_DIR = join(DATA_DIR, "sessionData");
app.setPath("sessionData", SESSION_DATA_DIR);

export const VENCORD_SETTINGS_DIR = join(DATA_DIR, "settings");
mkdirSync(VENCORD_SETTINGS_DIR, { recursive: true });
export const VENCORD_QUICKCSS_FILE = join(VENCORD_SETTINGS_DIR, "quickCss.css");
export const VENCORD_SETTINGS_FILE = join(VENCORD_SETTINGS_DIR, "settings.json");
export const VENCORD_THEMES_DIR = join(DATA_DIR, "themes");

export const USER_AGENT = `Hearth/${app.getVersion()} (https://github.com/hearthdesktop/hearth)`;

// dimensions shamelessly stolen from Discord Desktop :3
export const MIN_WIDTH = 940;
export const MIN_HEIGHT = 500;
export const DEFAULT_WIDTH = 1280;
export const DEFAULT_HEIGHT = 720;

export const DISCORD_HOSTNAMES = ["discord.com", "canary.discord.com", "ptb.discord.com"];

const VersionString = `AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${process.versions.chrome.split(".")[0]}.0.0.0 Safari/537.36`;
const BrowserUserAgents = {
    darwin: `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${VersionString}`,
    linux: `Mozilla/5.0 (X11; Linux x86_64) ${VersionString}`,
    windows: `Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${VersionString}`
};

export const BrowserUserAgent =
    CommandLine.values["user-agent"] ||
    BrowserUserAgents[CommandLine.values["user-agent-os"] || process.platform] ||
    BrowserUserAgents.windows;

export const enum MessageBoxChoice {
    Default,
    Cancel
}

export const IS_FLATPAK = process.env.FLATPAK_ID !== undefined;

export const IS_WAYLAND =
    process.platform === "linux" && (process.env.XDG_SESSION_TYPE === "wayland" || !!process.env.WAYLAND_DISPLAY);

function getSocketPath() {
    if (process.platform === "win32") return `\\\\.\\pipe\\hearth-${userInfo().username}`;

    const { XDG_RUNTIME_DIR, FLATPAK_ID } = process.env;
    if (!XDG_RUNTIME_DIR) return join(tmpdir(), `hearth-${userInfo().uid}.sock`);

    // Only $XDG_RUNTIME_DIR/app/$FLATPAK_ID is shared with the host
    return FLATPAK_ID ? join(XDG_RUNTIME_DIR, "app", FLATPAK_ID, "hearth.sock") : join(XDG_RUNTIME_DIR, "hearth.sock");
}

export const SOCKET_PATH = getSocketPath();
