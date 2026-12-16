/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { GuildStore } from "@api/Stores";
import { relaunch } from "@utils/native";

import {
    CHANNEL_TYPE_KEYS,
    CHANNEL_TYPE_LABELS,
    ChannelTransformKey,
    ChannelTypeSettingKey,
    getTransforms,
    GUILD_CHANNEL_TYPE_KEYS,
    setTransforms,
    settings,
    TRANSFORM_KEYS,
    TRANSFORM_LABELS,
    updateGuild,
    withMutuallyExclusiveTransforms,
} from "./settings";

type UiNode = Equicord.UiNode;

// Navigation state, kept between renders
let guildId: string | undefined;
let isServerPage = false;
let prefix: ChannelTypeSettingKey | undefined;

function backButton(): UiNode {
    return { type: "button", id: "vc-channel-polish-back", label: "Back", icon: "icons/ChevronSmallLeft.svg", variant: "secondary", size: "small", action: "back" };
}

function linkList(rows: { label: string; action: string; }[]): UiNode {
    return {
        type: "stack",
        border: true,
        radius: 8,
        overflowHidden: true,
        children: rows.map(({ label, action }, i) => ({
            type: "row",
            justify: "between",
            align: "center",
            paddingX: 16,
            paddingY: 12,
            borderTop: i > 0,
            hover: true,
            action,
            children: [
                { type: "text", text: label },
                { type: "icon", icon: "icons/ChevronSmallRight.svg", color: "muted" },
            ],
        })),
    };
}

function typeLinks(prefixes: ChannelTypeSettingKey[]): UiNode {
    return linkList(prefixes.map(key => ({ label: CHANNEL_TYPE_LABELS[key], action: `open:${key}` })));
}

function restartNotice(): UiNode[] {
    return [
        { type: "notice", color: "info", text: "Channel names are rewritten when Discord sends them: restart to apply your changes." },
        ...relaunch ? [{ type: "button", id: "vc-channel-polish-restart", label: "Restart", icon: "icons/Refresh.svg", variant: "secondary", size: "small", action: "restart" } satisfies UiNode] : [],
    ];
}

function transformPage(type: ChannelTypeSettingKey): UiNode[] {
    const current = getTransforms(type, guildId);
    const guildName = guildId && GuildStore.getGuild(guildId)?.name;

    return [
        backButton(),
        { type: "heading", title: `${guildName ? `${guildName} › ` : ""}${CHANNEL_TYPE_LABELS[type]}` },
        ...TRANSFORM_KEYS.map((key): UiNode => ({
            type: "switch",
            id: `vc-channel-polish-${key}`,
            label: TRANSFORM_LABELS[key],
            value: current[key],
            action: `toggle:${key}`,
        })),
        { type: "text", text: "Characters to keep for this channel type, separated by commas. This list replaces the global one. Leave it empty to use the global list.", color: "muted" },
        current.noFancy
            ? { type: "input", id: "vc-channel-polish-kept", value: current.keptCharacters, placeholder: settings.store.keptCharacters || "・,┃", action: "kept" }
            : { type: "text", text: "Enable \"Replace fancy Unicode\" to keep characters.", color: "muted" },
    ];
}

function globalPage(): UiNode[] {
    return [
        { type: "heading", title: "Global settings", description: "Characters to keep when replacing fancy Unicode, separated by commas." },
        { type: "input", id: "vc-channel-polish-global-kept", value: settings.store.keptCharacters, placeholder: "・,┃", action: "globalKept" },
        typeLinks(CHANNEL_TYPE_KEYS),
        { type: "heading", title: "Servers" },
        linkList([{ label: "Per server settings", action: "servers" }]),
    ];
}

function serverPage(): UiNode[] {
    const options = GuildStore.getGuilds()
        .filter(guild => typeof guild?.id === "string")
        .map(guild => ({ value: String(guild.id), label: String(guild.name ?? guild.id) }))
        .sort((a, b) => a.label.localeCompare(b.label));

    const children: UiNode[] = [
        backButton(),
        { type: "heading", title: "Per server settings" },
        { type: "select", id: "vc-channel-polish-guild", value: guildId ?? "", options: [{ value: "", label: "Select a server" }, ...options], grow: true, action: "guild" },
    ];

    if (guildId) {
        const { disabled, overrides } = settings.store.guilds?.[guildId] ?? {};
        children.push({ type: "switch", id: "vc-channel-polish-guild-enabled", label: "Enabled on this server", value: !disabled, action: "guildEnabled" });
        if (!disabled) children.push(typeLinks(GUILD_CHANNEL_TYPE_KEYS));
        children.push({ type: "button", id: "vc-channel-polish-guild-reset", label: "Use global settings", variant: "danger_secondary", disabled: !overrides, action: "guildReset" });
    }

    return children;
}

export function renderSettings(): UiNode {
    const page = prefix ? transformPage(prefix) : isServerPage ? serverPage() : globalPage();
    return { type: "stack", gap: 12, children: [...page, ...restartNotice()] };
}

export function onSettingsAction(action: string, value?: string) {
    const [name, arg] = action.split(":") as [string, string | undefined];

    switch (name) {
        case "open":
            prefix = arg as ChannelTypeSettingKey;
            break;
        case "back":
            if (prefix) prefix = undefined;
            else {
                isServerPage = false;
                guildId = undefined;
            }
            break;
        case "servers":
            isServerPage = true;
            break;
        case "guild":
            guildId = value || undefined;
            break;
        case "guildEnabled":
            if (guildId) updateGuild(guildId, { disabled: value !== "true" });
            break;
        case "guildReset":
            if (guildId) updateGuild(guildId, { overrides: undefined });
            break;
        case "globalKept":
            settings.store.keptCharacters = value ?? "";
            break;
        case "toggle": {
            if (!prefix) break;
            const key = arg as ChannelTransformKey;
            const current = getTransforms(prefix, guildId);
            setTransforms(prefix, withMutuallyExclusiveTransforms({ ...current, [key]: value === "true" }, key), guildId);
            break;
        }
        case "kept":
            if (prefix) setTransforms(prefix, { ...getTransforms(prefix, guildId), keptCharacters: value ?? "" }, guildId);
            break;
        case "restart":
            relaunch?.();
            break;
    }
}
