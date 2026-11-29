/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import { OptionType, PluginSettingDef } from "@utils/types";
import { React } from "@webpack/common";

import { SettingsPages } from "./settingsPages";
import { emitChannelStoreChange } from "./utils";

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

type ChannelTransformKey = Exclude<keyof ChannelTransforms, "keptCharacters">;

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

export function updateGuild(guildId: string, patch: Partial<GuildSettings>) {
    const { guilds } = settings.plain;
    settings.store.guilds = { ...guilds, [guildId]: { ...guilds?.[guildId], ...patch } };
    emitChannelStoreChange();
}

function buildSettingsDefinition() {
    return Object.fromEntries<PluginSettingDef>(
        CHANNEL_TYPE_KEYS.map(prefix => [
            settingKeyForTransforms(prefix),
            {
                type: OptionType.CUSTOM,
                description: "Transforms applied to this channel type.",
                default: DEFAULT_TRANSFORMS,
            } satisfies PluginSettingDef,
        ]),
    ) as Record<ChannelTransformsSettingKey, PluginSettingDef>;
}

export const settings = definePluginSettings({
    ...buildSettingsDefinition(),
    keptCharacters: {
        type: OptionType.CUSTOM,
        description: "Characters to keep for every channel type without its own list.",
        default: "",
    },
    pages: {
        type: OptionType.COMPONENT,
        component: () => <SettingsPages />,
    },
})
    .withPrivateSettings<{ guilds?: Record<string, GuildSettings>; }>();

export function getTransforms(prefix: ChannelTypeSettingKey, guildId?: string): ChannelTransforms {
    const override = guildId ? settings.store.guilds?.[guildId]?.overrides?.[prefix] : undefined;
    return { ...DEFAULT_TRANSFORMS, ...settings.store[settingKeyForTransforms(prefix)], ...override };
}

export function getTransformsForChannelType(type: number, guildId?: string): ChannelTransforms {
    const prefix = getChannelTypeSettingPrefix(type);

    return prefix ? getTransforms(prefix, guildId) : DEFAULT_TRANSFORMS;
}
