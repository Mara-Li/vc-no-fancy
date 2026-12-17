/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { migratePluginSettings } from "@api/Settings";
import { Devs } from "@utils/constants";
import { log } from "@utils/Logger";
import definePlugin from "@utils/types";

import { registerGuildMenus } from "./guildMenu";
import { flushOriginals, registerOriginalNames, takeRestoreMark } from "./originals";
import { settings } from "./settings";
import { polishChannel, polishChannels } from "./utils";

migratePluginSettings("ChannelPolish", "Channel Polish");

const cleanups: (() => void)[] = [];

// Diagnostic: counts only, no channel names
function logReady(data: any) {
    const guilds: any[] = Array.isArray(data?.guilds) ? data.guilds : [];
    const count = (list: unknown) => Array.isArray(list) ? list.length : 0;
    let partial = 0, unavailable = 0, channels = 0, threads = 0, partialChannels = 0;

    for (const guild of guilds) {
        if (guild?.data_mode === "partial") partial++;
        if (guild?.unavailable) unavailable++;
        channels += count(guild?.channels);
        threads += count(guild?.threads);
        partialChannels += count(guild?.partial_updates?.channels);
    }

    log.info(`ChannelPolish READY: ${guilds.length} guilds (${partial} partial, ${unavailable} unavailable), ${channels} channels, ${threads} threads, ${partialChannels} partial_updates channels`);
}

// Phoenix keeps the guilds it has in a local cache and tells Discord their versions in IDENTIFY, so Discord
// only sends what changed and the cached channel names never pass through this plugin again. When the
// settings changed since the names were last computed, the versions are left out of IDENTIFY and Discord
// sends every guild whole.
let pendingSignature: string | null = null;

function settingsSignature(): string {
    const { pages: _pages, appliedSignature: _applied, ...rest } = settings.plain as Record<string, unknown>;
    // Raise the number when names must be computed again, e.g. when something new is recorded from them
    return JSON.stringify([3, Object.entries(rest).sort(([a], [b]) => (a < b ? -1 : 1))]);
}

function resyncIfSettingsChanged(data: any) {
    const signature = settingsSignature();
    if (signature === settings.plain.appliedSignature || !data?.client_state?.guild_versions) return;
    data.client_state.guild_versions = {};
    pendingSignature = signature;
    log.info("ChannelPolish: settings changed since the last sync, asking Discord for every guild again");
    return data;
}

definePlugin({
    name: "ChannelPolish",
    authors: [Devs.AutumnVN, { name: "Mara-Li", id: "189390243676422144" }],
    description: "Normalize channel names to remove fancy Unicode characters, remove hyphens and capitalize (or title case). Based on CleanChannelName.",
    tags: ["Appearance", "Customisation", "Chat", "Servers"],
    settings,

    start() {
        log.info("ChannelPolish started");
        try {
            cleanups.push(...registerGuildMenus());
        } catch (error) {
            log.error("ChannelPolish: guild menus failed:", error);
        }
        try {
            cleanups.push(...registerOriginalNames());
        } catch (error) {
            log.error("ChannelPolish: original names failed:", error);
        }
    },

    stop() {
        while (cleanups.length) cleanups.pop()?.();
    },

    gatewaySendBefore: {
        IDENTIFY: resyncIfSettingsChanged,
    },

    gatewayBefore: {
        READY(data: any) {
            let changed = false;
            if (Array.isArray(data?.guilds)) {
                for (const guild of data.guilds) {
                    if (polishChannels(guild?.channels, guild?.id)) changed = true;
                    if (polishChannels(guild?.threads, guild?.id)) changed = true;
                    // Guilds cached by Phoenix only carry the channels changed since then
                    if (polishChannels(guild?.partial_updates?.channels, guild?.id)) changed = true;
                }
            }
            logReady(data);
            flushOriginals();
            if (pendingSignature !== null) {
                settings.store.appliedSignature = pendingSignature;
                pendingSignature = null;
            }
            if (changed) return data;
        },
        GUILD_CREATE(data: any) {
            const channels = polishChannels(data?.channels, data?.id);
            const threads = polishChannels(data?.threads, data?.id);
            flushOriginals();
            if (channels || threads) return data;
        },
        CHANNEL_CREATE(data: any) {
            if (polishChannel(data)) return data;
        },
        CHANNEL_UPDATE(data: any) {
            // Sent by the original name restore, Phoenix must get the name as it is
            if (takeRestoreMark(data)) return data;
            if (polishChannel(data)) {
                flushOriginals();
                return data;
            }
        },
        THREAD_CREATE(data: any) {
            if (polishChannel(data)) return data;
        },
        THREAD_UPDATE(data: any) {
            if (polishChannel(data)) return data;
        },
        THREAD_LIST_SYNC(data: any) {
            const changed = polishChannels(data?.threads, data?.guild_id);
            flushOriginals();
            if (changed) return data;
        },
    },
});
