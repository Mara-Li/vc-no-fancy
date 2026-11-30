/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./style.css";

import { Button } from "@components/Button";
import { FormSwitch } from "@components/FormSwitch";
import { Heading } from "@components/Heading";
import { RightArrow } from "@components/Icons";
import { Paragraph } from "@components/Paragraph";
import { classNameFactory } from "@utils/css";
import { Clickable, GuildStore, React, SearchableSelect, TextInput, useState } from "@webpack/common";

import { CHANNEL_TYPE_KEYS, CHANNEL_TYPE_LABELS, ChannelTransforms, ChannelTypeSettingKey, getTransforms, GUILD_CHANNEL_TYPE_KEYS, settingKeyForTransforms, settings, TRANSFORM_LABELS, updateGuild, withMutuallyExclusiveTransforms } from "./settings";

const cl = classNameFactory("vc-channel-polish-");

interface PageProps {
    prefix: ChannelTypeSettingKey;
    guildId?: string;
}

function LinkRow({ label, onClick }: { label: string; onClick(): void; }) {
    return (
        <Clickable className={cl("row")} onClick={onClick}>
            <span>{label}</span>
            <RightArrow />
        </Clickable>
    );
}

function TransformPage({ prefix, guildId }: PageProps) {
    const settingKey = settingKeyForTransforms(prefix);
    const { keptCharacters: globalKept } = settings.use([settingKey, "guilds", "keptCharacters"]);
    const current = getTransforms(prefix, guildId);

    function update(next: ChannelTransforms) {
        if (guildId) {
            updateGuild(guildId, { overrides: { ...settings.plain.guilds?.[guildId]?.overrides, [prefix]: next } });
        } else {
            settings.store[settingKey] = next;
        }
    }

    return (
        <>
            <div>
                {(Object.keys(TRANSFORM_LABELS) as (keyof typeof TRANSFORM_LABELS)[]).map(key => (
                    <FormSwitch
                        key={key}
                        title={TRANSFORM_LABELS[key]}
                        value={current[key]}
                        onChange={checked => update(withMutuallyExclusiveTransforms({ ...current, [key]: checked }, key))}
                    />
                ))}
            </div>
            <Paragraph>Characters to keep for this channel type, separated by commas. This list replaces the global one. Leave it empty to use the global list.</Paragraph>
            <TextInput
                placeholder={globalKept || "・,┃"}
                value={current.keptCharacters}
                disabled={!current.noFancy}
                onChange={keptCharacters => update({ ...current, keptCharacters })}
            />
        </>
    );
}

export function SettingsPages() {
    const [guildId, setGuildId] = useState<string>();
    const [isServerPage, setServerPage] = useState(false);
    const [prefix, setPrefix] = useState<ChannelTypeSettingKey>();
    const { guilds, keptCharacters } = settings.use(["guilds", "keptCharacters"]);
    const { disabled, overrides } = (guildId && guilds?.[guildId]) || {};

    function renderTypeLinks(prefixes: ChannelTypeSettingKey[]) {
        return (
            <div className={cl("list")}>
                {prefixes.map(key => <LinkRow key={key} label={CHANNEL_TYPE_LABELS[key]} onClick={() => setPrefix(key)} />)}
            </div>
        );
    }

    function renderPage() {
        if (prefix) {
            const guildName = guildId && GuildStore.getGuild(guildId)?.name;

            return (
                <>
                    <Button className={cl("start")} variant="secondary" size="small" onClick={() => setPrefix(undefined)}>‹ Back</Button>
                    <Heading tag="h5">{guildName ? `${guildName} › ` : ""}{CHANNEL_TYPE_LABELS[prefix]}</Heading>
                    <TransformPage prefix={prefix} guildId={guildId} />
                </>
            );
        }

        if (!isServerPage) {
            return (
                <>
                    <Heading tag="h5">Global settings</Heading>
                    <Paragraph>Characters to keep when replacing fancy Unicode, separated by commas.</Paragraph>
                    <TextInput
                        placeholder="・,┃"
                        value={keptCharacters}
                        onChange={value => settings.store.keptCharacters = value}
                    />
                    {renderTypeLinks(CHANNEL_TYPE_KEYS)}
                    <Heading tag="h5">Servers</Heading>
                    <div className={cl("list")}>
                        <LinkRow label="Per server settings" onClick={() => setServerPage(true)} />
                    </div>
                </>
            );
        }

        const options = Object.values(GuildStore.getGuilds())
            .map(guild => ({ value: guild.id, label: guild.name }))
            .sort((a, b) => a.label.localeCompare(b.label));

        return (
            <>
                <Button
                    className={cl("start")}
                    variant="secondary"
                    size="small"
                    onClick={() => {
                        setServerPage(false);
                        setGuildId(undefined);
                    }}
                >
                    ‹ Back
                </Button>
                <Heading tag="h5">Per server settings</Heading>
                <SearchableSelect
                    placeholder="Select a server"
                    options={options}
                    value={guildId}
                    onChange={setGuildId}
                    closeOnSelect
                />
                {guildId && (
                    <>
                        <FormSwitch title="Enabled on this server" value={!disabled} onChange={enabled => updateGuild(guildId, { disabled: !enabled })} />
                        {!disabled && renderTypeLinks(GUILD_CHANNEL_TYPE_KEYS)}
                        <Button className={cl("start")} variant="dangerSecondary" disabled={!overrides} onClick={() => updateGuild(guildId, { overrides: undefined })}>
                            Use global settings
                        </Button>
                    </>
                )}
            </>
        );
    }

    return <div className={cl("page")}>{renderPage()}</div>;
}
