/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { addContextMenuItem } from "@api/ContextMenu";
import { showToast } from "@utils/native";

import { CHANNEL_TYPE_LABELS, getTransforms, GUILD_CHANNEL_TYPE_KEYS, setTransforms, settings, TRANSFORM_KEYS, TRANSFORM_LABELS, updateGuild, withMutuallyExclusiveTransforms } from "./settings";

function applyLater() {
    showToast?.("Channel Polish: restart to apply the change.", "info");
}

function guildMenuChildren(guildId: string): Equicord.ContextMenuChildItem[] {
    const { disabled, overrides } = settings.store.guilds?.[guildId] ?? {};

    return [
        {
            id: "vc-channel-polish-enabled",
            label: "Enabled on this server",
            checked: !disabled,
            onClick() {
                updateGuild(guildId, { disabled: !disabled });
                applyLater();
            },
        },
        { type: "separator" },
        ...GUILD_CHANNEL_TYPE_KEYS.map((type): Equicord.ContextMenuChildItem => {
            const current = getTransforms(type, guildId);

            return {
                id: `vc-channel-polish-${type}`,
                label: CHANNEL_TYPE_LABELS[type],
                disabled,
                children: TRANSFORM_KEYS.map(key => ({
                    id: `vc-channel-polish-${type}-${key}`,
                    label: TRANSFORM_LABELS[key],
                    checked: current[key],
                    onClick() {
                        setTransforms(type, withMutuallyExclusiveTransforms({ ...current, [key]: !current[key] }, key), guildId);
                        applyLater();
                    },
                })),
            };
        }),
        { type: "separator" },
        {
            id: "vc-channel-polish-reset",
            label: "Use global settings",
            disabled: !overrides,
            onClick() {
                updateGuild(guildId, { overrides: undefined });
                applyLater();
            },
        },
    ];
}

export function registerGuildMenus(): (() => void)[] {
    return (["guild-context", "guild-header-popout"] as const).map(navId =>
        addContextMenuItem(navId, {
            id: "vc-channel-polish",
            label: "Channel Polish",
            requires: "guild",
            render: ({ guildId }) => guildId ? { children: guildMenuChildren(guildId) } : null,
        }),
    );
}
