/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import definePlugin from "@utils/types";
import type { Channel } from "@vencord/discord-types";

import { Devs } from "../../utils";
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
            if (editingChannelId === channel.id) return originalName;
            return transformChannelName(originalName, channel.type);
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
    description: "Normalize channel name to remove fancy Unicode characters, allowing to search for them in autocomplete and search. Also include dashless and options per channel type!\nBased on CleanChannelName.",
    tags: ["Appearance", "Customisation", "Chat", "Emotes", "Servers"],
    settings,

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
