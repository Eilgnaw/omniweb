---
sidebar_position: 2
---

# Documentation map

If this is your first time, start with [Build your first widget](./first-widget.md). Once you know the editor, use this page to jump straight to an answer by goal.

## Common syntax

```text
${name}          plain value
${user.name}     object field
${list[0]}       array item
${rows[row]}     a container's loop data source
```

## Common JavaScript

```js
const data = await new Request("https://2f0.cn/api/omni").fetchJSON()

Config.set("count", 1)
const count = Config.get("count", 0)

const city = Setting.string("city") || "Beijing"

setUpdateFreq(30)
console.log(data)
```

## Widget surfaces

| Location | Types | Good for |
| --- | --- | --- |
| Home Screen | Small / Medium / Large | Weather, photos, schedules, and dashboards |
| Lock Screen | Circular / Rectangular / Inline | Short status, numbers, and progress |
| Control Center | Button / Toggle | Triggering an action or changing a state |
| Dynamic Island and Lock Screen | Live Activity | Ongoing progress such as sports, timers, or deliveries |

## Find a component by goal

| Goal | Component |
| --- | --- |
| Display text or a JavaScript result | [Text](../components/text.md) |
| Display a photo, network image, or local image | [Image](../components/image.md) |
| Display an SF Symbol | [Icon](../components/icon.md) |
| Display a date, relative time, or countdown | [Date](../components/date.md) |
| Build a background, capsule, or simple progress bar | [Shape](../components/shape.md) |
| Run JavaScript after a tap | [Button](../components/button.md) |
| Arrange horizontal, vertical, layered, or rich text content | [Stack](../components/stack.md) |
| Push adjacent content apart or add a separator | [Spacer](../components/spacer.md) / [Divider](../components/divider.md) |
| Wrap content into a fixed number of columns | [Grid](../components/grid.md) |
| Repeat one layout for an array | [Loop](../components/loop.md) |
| Show system-style progress | [Gauge](../components/gauge.md) |
| Draw charts, paths, or complex graphics | [Canvas](../components/canvas.md) |
| Add blending, blur, or scale effects | [Visual effects](../components/visual-effects.md) |

## Find an API by goal

| Goal | Documentation |
| --- | --- |
| Make an HTTP request | [Network requests](../api/network.md) |
| Save state or read user settings | [Config and settings](../api/config.md) |
| Control refreshes or Live Activities | [Refresh and Live Activities](../api/control.md) |
| Read the current widget or open a URL | [Widget information](../api/widget.md) |
| Inspect debug output | [Console](../api/console.md) |
| Read device, screen, battery, or network status | [Device information](../api/device.md) |
| Get coordinates and addresses | [Location](../api/location.md) |
| Read weather data | [Weather](../api/weather.md) |
| Read calendars or calculate lunar dates | [Calendar](../api/calendar.md) |
| Read health data | [Health](../api/health.md) |
| Read or control Apple Music | [Apple Music](../api/music.md) |
| Read and write local or iCloud files | [File Manager](../api/fileManager.md) |
| Calculate and format dates | [Date and time](../api/date.md) |
| Extract content from webpage HTML | [HTML parsing](../api/html.md) |
| Present alerts, sharing, or webpages in the main app | [Main app interfaces](../api/ui.md) |

## Sharing and troubleshooting

| Goal | Documentation |
| --- | --- |
| Export, add author details, and restrict editing or resharing | [Sharing and editing permissions](./protected-sharing.md) |
| Fix data that isn't showing | [Placeholder syntax](./placeholder.md) |
| Check how far the code ran | [Console](../api/console.md) |
| Review recent changes | [Changelog](../changelog.md) |
