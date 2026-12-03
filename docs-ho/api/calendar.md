---
sidebar_position: 7.5
---

# 日历日程

`Calendar` 可以读取已授权的系统日历账户和日程，适合制作今日日程、近期安排和带提醒的事件卡片。首次使用需要在编辑器中授权读取日历；桌面卡片无法直接弹出授权窗口。

## 获取近期日程

```js
const events = await Calendar.getEvents()

let nextTitle = events.length > 0 ? events[0].title : "暂无日程"
let nextTime = events.length > 0
  ? new Date(events[0].startTime).toLocaleString()
  : ""
```

默认查询今天 `00:00` 起 7 天内的日程，重复日程会展开为这段时间内的实际日程实例，结果按开始时间排序。

## 指定查询范围

```js
const start = Date.now()
const end = start + 30 * 24 * 60 * 60 * 1000

const events = await Calendar.getEvents({
  startTime: start,
  endTime: end,
  limit: 100,
  includeAllDay: true,
  onlyWithReminder: false,
  deduplicate: true
})
```

| 参数 | 默认 | 内容 |
| --- | --- | --- |
| `startTime` | 今天 `00:00` | 查询开始时间，JavaScript 毫秒时间戳 |
| `endTime` | 开始时间后 7 天 | 查询结束时间，JavaScript 毫秒时间戳 |
| `calendarId` | 全部日历 | 只查询指定 ID 的日历账户 |
| `calendarIds` | 全部日历 | 只查询指定 ID 数组中的日历账户 |
| `limit` | `50` | 最多返回数量，最大 `200` |
| `includeAllDay` | `true` | 是否包含全天日程 |
| `onlyWithReminder` | `false` | 是否只返回设置了提醒时间的日程 |
| `deduplicate` | `true` | 是否合并不同日历账户返回的同一事件实例 |

`calendarId` 和 `calendarIds` 不能同时使用。指定不存在或当前无权读取的 ID 时会抛出错误；传入空的 `calendarIds` 数组会返回空结果。

单次查询范围最长为 366 天。默认会根据事件标识、实例时间和可见内容合并重复结果；如果需要分别处理每个日历账户中的副本，可设置 `deduplicate: false`。

## 查询指定日历

先读取账户并选择目标日历，再用它的 `id` 查询事件：

```js
const calendars = await Calendar.getCalendars()
const target = calendars.find(item => item.displayName === "Suggested holidays")

const events = target
  ? await Calendar.getEvents({ calendarId: target.id })
  : []
```

需要合并几个指定日历时使用 `calendarIds`：

```js
const events = await Calendar.getEvents({
  calendarIds: [12, 18]
})
```

## 日程字段

| 字段 | 内容 |
| --- | --- |
| `id` | 日程 ID |
| `calendarId` / `calendarName` | 所属日历 ID / 名称 |
| `calendarType` / `calendarColor` | 日历类型 / 颜色 |
| `title` | 标题 |
| `startTime` / `endTime` | 当前实例的开始 / 结束时间戳 |
| `isAllDay` | 是否为全天日程 |
| `description` | 说明 |
| `timeZone` | 时区 |
| `location` | 地点名称 |
| `longitude` / `latitude` | 地点经纬度，未提供时为 `0` |
| `reminderTime` | 提前提醒分钟数组，例如 `[5, 30]` |
| `identifier` | 日程唯一标识，系统未提供时为空字符串 |
| `isLunar` | 是否为农历日程 |

## 获取日历账户

```js
const calendars = await Calendar.getCalendars()
```

每一项包含：

| 字段 | 内容 |
| --- | --- |
| `id` | 日历 ID |
| `name` / `displayName` | 日历账户名称 / 显示名称 |
| `type` | 日历类型 |
| `color` | 日历颜色 |
| `enableReminder` | 该日历是否启用提醒 |

## 示例：只显示带提醒的日程

```js
let rows = []

try {
  const events = await Calendar.getEvents({
    onlyWithReminder: true,
    limit: 10
  })

  rows = events.map(event => ({
    title: event.title || "未命名日程",
    time: new Date(event.startTime).toLocaleString(),
    calendar: event.calendarName
  }))
} catch (error) {
  console.error("读取日历失败：", error)
}
```

## 速查

```js
Calendar.getCalendars()       // Promise<object[]>
Calendar.getEvents(options?)  // Promise<object[]>
```

:::warning
首次使用请先在编辑器中运行一次调用并完成日历授权。若用户拒绝或撤销权限，卡片刷新时读取会失败。`Calendar` 读取的是系统日历日程，不包含独立“提醒事项/待办”应用的数据。
:::
