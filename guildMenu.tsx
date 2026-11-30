/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import type { NavContextMenuPatchCallback } from "@api/ContextMenu";
import type { Guild } from "@vencord/discord-types";
import { Menu } from "@webpack/common";

import { CHANNEL_TYPE_LABELS, getTransforms, GUILD_CHANNEL_TYPE_KEYS, settings, TRANSFORM_LABELS, updateGuild, withMutuallyExclusiveTransforms } from "./settings";

const TRANSFORM_KEYS = Object.keys(TRANSFORM_LABELS) as (keyof typeof TRANSFORM_LABELS)[];

export const guildContextMenu: NavContextMenuPatchCallback = (children, { guild }: { guild?: Guild; }) => {
    const { guilds } = settings.use(["guilds"]);
    if (!guild) return;

    const { disabled, overrides } = guilds?.[guild.id] ?? {};

    children.push(
        <Menu.MenuGroup>
            <Menu.MenuItem id="vc-channel-polish" label="Channel Polish">
                <Menu.MenuCheckboxItem
                    id="vc-channel-polish-enabled"
                    label="Enabled on this server"
                    checked={!disabled}
                    action={() => updateGuild(guild.id, { disabled: !disabled })}
                />
                <Menu.MenuSeparator />
                {GUILD_CHANNEL_TYPE_KEYS.map(type => {
                    const current = getTransforms(type, guild.id);

                    return (
                        <Menu.MenuItem key={type} id={`vc-channel-polish-${type}`} label={CHANNEL_TYPE_LABELS[type]} disabled={disabled}>
                            {TRANSFORM_KEYS.map(key => (
                                <Menu.MenuCheckboxItem
                                    key={key}
                                    id={`vc-channel-polish-${type}-${key}`}
                                    label={TRANSFORM_LABELS[key]}
                                    checked={current[key]}
                                    action={() => updateGuild(guild.id, {
                                        overrides: {
                                            ...settings.plain.guilds?.[guild.id]?.overrides,
                                            [type]: withMutuallyExclusiveTransforms({ ...current, [key]: !current[key] }, key),
                                        },
                                    })}
                                />
                            ))}
                        </Menu.MenuItem>
                    );
                })}
                <Menu.MenuSeparator />
                <Menu.MenuItem
                    id="vc-channel-polish-reset"
                    label="Use global settings"
                    disabled={!overrides}
                    action={() => updateGuild(guild.id, { overrides: undefined })}
                />
            </Menu.MenuItem>
        </Menu.MenuGroup>
    );
};
