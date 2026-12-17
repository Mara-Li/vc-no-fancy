/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { addContextMenuItem } from "@api/ContextMenu";
import { dispatchGatewayEvent } from "@api/Gateway";
import * as Storage from "@api/Storage";
import { log } from "@utils/Logger";

// Phoenix keeps the polished name in its cache and shows it in the edit form, so saving would rename the channel.
// The channel as Discord sent it is kept for every channel that was changed, and sent back to Phoenix while the
// channel's menu is open. It is the whole channel, since CHANNEL_UPDATE replaces everything Phoenix knows about it.
const KEY = "originalChannels";
const OLD_KEY = "originalNames";
const RESTORE_MARK = "__channelPolishRestore";
const RESTORE_MS = 30_000;
// Change all the time and are not needed to show the channel
const SKIPPED_FIELDS = new Set(["last_message_id", "last_pin_timestamp"]);
const THREAD_TYPES = new Set([10, 11, 12]);

type Channel = Record<string, any>;

let channels: Record<string, Channel> | null = null;
let dirty = false;
const timers = new Map<string, ReturnType<typeof setTimeout>>();

function load(): Record<string, Channel> {
    if (channels) return channels;
    channels = Storage.get<Record<string, Channel>>(KEY, {});
    // Names alone cannot rebuild a channel
    Storage.delete(OLD_KEY);
    return channels;
}

// Called with the channel as Discord sent it, before its name is changed.
export function rememberOriginal(channel: Channel, guildId: string | undefined) {
    if (THREAD_TYPES.has(Number(channel.type))) return;

    const snapshot: Channel = {};
    for (const key of Object.keys(channel)) {
        if (!SKIPPED_FIELDS.has(key)) snapshot[key] = channel[key];
    }
    // Channels inside a guild payload have no guild_id of their own
    snapshot.guild_id ??= guildId;

    const known = load();
    if (JSON.stringify(known[channel.id]) === JSON.stringify(snapshot)) return;
    known[channel.id] = snapshot;
    dirty = true;
}

export function forgetOriginal(id: string) {
    const known = load();
    if (!(id in known)) return;
    delete known[id];
    dirty = true;
}

export function flushOriginals() {
    if (!dirty || !channels) return;
    dirty = false;
    Storage.set(KEY, channels);
}

// True for an event this plugin dispatched, which must reach Phoenix as it is.
export function takeRestoreMark(data: any): boolean {
    if (!data || !(RESTORE_MARK in data)) return false;
    delete data[RESTORE_MARK];
    return true;
}

function restoreOriginal(channelId: string | undefined) {
    const original = channelId ? load()[channelId] : undefined;
    if (!channelId || !original) return;

    if (!timers.has(channelId)) {
        try {
            dispatchGatewayEvent("CHANNEL_UPDATE", { ...original, [RESTORE_MARK]: true });
        } catch (error) {
            log.error("ChannelPolish: the original name could not be put back:", error);
        }
    }

    clearTimeout(timers.get(channelId));
    timers.set(channelId, setTimeout(() => {
        timers.delete(channelId);
        // Not marked, so the plugin polishes it again. A channel changed since is sent by Discord anyway.
        const latest = load()[channelId];
        try {
            if (latest) dispatchGatewayEvent("CHANNEL_UPDATE", { ...latest });
        } catch (error) {
            log.error("ChannelPolish: the polished name could not be put back:", error);
        }
    }, RESTORE_MS));
}

export function registerOriginalNames(): (() => void)[] {
    // The row is never shown, it only runs when the menu opens.
    const remove = addContextMenuItem("channel-context", {
        id: "vc-channel-polish-original",
        label: "Original name",
        render: ({ channelId }) => {
            restoreOriginal(channelId);
            return null;
        },
    });

    return [
        remove,
        () => {
            for (const timer of timers.values()) clearTimeout(timer);
            timers.clear();
        },
    ];
}
