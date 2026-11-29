/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import definePlugin from "@utils/types";
import type { Channel } from "@vencord/discord-types";

import { Devs } from "../../utils";
import { guildContextMenu } from "./guildMenu";
import { settings } from "./settings";
import { emitChannelStoreChange, transformChannelName } from "./utils";
const ORIGINAL_NAME = Symbol("channelPatch.original");

type ChannelWithOriginal = Channel & {
    [ORIGINAL_NAME]?: string;
};
export let editingChannelId: string | null;
export function patchChannel(channel?: Channel): Channel | undefined {
    if (channel == null) return channel;

    const mutableChannel = channel as ChannelWithOriginal;
    if (mutableChannel[ORIGINAL_NAME] !== undefined) return channel;

    mutableChannel[ORIGINAL_NAME] = channel.name;

    Object.defineProperty(channel, "name", {
        configurable: true,
        enumerable: true,
        get() {
            const originalName = mutableChannel[ORIGINAL_NAME];
            if (originalName == null) return "";
            if (editingChannelId === channel.id || settings.store.guilds?.[channel.guild_id]?.disabled) return originalName;
            return transformChannelName(originalName, channel.type, channel.guild_id);
        },
        set(value: string) {
            mutableChannel[ORIGINAL_NAME] = value;
        },
    });

    return channel;
}
export default definePlugin({
    name: "Channel Polish",
    authors: [Devs.AutumnVN, { name: "Mara-Li", id: 189390243676422144n }],
    description: "Normalize channel name to remove fancy Unicode characters, remove hyphen and capitalize (or title case). Based on cleanChannelName",
    tags: ["Appearance", "Customisation", "Chat", "Servers"],
    settings,
    contextMenus: {
        "guild-context": guildContextMenu,
        "guild-header-popout": guildContextMenu,
    },
    patches: [
        {
            find: "loadAllGuildAndPrivateChannelsFromDisk(){",
            replacement: {
                match: /(?<=getChannel\(\i\)\{if\(null!=\i\)return )\i\(\i\)/,
                replace: "$self.patchChannel($&)",
            },
        },
    ],

    flux: {
        CHANNEL_SETTINGS_INIT({ channelId }: { channelId: string; }) {
            editingChannelId = channelId;
            emitChannelStoreChange();
        },
        CHANNEL_SETTINGS_CLOSE() {
            editingChannelId = null;
            emitChannelStoreChange();
        },
    },

    patchChannel,
});
