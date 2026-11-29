# No Fancy

A Vencord/Equicord userplugin that normalizes fancy Unicode characters in channel names and search queries.

Follow [install userplugins](https://docs.equicord.org/plugins) to use.

Also you can use [two python script i wrote to quickly update userplugins & build Equicord](https://gist.github.com/Mara-Li/e1d902e9141943a712bb0428f00d9374)

tldr:
- Clone Equicord/Vencord
- `cd` into it
- `git clone https://github.com/Mara-Li/vc-no-fancy src/userplugins/vc-no-fancy`
- `pnpm build`
- `pnpm inject` <- not needed if you use equibop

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

## Compatibility

The plugin is not compatible with:
- CleanChannelName (ofc)
- FrequentQuickSwitcher (dunno why, but the searching is broken)

## Credits

* Plugin author: **Mara-Li**, **AutumnVN**
* Vencord contributors & community

## License

This plugin is released under the **GPL-3.0-or-later** license, consistent with Vencord’s licensing terms.
