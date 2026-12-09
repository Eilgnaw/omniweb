---
sidebar_position: 5
---

# 设备信息

`Device` 是只读全局对象，不需要 `await`。可以根据设备类型、语言、屏幕、API 版本、电量和存储空间调整卡片内容。

## 字段

```js
console.log(Device.model)
console.log(Device.locale)
console.log(Device.screenWidth, Device.screenHeight)
```

| 字段 | 内容 |
| --- | --- |
| `model` | 设备型号 |
| `brand` | 品牌，例如 `HUAWEI` |
| `osVersion` | 系统完整版本 |
| `deviceType` | `phone`、`tablet`、`2in1`、`wearable` 等 |
| `sdkApiVersion` | API Level |
| `locale` | 语言地区，例如 `zh-Hans-CN` |
| `screenWidth` / `screenHeight` | 屏幕像素尺寸 |
| `densityDPI` | 屏幕 DPI |

## 根据设备调整布局

```js
let columns = Device.deviceType === "tablet" ? 4 : 2
```

把网格的“列数 / 行数”设为 `${columns}`。

## 根据语言切换内容

```js
let greeting = Device.locale.startsWith("zh") ? "你好" : "Hello"
```

## 按 API 版本准备回退

```js
let supportsAdvancedGauge = Device.sdkApiVersion >= 23
```

某些设备或模拟器可能无法提供全部字段，字符串会是 `""`，数字会是 `0`。使用前准备默认值：

```js
let dpi = Device.densityDPI || 320
```

## 电量信息

```js
const battery = Device.battery()

let batteryText = `${battery.percent}%`
let isCharging = battery.state === "charging"
let batteryLevel = battery.level
```

`batteryLevel` 可以绑定到仪表的“当前值”；仪表“最小值”设为 `0`，“最大值”设为 `1`。

| 字段 | 内容 |
| --- | --- |
| `state` | `unknown`、`charging`、`full` 或 `unplugged` |
| `level` | `0` 到 `1` 的小数 |
| `percent` | `0` 到 `100` 的电量百分比 |
| `pluggedType` | `none`、`ac`、`usb` 或 `wireless` |
| `capacityLevel` | `unknown`、`full`、`high`、`normal`、`low`、`warning`、`critical` 或 `shutdown` |
| `health` | `unknown`、`good`、`overheat`、`overvoltage`、`cold` 或 `dead` |
| `temperature` | 电池温度，单位为摄氏度 |
| `voltage` | 电池电压，单位为微伏 |
| `current` | 当前电流，单位为毫安；设备可能返回负值 |
| `technology` | 电池技术名称；无法提供时为 `""` |
| `isPresent` | 设备是否存在或支持电池 |

电量是本次 JavaScript 运行开始时的快照。卡片刷新或重新运行代码后才会读取新值，不会在一次运行中持续变化。获取电量不需要额外授权。

某些设备或模拟器可能无法提供完整的电池信息。此时状态字段使用 `unknown` 或 `none`，字符串为 `""`，数字为 `0`。

## 存储空间

```js
const totalBytes = Device.totalDiskSpace()
const freeBytes = Device.freeDiskSpace()

let usedBytes = Math.max(0, totalBytes - freeBytes)
let freeGB = (freeBytes / 1024 / 1024 / 1024).toFixed(1)
```

| 方法 | 返回内容 |
| --- | --- |
| `Device.totalDiskSpace()` | 设备内置存储总容量，单位为 Byte |
| `Device.freeDiskSpace()` | 设备内置存储当前可用容量，单位为 Byte |

两个方法同步返回 `number`，不需要 `await`。读取失败时返回 `0`，计算比例前应先判断总容量是否大于 `0`。

存储容量是本次 JavaScript 运行开始时的快照。卡片刷新或重新运行代码后才会读取新值，同一次运行中不会持续变化。获取存储容量不需要额外授权。

模拟器返回模拟器虚拟磁盘的容量，不代表开发电脑的磁盘容量。返回值不包含外置 U 盘、SD 卡或云存储。

## 速查

```js
Device.model
Device.brand
Device.osVersion
Device.deviceType
Device.sdkApiVersion
Device.locale
Device.screenWidth
Device.screenHeight
Device.densityDPI
Device.battery()
Device.totalDiskSpace()
Device.freeDiskSpace()
```
