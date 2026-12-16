/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { getTransformsForChannelType, isGuildDisabled, settings } from "./settings";

const FANCY_MAP: Record<string, string> = {};

function registerRange(start: number, end: number, asciiStart: number) {
    for (let i = 0; i <= end - start; i++) {
        FANCY_MAP[String.fromCodePoint(start + i)] = String.fromCodePoint(asciiStart + i);
    }
}

function registerMap(map: Record<string, string>) {
    for (const key in map) {
        FANCY_MAP[key] = map[key];
    }
}

registerRange(0x1D400, 0x1D419, 0x41);
registerRange(0x1D41A, 0x1D433, 0x61);
registerRange(0x1D434, 0x1D44D, 0x41);
registerRange(0x1D44E, 0x1D467, 0x61);
registerRange(0x1D468, 0x1D481, 0x41);
registerRange(0x1D482, 0x1D49B, 0x61);
registerMap({
    "𝒜": "A", "𝒞": "C", "𝒟": "D", "𝒢": "G", "𝒥": "J", "𝒦": "K", "𝒩": "N", "𝒪": "O",
    "𝒫": "P", "𝒬": "Q", "𝒮": "S", "𝒯": "T", "𝒰": "U", "𝒱": "V", "𝒲": "W", "𝒳": "X", "𝒴": "Y",
    "𝒶": "a", "𝒷": "b", "𝒸": "c", "𝒹": "d", "𝒻": "f", "𝒽": "h", "𝒾": "i", "𝒿": "j",
    "𝓀": "k", "𝓁": "l", "𝓂": "m", "𝓃": "n", "𝓅": "p", "𝓆": "q", "𝓇": "r", "𝓈": "s",
    "𝓉": "t", "𝓊": "u", "𝓋": "v", "𝓌": "w", "𝓍": "x", "𝓎": "y", "𝓏": "z",
});
registerRange(0x1D4D0, 0x1D4E9, 0x41);
registerRange(0x1D4EA, 0x1D503, 0x61);
registerRange(0x1D504, 0x1D51D, 0x41);
registerRange(0x1D51E, 0x1D537, 0x61);
registerRange(0x1D56C, 0x1D585, 0x41);
registerRange(0x1D586, 0x1D59F, 0x61);
registerRange(0x1D538, 0x1D551, 0x41);
registerMap({
    "𝕒": "a", "𝕓": "b", "𝕔": "c", "𝕕": "d", "𝕖": "e", "𝕗": "f", "𝕘": "g", "𝕙": "h",
    "𝕚": "i", "𝕛": "j", "𝕜": "k", "𝕝": "l", "𝕞": "m", "𝕟": "n", "𝕠": "o", "𝕡": "p",
    "𝕢": "q", "𝕣": "r", "𝕤": "s", "𝕥": "t", "𝕦": "u", "𝕧": "v", "𝕨": "w", "𝕩": "x",
    "𝕪": "y", "𝕫": "z",
});
registerRange(0x1D5A0, 0x1D5B9, 0x41);
registerRange(0x1D5BA, 0x1D5D3, 0x61);
registerRange(0x1D5D4, 0x1D5ED, 0x41);
registerRange(0x1D5EE, 0x1D607, 0x61);
registerRange(0x1D608, 0x1D621, 0x41);
registerRange(0x1D622, 0x1D63B, 0x61);
registerRange(0x1D63C, 0x1D655, 0x41);
registerRange(0x1D656, 0x1D66F, 0x61);
registerRange(0x1D670, 0x1D689, 0x41);
registerRange(0x1D68A, 0x1D6A3, 0x61);
registerRange(0xFF21, 0xFF3A, 0x41);
registerRange(0xFF41, 0xFF5A, 0x61);
registerMap({
    "ᴀ": "a", "ʙ": "b", "ᴄ": "c", "ᴅ": "d", "ᴇ": "e", "ғ": "f", "ɢ": "g", "ʜ": "h",
    "ɪ": "i", "ᴊ": "j", "ᴋ": "k", "ʟ": "l", "ᴍ": "m", "ɴ": "n", "ᴏ": "o", "ᴘ": "p",
    "ǫ": "q", "ʀ": "r", "ꜱ": "s", "ᴛ": "t", "ᴜ": "u", "ᴠ": "v", "ᴡ": "w", "ʏ": "y", "ᴢ": "z",
    "ꜰ": "f",
});
registerMap({
    "ⓐ": "a", "ⓑ": "b", "ⓒ": "c", "ⓓ": "d", "ⓔ": "e", "ⓕ": "f", "ⓖ": "g", "ⓗ": "h",
    "ⓘ": "i", "ⓙ": "j", "ⓚ": "k", "ⓛ": "l", "ⓜ": "m", "ⓝ": "n", "ⓞ": "o", "ⓟ": "p",
    "ⓠ": "q", "ⓡ": "r", "ⓢ": "s", "ⓣ": "t", "ⓤ": "u", "ⓥ": "v", "ⓦ": "w", "ⓧ": "x",
    "ⓨ": "y", "ⓩ": "z",
    "Ⓐ": "A", "Ⓑ": "B", "Ⓒ": "C", "Ⓓ": "D", "Ⓔ": "E", "Ⓕ": "F", "Ⓖ": "G", "Ⓗ": "H",
    "Ⓘ": "I", "Ⓙ": "J", "Ⓚ": "K", "Ⓛ": "L", "Ⓜ": "M", "Ⓝ": "N", "Ⓞ": "O", "Ⓟ": "P",
    "Ⓠ": "Q", "Ⓡ": "R", "Ⓢ": "S", "Ⓣ": "T", "Ⓤ": "U", "Ⓥ": "V", "Ⓦ": "W", "Ⓧ": "X",
    "Ⓨ": "Y", "Ⓩ": "Z",
});

function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function decodeFancy(value: string): string {
    let out = "";
    for (const ch of value) {
        out += FANCY_MAP[ch] ?? ch;
    }
    return out;
}

function isEmojiRelated(cp: number): boolean {
    if (cp >= 0xFE00 && cp <= 0xFE0F) return true;
    if (cp >= 0xE0000 && cp <= 0xE01FF) return true;
    if (cp === 0x200D) return true;
    if (cp >= 0x1F3FB && cp <= 0x1F3FF) return true;
    if (cp >= 0x1F000 && cp <= 0x1FFFF) return true;
    if (cp >= 0x2600 && cp <= 0x27BF) return true;
    if (cp >= 0x2300 && cp <= 0x23FF) return true;
    if (cp >= 0x25A0 && cp <= 0x25FF) return true;
    if (cp >= 0x2B00 && cp <= 0x2BFF) return true;
    if (cp >= 0x3000 && cp <= 0x303F) return true;
    if (cp >= 0x2000 && cp <= 0x206F) return true;
    if (cp === 0x00A9 || cp === 0x00AE) return true;
    if (cp === 0x2122) return true;
    return false;
}

function filterFancy(value: string): string {
    // Removed before NFKC, which would turn them into regular punctuation (︙ into three dots)
    const normalized = decodeFancy(value.replace(/[⁞︐-︙︰-﹏]/g, "").normalize("NFKC"));
    let filtered = "";

    for (const ch of normalized) {
        const cp = ch.codePointAt(0);
        if (cp == null) continue;
        if (cp <= 0x024F || (cp >= 0x20A0 && cp <= 0x20CF) || isEmojiRelated(cp)) {
            filtered += ch;
        }
    }

    return filtered;
}

function uniformizeFancy(value: string, keptCharacters: string): string {
    const kept = keptCharacters.split(",").map(c => c.trim()).filter(Boolean);
    if (!kept.length) return filterFancy(value) || value;

    const parts = value.split(new RegExp(`(${kept.map(escapeRegExp).join("|")})`));
    return parts.map((part, i) => i % 2 ? part : filterFancy(part)).join("") || value;
}

function toTitleCase(value: string): string {
    if (!value) return value;
    const lower = value.toLowerCase();
    const idx = lower.search(/\p{L}/u);
    if (idx === -1) return lower;
    return lower.slice(0, idx) + lower[idx].toUpperCase() + lower.slice(idx + 1);
}

function capitalize(value: string): string {
    if (!value) return value;
    return value.toLowerCase().replace(
        /(?<=^\P{L}*)\p{L}|(?<=[\s\-・┃])\p{L}/gu,
        (char: string) => char.toUpperCase(),
    );
}

export function transformChannelName(name: string, type: number, guildId?: string): string {
    const transforms = getTransformsForChannelType(type, guildId);
    let next = name;

    if (transforms.noFancy) {
        next = uniformizeFancy(next, transforms.keptCharacters || settings.store.keptCharacters);
    }

    if (transforms.replaceHyphen) {
        next = next.replace(/-/g, " ");
    }

    next = next.replace(/\s+/g, " ").trim();

    if (transforms.toTitle) {
        next = toTitleCase(next);
    } else if (transforms.capitalize) {
        next = capitalize(next);
    }

    return next || name;
}

// Original names of the channels we renamed, to send them back when a channel is edited
const originals = new Map<string, { original: string; polished: string; }>();

export function polishChannel(channel: any, guildId?: string): boolean {
    if (!channel || typeof channel.id !== "string" || typeof channel.name !== "string" || !channel.name) return false;

    const channelGuildId: string | undefined = channel.guild_id ?? guildId;
    const polished = isGuildDisabled(channelGuildId)
        ? channel.name
        : transformChannelName(channel.name, Number(channel.type) || 0, channelGuildId);

    if (polished === channel.name) {
        originals.delete(channel.id);
        return false;
    }

    originals.set(channel.id, { original: channel.name, polished });
    channel.name = polished;
    return true;
}

export function polishChannels(channels: unknown, guildId?: string): boolean {
    if (!Array.isArray(channels)) return false;

    let changed = false;
    for (const channel of channels) {
        if (polishChannel(channel, guildId)) changed = true;
    }
    return changed;
}

export function getOriginalName(channelId: string, name: string): string | undefined {
    const entry = originals.get(channelId);
    return entry?.polished === name ? entry.original : undefined;
}

export function clearOriginalNames() {
    originals.clear();
}
