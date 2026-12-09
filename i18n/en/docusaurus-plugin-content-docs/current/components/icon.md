---
sidebar_position: 3
---

# Icon

Use Icon to display Apple's SF Symbols or the bundled Typicons, Captain Icon, Font Awesome Free, Material Icons, and Ionicons libraries. The icons ship with the app and work offline in Home Screen widgets, Lock Screen widgets, and Live Activities.

## Quick start

1. Add **icon**.
2. Open the icon picker and tap the library name in the center of the navigation bar to switch libraries, then search or browse within it.
3. Tap an icon to update the preview, or enter its complete icon ID in Content.

| Content | Result |
| --- | --- |
| `sun.max` | Sun symbol |
| `cloud.rain` | Rain cloud symbol |
| `heart.fill` | System filled heart |
| `fa-regular:heart` | Font Awesome Free outlined heart |
| `ionicons:heart-outline` | Ionicons outlined heart |
| `${icon}` | Chosen by JavaScript |

The picker supports names and keywords, style filters, and recently used icons within each library. Editing an existing icon opens its library. The information button at the top left shows the current library’s sources and licenses. You can also look up system symbol names on Apple's website. [Apple SF Symbols](https://developer.apple.com/sf-symbols/)

## Bundled icon libraries

| Library | Content example | Coverage |
| --- | --- | --- |
| SF Symbols | `sf:heart.fill` or `heart.fill` | Symbols available on the current system |
| Typicons | `typicons:anchor` | All icons in the bundled release |
| Captain Icon | `captain:001` | Original numeric IDs, searchable by names and keywords |
| Font Awesome Free | `fa-solid:house`, `fa-regular:heart`, `fa-brands:github` | Free Solid, Regular, and Brands |
| Material Icons | `material-baseline:home` | Classic Filled/baseline style |
| Ionicons | `ionicons:heart`, `ionicons:heart-outline`, `ionicons:heart-sharp` | Filled, Outline, Sharp, and available Logo icons |

Choose the corresponding icon to change its style. Available styles vary by library, and the picker shows the styles each library actually supplies. Control Center buttons and toggles use SF Symbols.

Third-party icons support size, foreground color, gradients, rotation, opacity, and shadows. They scale proportionally and use their library's original outlines and stroke widths. System weight, hierarchical, palette, and multicolor settings appear for SF Symbols.

## Common properties

| Property | What it does |
| --- | --- |
| Content | An icon ID, system symbol name, or `${icon}` |
| Size | Icon size, with placeholder support |
| Color | Solid or gradient color |
| Weight | An SF Symbols weight from `ultraLight` through `black`; placeholders are supported |
| Rendering mode | SF Symbols monochrome, hierarchical, palette, or built-in multicolor design |
| Palette colors | Foreground, secondary, and tertiary colors used by Palette mode |
| Opacity | From `0` to `1` |
| Rotation / Offset | Changes the angle and position |
| Blend Mode | Mixes the icon with content below it; see [Visual effects](./visual-effects.md#blend-mode) |

## Switch icons dynamically

```js
this.icon = "ionicons:heart-outline"
```

Set the Icon content to `${icon}` to return a complete ID from JavaScript. The same variable can switch libraries. Existing system names such as `sun.max` continue to work.

An invalid name or an icon unavailable in the current app shows a question-mark placeholder while preserving the original content. Choose another icon or update the app. Export, import, and history restoration preserve icon IDs.

## Find icons through MCP

1. Call `list_icon_libraries` for available library IDs and styles.
2. Call `search_icons` with `library`, `query`, and an optional `style`. Continue pagination using `nextCursor`.
3. Call `get_icon` for an icon's details and supported properties. Set `includePreview` to request a preview.
4. Use the returned `id` as the icon element's `value` in the existing widget creation or editing tools.

For example, pass these arguments to `search_icons`.

```json
{"library":"fontawesome","query":"heart","style":"regular","limit":20}
```

Save `fa-regular:heart` directly as Icon content. Search results and the picker share the icon catalog. Restart from the first page when query conditions change. Invalid static IDs and unsupported properties return diagnostics.

## Symbol weight

Weight uses the system SF Symbols weights. Supported values, from lightest to heaviest, are:

```text
ultraLight / thin / light / regular / medium
semibold / bold / heavy / black
```

The default is `regular`. Weight supports placeholders. For example:

```js
this.symbolWeight = "bold"
```

Set Weight to `${symbolWeight}`. Unsupported values fall back to `regular`.

## Multicolor system symbols

Icon supports four SF Symbols rendering modes:

| Mode | Color source |
| --- | --- |
| `monochrome` | Uses the foreground color or gradient |
| `hierarchical` | Builds different emphasis levels from the foreground color |
| `palette` | Uses the foreground, secondary, and tertiary colors; the SF Symbol decides how many layers it uses |
| `multicolor` | Uses the SF Symbol's built-in system colors |

The rendering mode and palette colors all support placeholders. For example:

```js
this.symbolMode = "palette"
this.secondaryColor = "FF9500"
this.tertiaryColor = "34C759"
```

Set Rendering Mode to `${symbolMode}`, then use `${secondaryColor}` and `${tertiaryColor}` in the manual inputs for Secondary Color and Tertiary Color.

Not every SF Symbol has several color layers. If `multicolor` still looks monochrome, that symbol usually doesn't include a built-in multicolor design; use `palette` when you need custom colors.

## Example: show a weather symbol

```js
const weather = await Weather.current()
this.icon = weather.symbolName
```

Set the Icon content to `${icon}`. The `symbolName` from WeatherKit can be used directly.

:::tip Lock Screen widgets
Circular, rectangular, and inline Lock Screen widgets usually render in one color. Prefer a clear SF Symbol that doesn't depend on several colors to convey meaning.
:::
