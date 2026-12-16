# No Fancy

A plugin for [Equicord 2 (Phoenix)](https://github.com/Equicord/Equicord-2) that normalizes fancy Unicode characters in channel names.

> [!NOTE]
> This is the `phoenix` branch. The plugin for the Equicord/Vencord web client is on the `main` branch.

Plugins are bundled in the loader, so you need to build Equicord 2:
- Clone Equicord 2 and `cd` into it
- `git clone -b phoenix https://github.com/Mara-Li/vc-no-fancy plugins/channelPolish`
- `pnpm --dir plugins run bundle`
- `cargo build --release`

With a loader built with the `dev` feature, you can also copy `dist/plugins/channelPolish.js` in the `plugins` folder of the Equicord folder instead of rebuilding.

Settings from the Equicord version (`Channel Polish`) are migrated.

## Overview

Discord allows the use of stylized Unicode characters (𝑳𝒊𝒌𝒆 𝑻𝒉𝒊𝒔) in channel names.
While visually appealing, these characters can cause issues with:

* Channel search
* Autocomplete (`#channel`)
* Disambiguation lists
* Thread listings
* General usability

**No Fancy** automatically converts these characters into standard ASCII equivalents, ensuring consistent behavior across all Discord search systems.

Example:
`𝑳𝒊𝒌𝒆-𝑻𝒉𝒊𝒔` → `Like-this`

### Example

|Description|Before|After|
|-|-|-|
|Channel list|![Before](https://i.imgur.com/ypGcBhw.png)|![After](https://i.imgur.com/aBYIj1s.png)|
|Mention|![Before](https://i.imgur.com/6UsiMGA.png)|![After](https://i.imgur.com/jaL0PqV.png)|
|Quick switcher|![Before (trolling version)](https://i.imgur.com/OYv9Ye2.png) ![Before (copy pasted name)](https://i.imgur.com/zp9GcKO.png)|![After](https://i.imgur.com/BY9Ezo4.png)|

## Why This Matters

Many Discord users and servers use stylized Unicode for aesthetic purposes.
However, these characters can break:
* Search relevance
* Channel filtering
* Fuzzy matching
* Autocomplete navigation

This plugin restores predictable behavior without forcing users to rename their channels.

## Options
Each text channels have multiple option:
- No fancy unicode: Remove fancy unicode (true by default)
- Remove hyphen (useful for channel text, not for categories or thread but...) and replace with space
- Title case : The **first** word (only!) will have a uppercase. Ex: "hello world" -> "Hello world"
- Capitalize : **Each** words of a sentence will be uppercase. Ex: "hello world" -> "Hello Word"

- Kept characters : Characters to keep when removing fancy unicode, separated by commas (ex: `・,┃`). Empty by default.

There is a global list on the first settings page. A channel type with its own list uses it **instead of** the global one; a channel type with an empty list uses the global one.

### Per server

In the plugin settings, open **Per server settings** and pick a server to change every option (kept characters included) for this server only.

You can also right click on a server (or click its name) and open **Channel Polish** to:
- Disable the plugin on this server
- Override the options of each channel type for this server
- Reset the server to the global options

## Limitations on Phoenix

Phoenix has no Flux stores to patch, so the names are rewritten in the gateway events (`READY`, `GUILD_CREATE`, `CHANNEL_*`, `THREAD_*`) before Phoenix sees them, like CleanChannelName does:
- A change of settings applies to channels received after a restart (a **Restart** button is in the settings).
- Phoenix may keep the polished names in its cache until Discord sends the channels again.
- The polished name is shown while editing a channel. If you save it without changing the name, the original name is sent to Discord.
- Context menus and the edit protection are Windows only for now (Phoenix limitation).

## Compatibility

The plugin is not compatible with:
- CleanChannelName (ofc)
- FrequentQuickSwitcher (dunno why, but the searching is broken)

## Credits

* Plugin author: **Mara-Li**, **AutumnVN**
* Vencord contributors & community

## License

This plugin is released under the **GPL-3.0-or-later** license, consistent with Vencord’s licensing terms.
