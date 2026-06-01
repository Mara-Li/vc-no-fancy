/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Devs } from "@utils/constants";
import definePlugin from "@utils/types";
import { Channel } from "@vencord/discord-types";

import { settings } from "./utils/settings";
import {
	cleanChannelName as cleanChannelNameImpl,
	onChannelSettingsClose,
	onChannelSettingsInit,
} from "./utils/uniformize";

export default definePlugin({
	name: "No Fancy Channel",
	authors: [Devs.AutumnVN, { name: "Mara-Li", id: 189390243676422144n }],
	settings,
	description: "Normalize channel name to remove fancy Unicode characters, allowing to search for them in autocomplete and search. Based on CleanChannelName.",
	tags: ["Appearance", "Customisation", "Chat", "Servers"],
	patches: [
		{
			find: "loadAllGuildAndPrivateChannelsFromDisk(){",
			replacement: {
				match: /(?<=getChannel\(\i\)\{if\(null!=\i\)return )\i\(\i\)/,
				replace: "$self.cleanChannelName($&)",
			},
		},
	],

	flux: {
		CHANNEL_SETTINGS_INIT({ channelId }: { channelId: string; }) {
			onChannelSettingsInit(channelId);
		},
		CHANNEL_SETTINGS_CLOSE() {
			onChannelSettingsClose();
		},
	},

	cleanChannelName(channel?: Channel) {
		return cleanChannelNameImpl(channel);
	},
});
