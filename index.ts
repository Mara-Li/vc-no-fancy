/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { migratePluginSettings } from "@api/Settings";
import { Devs } from "@utils/constants";
import definePlugin from "@utils/types";

import { registerGuildMenus } from "./guildMenu";
import { settings } from "./settings";
import { clearOriginalNames, getOriginalName, polishChannel, polishChannels } from "./utils";

migratePluginSettings("ChannelPolish", "Channel Polish");

const cleanups: (() => void)[] = [];

definePlugin({
    name: "ChannelPolish",
    authors: [Devs.AutumnVN, { name: "Mara-Li", id: "189390243676422144" }],
    description: "Normalize channel names to remove fancy Unicode characters, remove hyphens and capitalize (or title case). Based on CleanChannelName.",
    tags: ["Appearance", "Customisation", "Chat", "Servers"],
    settings,

    start() {
        cleanups.push(...registerGuildMenus());
    },

    stop() {
        while (cleanups.length) cleanups.pop()?.();
        clearOriginalNames();
    },

    gatewayBefore: {
        READY(data: any) {
            let changed = polishChannels(data?.private_channels);
            if (Array.isArray(data?.guilds)) {
                for (const guild of data.guilds) {
                    if (polishChannels(guild?.channels, guild?.id)) changed = true;
                    if (polishChannels(guild?.threads, guild?.id)) changed = true;
                }
            }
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

    // Phoenix shows the polished name while editing a channel: keep the original one if it was not changed
    onBeforeRestRequest(request) {
        if (request.method !== "PATCH" || typeof request.body?.name !== "string") return;

        const channelId = /\/channels\/(\d+)(?:\?|$)/.exec(request.url)?.[1];
        const original = channelId && getOriginalName(channelId, request.body.name);
        if (original) request.body.name = original;
    },
});
