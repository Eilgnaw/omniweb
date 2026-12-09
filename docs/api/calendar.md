---
sidebar_position: 9
---

# 日历

`Calendar` 可以读取系统日历、事件和来源信息，也可以计算农历和日期差。新版读取接口直接返回 JavaScript 对象；旧版字符串接口仍然保留。

| 目标 | 使用 |
| --- | --- |
| 请求日历权限 | `Calendar.requestAccess()` |
| 读取日历事件 | `Calendar.events()` |
| 列出日历与来源 | `Calendar.calendars()` |
| 检查权限状态 | `Calendar.authorizationStatus()` |
| 显示今天的农历 | `Calendar.lunarDate()` |
| 做生日或节日倒计时 | `daysUntilSolar()` / `daysUntilLunar()` |
| 计算两个日期相差几天 | `daysBetween()` / `daysFromNow()` |

## 权限

新版读取接口不会自动弹出权限框。请先在主 App 的编辑器中显式请求一次“完整访问”：

```js
const status = Calendar.authorizationStatus()
if (status !== "fullAccess") {
  const granted = await Calendar.requestAccess()
  if (!granted) {
    console.error("未获得日历完整访问权限")
    return
  }
}
```

`authorizationStatus()` 可能返回 `notDetermined`、`restricted`、`denied`、`writeOnly`、`fullAccess` 或用于兼容未来系统状态的 `unknown`。

:::warning 小组件不能首次申请权限
小组件后台刷新不能显示系统权限框。请先在主 App 中调用 `requestAccess()`；`events()` 和 `calendars()` 在未获得完整访问时会直接 reject，不会自动申请权限。
:::

## 列出日历与来源

```js
const calendars = await Calendar.calendars()
const work = calendars.find(item => item.title === "工作")
console.log(work.calendarIdentifier, work.source.title)
```

每个日历对象包含：

| 字段 | 内容 |
| --- | --- |
| `calendarIdentifier` | EventKit 日历标识符 |
| `title` | 日历名称 |
| `type` | `EKCalendarType` 数值 |
| `allowsContentModifications` | 是否允许增删改内容 |
| `isSubscribed` / `isImmutable` | 是否为订阅日历 / 不可修改日历 |
| `cgColor` | 十六进制颜色字符串 |
| `supportedEventAvailabilities` | 支持的忙闲状态位掩码 |
| `allowedEntityTypes` | 支持的 EventKit 实体位掩码 |
| `source` | 所属账户来源，包含 `sourceIdentifier`、`title`、`sourceType` |

`calendarIdentifier` 可能在完整同步后发生变化，不应把它当成永久 ID。

## 读取事件对象

无参数时，`events()` 读取从今天零点开始的未来 7 天，最多返回 50 条，包含全天事件，不限制提醒并默认去重：

```js
try {
  this.events = await Calendar.events()
} catch (error) {
  console.error(error.code, error.message)
  this.events = []
}
```

也可以指定查询条件：

```js
const startDate = Date.now()
const endDate = startDate + 24 * 60 * 60 * 1000

this.events = await Calendar.events({
  startDate,
  endDate,
  calendarIdentifiers: [this.selectedCalendarIdentifier],
  includeAllDay: false,
  onlyWithAlarms: true,
  limit: 20,
  deduplicate: true
})
```

| 选项 | 类型 | 默认值 | 内容 |
| --- | --- | --- | --- |
| `startDate` | `number` | 今天零点 | Unix 毫秒时间戳 |
| `endDate` | `number` | `startDate` 后 7 天 | Unix 毫秒时间戳，必须晚于 `startDate` |
| `calendarIdentifiers` | `string[]` | 所有事件日历 | 只读取指定日历；未知标识符会报错 |
| `includeAllDay` | `boolean` | `true` | 是否包含全天事件 |
| `onlyWithAlarms` | `boolean` | `false` | 是否只返回带提醒的事件 |
| `limit` | `number` | `50` | 正整数，最大 `200` |
| `deduplicate` | `boolean` | `true` | 是否合并系统从多个日历来源返回的同一事件 |

查询跨度不能超过 366 天。结果会先过滤和去重，再按 `startDate`、`endDate` 升序排序，最后应用 `limit`。重复日程的不同实例因为时间不同会保留。

## 事件字段

`events()` 返回 EventKit 公开数据的普通 JavaScript 对象。日期都是 Unix 毫秒时间戳，枚举保持系统 `rawValue`，无值字段为 `null`，空集合为 `[]`。

| 分组 | 字段 |
| --- | --- |
| 标识 | `eventIdentifier`、`calendarItemIdentifier`、`calendarItemExternalIdentifier` |
| 内容 | `title`、`location`、`notes`、`url` |
| 时间 | `startDate`、`endDate`、`creationDate`、`lastModifiedDate`、`occurrenceDate`、`timeZone`、`isAllDay` |
| 状态 | `hasAlarms`、`hasRecurrenceRules`、`hasAttendees`、`hasNotes`、`availability`、`status`、`isDetached`、`birthdayContactIdentifier` |
| 关系 | `calendar`、`organizer`、`attendees`、`alarms`、`recurrenceRules`、`structuredLocation` |

复杂字段继续使用 EventKit 属性名：

- `organizer` / `attendees`：`url`、`name`、`participantStatus`、`participantRole`、`participantType`、`isCurrentUser`。
- `alarms`：`relativeOffset`、`absoluteDate`、`structuredLocation`、`proximity`。
- `recurrenceRules`：`calendarIdentifier`、`recurrenceEnd`、`frequency`、`interval`、`firstDayOfTheWeek` 以及各类重复日期数组。
- `structuredLocation`：`title`、`radius`、`geoLocation`；坐标对象包含经纬度、海拔、精度、方向、速度和时间戳。
- `calendar`：结构与 `calendars()` 返回的日历对象一致，并内嵌 `source`。

例如，事件来源会直接出现在结果中，不需要再次查询：

```js
const event = (await Calendar.events())[0]
console.log(event.calendar.source)
// {
//   sourceIdentifier: "...",
//   title: "iCloud",
//   sourceType: 2
// }
```

## EventKit 枚举数值

接口只返回系统数值，不额外添加 `...Name` 字段。常用映射如下：

| 字段 | 数值映射 |
| --- | --- |
| `sourceType` | `0` Local、`1` Exchange、`2` CalDAV、`3` MobileMe、`4` Subscribed、`5` Birthdays |
| 日历 `type` | `0` Local、`1` CalDAV、`2` Exchange、`3` Subscription、`4` Birthday |
| 事件 `availability` | `-1` NotSupported、`0` Busy、`1` Free、`2` Tentative、`3` Unavailable |
| 事件 `status` | `0` None、`1` Confirmed、`2` Tentative、`3` Canceled |
| `participantStatus` | `0` Unknown、`1` Pending、`2` Accepted、`3` Declined、`4` Tentative、`5` Delegated、`6` Completed、`7` InProcess |
| `participantRole` | `0` Unknown、`1` Required、`2` Optional、`3` Chair、`4` NonParticipant |
| `participantType` | `0` Unknown、`1` Person、`2` Room、`3` Resource、`4` Group |
| 提醒 `proximity` | `0` None、`1` Enter、`2` Leave |
| 重复 `frequency` | `0` Daily、`1` Weekly、`2` Monthly、`3` Yearly |
| 重复 `dayOfTheWeek` | `1` Sunday 到 `7` Saturday |

`supportedEventAvailabilities` 是位掩码：`1` Busy、`2` Free、`4` Tentative、`8` Unavailable。`allowedEntityTypes` 使用 `1` 表示 Event、`2` 表示 Reminder。

## 错误对象

新版 Promise 会 reject 一个对象：

```js
{
  code: "calendar_access_required",
  message: "...",
  field: "calendarIdentifiers", // 仅参数错误时可能存在
  status: "denied"              // 仅权限错误时存在
}
```

常见错误码包括 `calendar_access_required`、`calendar_access_request_failed`、`calendar_invalid_option`、`calendar_invalid_range`、`calendar_range_too_large`、`calendar_invalid_limit`、`calendar_not_found` 和 `calendar_query_failed`。

## 旧版字符串接口

`getEvents()` 保持原有行为：读取从当前时刻到未来一个月的事件，自动请求权限，并返回 JSON 字符串。

```js
try {
  const result = await Calendar.getEvents()
  const events = JSON.parse(result)
  this.events = events.slice(0, 3)
} catch (error) {
  console.error("日历读取失败：", error)
  this.events = []
}
```

旧版每条事件包含：

| 字段 | 内容 |
| --- | --- |
| `title` | 标题 |
| `startDate` / `endDate` | 开始 / 结束时间字符串 |
| `notes` | 备注 |
| `color` | 来源日历的十六进制颜色 |

用一个 VStack 设置循环数据源 `${events[event]}`，子组件可以显示 `${event.title}` 和 `${event.startDate}`。新代码请优先使用 `events()`。

## 显示今天的农历

```js
this.fullLunar = Calendar.lunarDate()
this.shortLunar = Calendar.getLunarDate()
```

- `lunarDate()` 返回较完整的中文日期。
- `getLunarDate()` 返回适合紧凑展示的干支年月日字符串。

## 读取农历分量

```js
this.year = Calendar.lunarYear()            // 甲子循环中的 1...60
this.month = Calendar.lunarMonth()          // 1...12
this.day = Calendar.lunarDay()              // 1...30
this.isLeap = Calendar.isLunarLeapMonth()   // true / false
this.zodiac = Calendar.zodiac()             // 生肖
this.ganZhi = Calendar.ganZhi()             // 天干地支
```

`lunarYear()` 不是公历年份。需要“甲辰”“丙午”一类文字时，直接使用 `ganZhi()`。

## 距离下一个节日还有几天

```js
this.springFestival = Calendar.daysUntilLunar(1, 1)
this.christmas = Calendar.daysUntilSolar(12, 25)
```

参数是月和日。当天返回 `0`；今年已经错过时，会计算下一年。

## 计算日期差

```js
this.daysLeft = Calendar.daysFromNow("2030-01-01")
this.span = Calendar.daysBetween("2030-01-01", "2030-05-15")
```

- `daysFromNow()` 返回“目标日期 - 今天”，未来为正，过去为负。
- `daysBetween()` 返回“第二个日期 - 第一个日期”。
- 日期支持 `YYYY-MM-DD`、`YYYY/MM/DD`、`YYYY.MM.DD`。解析失败时返回 `0`。

## 公历转农历

```js
this.lunar = Calendar.lunarFromSolar("2030-02-03")
```

解析失败时返回空字符串。

## 速查

```js
Calendar.authorizationStatus() → string
Calendar.requestAccess() → Promise<boolean>
Calendar.calendars() → Promise<object[]>
Calendar.events(options?) → Promise<object[]>
Calendar.getEvents() → Promise<string>
Calendar.lunarDate() → string
Calendar.getLunarDate() → string
Calendar.lunarYear() → number
Calendar.lunarMonth() → number
Calendar.lunarDay() → number
Calendar.isLunarLeapMonth() → boolean
Calendar.zodiac() → string
Calendar.ganZhi() → string
Calendar.daysUntilLunar(month, day) → number
Calendar.daysUntilSolar(month, day) → number
Calendar.daysFromNow(ymd) → number
Calendar.daysBetween(from, to) → number
Calendar.lunarFromSolar(ymd) → string
```
