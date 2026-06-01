/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import { Divider } from "@components/Divider";
import { HeadingTertiary } from "@components/Heading";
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

type ChannelTransformKey = keyof ChannelTransforms;

const DEFAULT_TRANSFORMS: ChannelTransforms = {
    noFancy: true,
    replaceHyphen: false,
    toTitle: false,
    capitalize: false,
};

const TRANSFORM_LABELS: Record<ChannelTransformKey, string> = {
    noFancy: "Replace fancy Unicode",
    replaceHyphen: "Replace Hyphen",
    toTitle: "To title case",
    capitalize: "Capitalize Each Words",
};

const CHANNEL_TYPE_LABELS: Record<ChannelTypeSettingKey, string> = {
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

const CHANNEL_TYPE_KEYS = Object.keys(CHANNEL_TYPES) as ChannelTypeSettingKey[];

const CHANNEL_TYPE_BY_VALUE = new Map<number, ChannelTypeSettingKey>(
    CHANNEL_TYPE_KEYS.map(key => [CHANNEL_TYPES[key], key]),
);

export function getChannelTypeSettingPrefix(type: number): ChannelTypeSettingKey | null {
    return CHANNEL_TYPE_BY_VALUE.get(type) ?? null;
}

function sectionSeparator(title: string) {
    return (
        <div>
            <Divider />
            <HeadingTertiary style={{ marginBottom: 0, textAlign: "center" }}>{title}</HeadingTertiary>
        </div>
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
    return (
        <div
            style={{
                alignItems: "center",
                display: "flex",
                justifyContent: "space-between",
            }}
        >
            <span>{label}</span>
            <Switch checked={checked} onChange={onChange} />
        </div>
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

        return (
            <div
                style={{
                    display: "grid",
                    gap: 2,
                    marginTop: 2
                }}
            >
                {renderTransformToggle(TRANSFORM_LABELS.noFancy, current.noFancy, checked => update({ noFancy: checked }))}
                {renderTransformToggle(TRANSFORM_LABELS.replaceHyphen, current.replaceHyphen, checked => update({ replaceHyphen: checked }))}
                {renderTransformToggle(TRANSFORM_LABELS.toTitle, current.toTitle, checked => update({ toTitle: checked }, "toTitle"))}
                {renderTransformToggle(TRANSFORM_LABELS.capitalize, current.capitalize, checked => update({ capitalize: checked }, "capitalize"))}
            </div>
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
