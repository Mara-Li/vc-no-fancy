/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import { OptionType } from "@utils/types";

import { onSettingsAction, renderSettings } from "./settingsPages";

export const CHANNEL_TYPES = {
    guildText: 0,
    guildVoice: 2,
    guildForum: 15,
    mediaChannel: 16, // it doesn't exist in UI, but exist in doc, so somehow we will add it
    guildCategory: 4,
    /* Thread */
    announcementThread: 10,
    publicThread: 11,
    privateThread: 12,
    /* DM */
    groupDm: 3,
} as const;

export type ChannelTypeSettingKey = keyof typeof CHANNEL_TYPES;
type ChannelTransformsSettingKey = `${ChannelTypeSettingKey}Transforms`;

export type ChannelTransforms = {
    noFancy: boolean;
    replaceHyphen: boolean;
    toTitle: boolean;
    capitalize: boolean;
    keptCharacters: string;
};

export type ChannelTransformKey = Exclude<keyof ChannelTransforms, "keptCharacters">;

export type GuildSettings = {
    disabled?: boolean;
    overrides?: Partial<Record<ChannelTypeSettingKey, ChannelTransforms>>;
};

const DEFAULT_TRANSFORMS: ChannelTransforms = {
    noFancy: true,
    replaceHyphen: false,
    toTitle: false,
    capitalize: false,
    keptCharacters: "",
};

export const TRANSFORM_LABELS: Record<ChannelTransformKey, string> = {
    noFancy: "Replace fancy Unicode",
    replaceHyphen: "Replace Hyphen",
    toTitle: "To title case",
    capitalize: "Capitalize Each Words",
};

export const TRANSFORM_KEYS = Object.keys(TRANSFORM_LABELS) as ChannelTransformKey[];

export const CHANNEL_TYPE_LABELS: Record<ChannelTypeSettingKey, string> = {
    guildText: "Channel Text",
    guildVoice: "Voice",
    guildForum: "Forum",
    mediaChannel: "Media [Nobody use that]",
    groupDm: "Group DM",
    guildCategory: "Category",
    announcementThread: "Announcement Thread",
    publicThread: "Public Thread",
    privateThread: "Private Thread",
};

export const CHANNEL_TYPE_KEYS = Object.keys(CHANNEL_TYPES) as ChannelTypeSettingKey[];

const CHANNEL_TYPE_BY_VALUE = new Map<number, ChannelTypeSettingKey>(
    CHANNEL_TYPE_KEYS.map(key => [CHANNEL_TYPES[key], key]),
);

export const GUILD_CHANNEL_TYPE_KEYS = CHANNEL_TYPE_KEYS.filter(key => key !== "groupDm");

export function getChannelTypeSettingPrefix(type: number): ChannelTypeSettingKey | null {
    return CHANNEL_TYPE_BY_VALUE.get(type) ?? null;
}

export function withMutuallyExclusiveTransforms(
    transforms: ChannelTransforms,
    changedKey: ChannelTransformKey,
): ChannelTransforms {
    if (!transforms.toTitle || !transforms.capitalize) return transforms;

    if (changedKey === "toTitle") return { ...transforms, capitalize: false };
    return { ...transforms, toTitle: false };
}

export function settingKeyForTransforms(prefix: ChannelTypeSettingKey): ChannelTransformsSettingKey {
    return `${prefix}Transforms`;
}

function buildSettingsDefinition() {
    return Object.fromEntries(
        CHANNEL_TYPE_KEYS.map(prefix => [
            settingKeyForTransforms(prefix),
            {
                type: OptionType.CUSTOM,
                description: "Transforms applied to this channel type.",
                default: DEFAULT_TRANSFORMS,
            },
        ]),
    ) as Record<ChannelTransformsSettingKey, Equicord.CustomOption<ChannelTransforms>>;
}

export const settings = definePluginSettings({
    ...buildSettingsDefinition(),
    keptCharacters: {
        type: OptionType.CUSTOM,
        description: "Characters to keep for every channel type without its own list.",
        default: "" as string,
    },
    guilds: {
        type: OptionType.CUSTOM,
        description: "Per server settings.",
        default: {} as Record<string, GuildSettings>,
    },
    appliedSignature: {
        type: OptionType.CUSTOM,
        description: "Settings the cached channel names were last computed with.",
        default: "" as string,
    },
    pages: {
        type: OptionType.COMPONENT,
        render: renderSettings,
        onAction: onSettingsAction,
    },
});

export function updateGuild(guildId: string, patch: Partial<GuildSettings>) {
    const { guilds } = settings.plain;
    settings.store.guilds = { ...guilds, [guildId]: { ...guilds?.[guildId], ...patch } };
}

export function setTransforms(prefix: ChannelTypeSettingKey, next: ChannelTransforms, guildId?: string) {
    if (guildId) {
        updateGuild(guildId, { overrides: { ...settings.plain.guilds?.[guildId]?.overrides, [prefix]: next } });
    } else {
        settings.store[settingKeyForTransforms(prefix)] = next;
    }
}

export function getTransforms(prefix: ChannelTypeSettingKey, guildId?: string): ChannelTransforms {
    const override = guildId ? settings.store.guilds?.[guildId]?.overrides?.[prefix] : undefined;
    return { ...DEFAULT_TRANSFORMS, ...settings.store[settingKeyForTransforms(prefix)], ...override };
}

export function getTransformsForChannelType(type: number, guildId?: string): ChannelTransforms {
    const prefix = getChannelTypeSettingPrefix(type);

    return prefix ? getTransforms(prefix, guildId) : DEFAULT_TRANSFORMS;
}

export function isGuildDisabled(guildId?: string): boolean {
    return Boolean(guildId && settings.store.guilds?.[guildId]?.disabled);
}
