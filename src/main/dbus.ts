/*
 * Hearth, a desktop app aiming to give you a snappier Discord Experience
 * Copyright (c) 2025 Vendicated and Vesktop contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { join } from "path";

import type { XDPGlobalShortcutsEvent } from "libhearth";
import { STATIC_DIR } from "shared/paths";

import { IS_FLATPAK } from "./constants";

// Name of our .desktop file, which portals and GNOME identify us by
const APP_ID = process.env.FLATPAK_ID ?? "hearth";

let libHearth: typeof import("libhearth") | null = null;

function loadLibHearth() {
    try {
        if (!libHearth) {
            libHearth = require(join(STATIC_DIR, `dist/libhearth-${process.arch}.node`)) as typeof import("libhearth");
            if (!IS_FLATPAK) libHearth.registerHostApp(APP_ID);
        }
    } catch (e) {
        console.error("Failed to load libhearth:", e);
    }

    return libHearth;
}

export function requestBackground(autoStart: boolean, commandLine: string[]) {
    return loadLibHearth()?.requestBackground(autoStart, commandLine) ?? false;
}

export function isStatusNotifierHostRegistered() {
    return loadLibHearth()?.isStatusNotifierHostRegistered() ?? true;
}

export function createXDPGlobalShortcuts(onEvent: (...args: XDPGlobalShortcutsEvent) => void) {
    const lib = loadLibHearth();
    if (!lib) return null;

    return new lib.XDPGlobalShortcuts(onEvent);
}

export function openGnomeAppSettings() {
    return loadLibHearth()?.openGnomeAppSettings(APP_ID) ?? false;
}
