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

definePlugin({
    name: "ChannelPolish",
    authors: [Devs.AutumnVN, { name: "Mara-Li", id: "189390243676422144" }],
    description: "Normalize channel names to remove fancy Unicode characters, remove hyphens and capitalize (or title case). Based on CleanChannelName.",
    tags: ["Appearance", "Customisation", "Chat", "Servers"],
    settings,

    start() {
        log.info("ChannelPolish started");
        cleanups.push(...registerGuildMenus());
    },

    stop() {
        while (cleanups.length) cleanups.pop()?.();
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
            if (changed) return data;
        },
        GUILD_CREATE(data: any) {
            const channels = polishChannels(data?.channels, data?.id);
            const threads = polishChannels(data?.threads, data?.id);
            if (channels || threads) return data;
        },
        CHANNEL_CREATE(data: any) {
            if (polishChannel(data)) return data;
        },
        CHANNEL_UPDATE(data: any) {
            if (polishChannel(data)) return data;
        },
        THREAD_CREATE(data: any) {
            if (polishChannel(data)) return data;
        },
        THREAD_UPDATE(data: any) {
            if (polishChannel(data)) return data;
        },
        THREAD_LIST_SYNC(data: any) {
            if (polishChannels(data?.threads, data?.guild_id)) return data;
        },
    },
});
