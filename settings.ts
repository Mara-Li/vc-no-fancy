/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import { Divider } from "@components/Divider";
import { HeadingSecondary } from "@components/Heading";
import { Switch } from "@components/Switch";
import { OptionType, PluginSettingComponentProps, PluginSettingDef } from "@utils/types";
import { React } from "@webpack/common";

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
};

const DEFAULT_TRANSFORMS: ChannelTransforms = {
    noFancy: true,
    replaceHyphen: false,
    toTitle: false,
    capitalize: false,
};

const CHANNEL_TYPE_LABELS: Record<ChannelTypeSettingKey, string> = {
    guildText: "Guild Text (0)",
    guildVoice: "Guild Voice (2)",
    guildForum: "Guild Forum (15)",
    mediaChannel: "Media Channel (16) [Nobody use that]",
    groupDm: "Group DM (3)",
    guildCategory: "Guild Category (4)",
    announcementThread: "Announcement Thread (10)",
    publicThread: "Public Thread (11)",
    privateThread: "Private Thread (12)",
};

const CHANNEL_TYPE_KEYS = Object.keys(CHANNEL_TYPES) as ChannelTypeSettingKey[];

const CHANNEL_TYPE_BY_VALUE = new Map<number, ChannelTypeSettingKey>(
    CHANNEL_TYPE_KEYS.map(key => [CHANNEL_TYPES[key], key]),
);

export function getChannelTypeSettingPrefix(type: number): ChannelTypeSettingKey | null {
    return CHANNEL_TYPE_BY_VALUE.get(type) ?? null;
}

function sectionSeparator(title: string) {
    return React.createElement(
        "div",
        null,
        React.createElement(Divider, null),
        React.createElement(HeadingSecondary, null, title),
    );
}

function withMutuallyExclusiveTransforms(
    transforms: ChannelTransforms,
    changedKey: keyof Pick<ChannelTransforms, "toTitle" | "capitalize">,
): ChannelTransforms {
    if (!transforms.toTitle || !transforms.capitalize) return transforms;

    if (changedKey === "toTitle") return { ...transforms, capitalize: false };
    return { ...transforms, toTitle: false };
}

function settingKeyForTransforms(prefix: ChannelTypeSettingKey): ChannelTransformsSettingKey {
    return `${prefix}Transforms`;
}

function renderTransformToggle(label: string, checked: boolean, onChange: (checked: boolean) => void) {
    return React.createElement(
        "label",
        {
            style: {
                alignItems: "center",
                display: "flex",
                justifyContent: "space-between",
            },
        },
        React.createElement("span", null, label),
        React.createElement(Switch, { checked, onChange }),
    );
}

function createChannelTransformsComponent(settingKey: ChannelTransformsSettingKey) {
    return ({ setValue }: PluginSettingComponentProps) => {
        const current = (settings.store[settingKey] as ChannelTransforms | undefined) ?? DEFAULT_TRANSFORMS;

        const update = (patch: Partial<ChannelTransforms>, changedKey?: keyof Pick<ChannelTransforms, "toTitle" | "capitalize">) => {
            let next = { ...current, ...patch };

            if (changedKey) {
                next = withMutuallyExclusiveTransforms(next, changedKey);
            }

            setValue(next);
        };

        return React.createElement(
            "div",
            {
                style: {
                    display: "grid",
                    gap: 8,
                    marginTop: 8,
                },
            },
            renderTransformToggle("No Fancy", current.noFancy, checked => update({ noFancy: checked })),
            renderTransformToggle("Replace Hyphen", current.replaceHyphen, checked => update({ replaceHyphen: checked })),
            renderTransformToggle("To Title", current.toTitle, checked => update({ toTitle: checked }, "toTitle")),
            renderTransformToggle("Capitalize", current.capitalize, checked => update({ capitalize: checked }, "capitalize")),
        );
    };
}

function buildSettingsDefinition(): Record<string, PluginSettingDef> {
    return Object.fromEntries(
        CHANNEL_TYPE_KEYS.flatMap(prefix => {
            const headerKey = `${prefix}Header`;
            const transformsKey = settingKeyForTransforms(prefix);

            return [
                [
                    headerKey,
                    {
                        type: OptionType.COMPONENT,
                        component: () => sectionSeparator(CHANNEL_TYPE_LABELS[prefix]),
                    } satisfies PluginSettingDef,
                ],
                [
                    transformsKey,
                    {
                        type: OptionType.COMPONENT,
                        default: DEFAULT_TRANSFORMS,
                        component: createChannelTransformsComponent(transformsKey),
                    } satisfies PluginSettingDef,
                ],
            ];
        }),
    );
}

export const settings = definePluginSettings(buildSettingsDefinition());

export function getTransformsForChannelType(type: number): ChannelTransforms {
    const prefix = getChannelTypeSettingPrefix(type);

    if (!prefix) return DEFAULT_TRANSFORMS;

    const transformsKey = settingKeyForTransforms(prefix);
    return (settings.store[transformsKey] as ChannelTransforms | undefined) ?? DEFAULT_TRANSFORMS;
}
