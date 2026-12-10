---
sidebar_position: 8
---

# Sharing, author info, and editing permissions

When you export a widget, you can include author details and a widget description. Turn on Share Protection when you need to limit editing, duplication, or resharing.

## Add information when exporting

The export sheet supports:

- Author name
- Website or social link
- Author bio
- Widget description

Author details are attribution, not verified identity. After filling them in, tap Export and choose Save to Files, AirDrop, or another app from the iOS share sheet.

:::warning The preview and attribution remain public
Even with Share Protection enabled, recipients can see the widget preview, author details, description, and permission summary before importing. Don't put account details, addresses, tokens, or other sensitive information in the preview or description.
:::

## View and manage an imported widget

Tapping a widget on Home opens its information page first. The page shows:

- Widget preview, type, description, and last update time
- Author name, bio, and website link
- Whether the widget came from protected sharing
- Editing, code access, duplication, and re-export permissions

The information page provides actions such as Edit, Duplicate, Export, Rename, and Delete. Protected widgets show a blue lock badge in both the Home list and grid.

If the author denied component editing or it still requires a password, tapping Edit opens a read-only preview. The recipient can still fill in user settings such as a city, color, or account when the author provided them. After unlocking, open the widget again to use the full editor.

Widgets imported from Files, the Share Extension, or Discover open the same information page first. Review the author, description, and permissions before continuing.

## Unprotected sharing

Share Protection is off by default. Use ordinary sharing when moving widgets between your own devices or sharing a widget that others may freely modify:

- Export doesn't require internet access.
- The recipient can edit, duplicate, and re-export.
- Author details travel with the shared file.
- The app asks the recipient to update when the format isn't compatible.

## Protected sharing

When Share Protection is on, you can configure these permissions separately:

| Permission | What it controls |
| --- | --- |
| Author info | Changing the author name, link, and bio |
| Component editing | Changing layout, component properties, resources, and the widget description |
| View and edit code | Viewing or changing JavaScript and layout source |
| Duplicate widget | Making another copy inside the app |
| Re-export | Creating a new share file |

Each permission can be Allow, Password, or Deny. One password unlocks every password-protected permission in that share package. Source code isn't shown until code access is granted.

When a protected widget is re-exported, permissions that were set to Password become Deny in the exported copy so the original password doesn't keep spreading. The original widget's permissions and unlock state don't change, and installation limits remain in place.

Duplicating a widget inside the app preserves its permissions. Runtime settings, local renaming, and deletion always remain available even when the author locks the layout or code.

The local MCP service follows the same permissions. Without the required access, it can't read protected source, change the layout, or run code using that widget.

## Network and authorization limits

:::warning The first import requires internet access
The first import of a protected share needs an internet connection for file validation and authorization. After a successful import, the widget can run offline. Permissions already unlocked with a password also remain available offline in the current app installation.
:::

The author can limit how many app installations may receive authorization:

- Re-importing in the same app installation doesn't consume another slot.
- Reinstalling the app or moving to another device usually counts as a new installation.
- After the limit is reached, new installations can't perform their first import. Previously authorized installations keep working.

This is a count of app installations, not a guaranteed count of unique physical devices.

## Security boundary

Share Protection limits editing, duplication, and resharing through the normal import flow, and protects the layout, resources, and source inside the shared file. It can't prove the author's real-world identity or guarantee protection against jailbroken devices, runtime analysis, or extraction by an already authorized recipient.

Revoking a shared file blocks new imports and unlocks. It can't remotely take back widgets that were already authorized for offline use.
