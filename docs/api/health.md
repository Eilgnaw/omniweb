---
sidebar_position: 8
---

# 健康

`Health` 读取“健康”App 中已经存在的数据。首次使用必须在主 App 中授权；小组件后台运行时不能弹出权限框。

:::tip 先完成授权
在 Omni 的**设置 → 健康权限**中请求访问。用户可以随时到系统设置中调整具体数据类型的权限。
:::

## 返回约定

不带 `get` 前缀的新接口都直接返回 JavaScript 对象，不需要 `JSON.parse()`：

- 单值结果使用 `{ value, unit, startDate, endDate }`。
- 列表结果使用 `{ items: [...] }`；每日步数还包含 `unit`。
- 生命体征、活动环、健身汇总和睡眠详情返回各自的结构化对象。

## 今日活动数据

这些方法读取当地零点到现在的累计值，内部缓存约 5 分钟。

| 方法 | 单位 |
| --- | --- |
| `Health.stepsToday()` | `count` |
| `Health.activeEnergyToday()` | `kcal` |
| `Health.distanceToday()` | `m` |
| `Health.flightsClimbedToday()` | `count` |

```js
const steps = await Health.stepsToday()
const distance = await Health.distanceToday()

this.steps = Math.round(steps.value)
this.distance = (distance.value / 1000).toFixed(2) + " km"
```

### 指定时间段的步数

```js
const end = Date.now()
const start = end - 24 * 60 * 60 * 1000
const steps = await Health.stepsBetween(start, end)
this.steps = Math.round(steps.value)
```

两个参数都是毫秒时间戳。

### 最近 N 天每日步数

绘制趋势图时，使用一次批量查询，不要在 JavaScript 中循环调用 `stepsBetween`：

```js
const result = await Health.dailySteps(7)
const days = result.items

this.values = days.map((item) => Math.round(item.value))
this.today = this.values.at(-1) || 0
```

参数限制在 `1...31` 天。返回数组按日期升序排列，每项包含：

```json
{
  "unit": "count",
  "items": [
    { "startDate": 1764604800000, "endDate": 1764691200000, "value": 8234 }
  ]
}
```

`startDate` 和 `endDate` 是毫秒时间戳，`value` 是当天累计步数。这个方法只发起一次 HealthKit 统计集合查询，适合小组件的执行时间限制。

### 健身趋势汇总

同时需要步数趋势、今日距离和楼层时，使用一个原生批量请求：

```js
const fitness = await Health.fitnessSummary(7)

this.steps = Math.round(fitness.dailySteps.at(-1)?.value || 0)
this.distance = Math.round(fitness.distanceToday) + " m"
this.floors = Math.round(fitness.flightsClimbedToday)
```

返回结构：

```json
{
  "dailySteps": [
    { "startDate": 1764604800000, "endDate": 1764691200000, "value": 8234 }
  ],
  "distanceToday": 5859.4,
  "flightsClimbedToday": 6
}
```

原生端只请求一次权限，并发完成三个 HealthKit 统计查询，比在 JS 中连续调用多个方法更适合复杂小组件。

## 心率

| 方法 | 内容 |
| --- | --- |
| `Health.latestHeartRate()` | 最近一次心率 |
| `Health.restingHeartRate()` | 最近一次静息心率 |
| `Health.heartRateBetween(startMs, endMs)` | 指定时间段的心率 |
| `Health.restingHeartRateBetween(startMs, endMs)` | 指定时间段的静息心率 |
| `Health.respiratoryRateBetween(startMs, endMs)` | 指定时间段的呼吸频率 |

```js
const heartRate = await Health.latestHeartRate()

this.bpm = Math.round(heartRate.value)
this.measuredAt = heartRate.date
```

返回结构：

```json
{
  "value": 72,
  "unit": "bpm",
  "date": 1700000000000
}
```

### 指定时间段的生命体征

三个范围接口使用相同的返回结构。参数都是毫秒时间戳：

```js
const end = Date.now()
const start = end - 8 * 60 * 60 * 1000

const heartRate = await Health.heartRateBetween(start, end)

this.averageBPM = heartRate.average == null
  ? "--"
  : Math.round(heartRate.average)
```

返回结构：

```json
{
  "startDate": 1738854640763,
  "endDate": 1738879690763,
  "unit": "bpm",
  "average": 58.2,
  "minimum": 49,
  "maximum": 76,
  "samples": [
    {
      "startDate": 1738855000000,
      "endDate": 1738855000000,
      "value": 55
    }
  ]
}
```

心率和静息心率单位是 `bpm`，呼吸频率单位是 `count/min`。`samples` 按时间升序排列。查询区间内没有样本时，`samples` 是空数组，`average`、`minimum`、`maximum` 是 `null`。

静息心率通常是每日汇总，短时间区间内可能没有样本。呼吸频率通常由 Apple Watch 记录；设备不支持、未佩戴、尚未同步或未授权时也可能返回空结果。

## 体重

```js
const bodyMass = await Health.latestBodyMass()
this.weight = bodyMass.value.toFixed(1) + " kg"
```

`date` 是毫秒时间戳，`value` 单位为 kg。

## 今日活动环

```js
const activity = await Health.activitySummaryToday()

this.move = `${Math.round(activity.activeEnergyBurned)} / ${Math.round(activity.activeEnergyBurnedGoal)} kcal`
this.exercise = `${Math.round(activity.exerciseTime)} / ${Math.round(activity.exerciseTimeGoal)} min`
this.stand = `${Math.round(activity.standHours)} / ${Math.round(activity.standHoursGoal)} h`
```

返回字段：

```json
{
  "activeEnergyBurned": 320.5,
  "activeEnergyBurnedGoal": 400,
  "exerciseTime": 25,
  "exerciseTimeGoal": 30,
  "standHours": 10,
  "standHoursGoal": 12,
  "date": 1700000000000
}
```

用户没有设置目标时，对应目标值可能为 `0`。

## 最近训练

```js
const result = await Health.recentWorkouts(7)
const workouts = result.items
this.workoutCount = workouts.length
```

参数是向前查询的天数；传 `0` 或负数时按 7 天处理。结果按开始时间倒序排列。

每条训练包含：

| 字段 | 内容 |
| --- | --- |
| `activityType` | `HKWorkoutActivityType` 的原始数字值 |
| `startDate` / `endDate` | 毫秒时间戳 |
| `duration` | 秒 |
| `activeEnergyBurned` | kcal，可能为 `null` |
| `totalDistance` | m，可能为 `null` |

活动类型数字见 Apple 的 [`HKWorkoutActivityType`](https://developer.apple.com/documentation/healthkit/hkworkoutactivitytype)。

## 睡眠详情与生命体征

需要同时读取睡眠阶段、睡眠期间心率和呼吸频率时，使用组合接口：

```js
const detail = await Health.lastSleepHealthDetail()

this.sleepHeartRate = detail.heartRate.average == null
  ? "--"
  : Math.round(detail.heartRate.average) + " bpm"
this.sleepRespiratoryRate = detail.respiratoryRate.average == null
  ? "--"
  : detail.respiratoryRate.average.toFixed(1) + " 次/分钟"
```

查询前一晚时，传入向前偏移的天数：

```js
const previousNight = await Health.sleepHealthDetail(1)
```

`daysAgo` 为 `0` 时表示最近一晚，`1` 表示前一晚，依此类推；参数限制在 `0...30`。每晚按当地时间 18:00 到次日 18:00 划分，返回的 `startDate` 和 `endDate` 仍是该晚实际睡眠片段的起止时间。`Health.lastSleepHealthDetail()` 等同于 `Health.sleepHealthDetail(0)`。

返回结构：

```json
{
  "startDate": 1738854640763,
  "endDate": 1738879690763,
  "sleepDatas": [
    { "category": 3, "seconds": 15030 },
    { "category": 99, "seconds": 22350 }
  ],
  "sleepSegments": [
    {
      "startDate": 1738854640763,
      "endDate": 1738855510763,
      "value": 3,
      "sleepState": "sleepCore"
    }
  ],
  "heartRate": {
    "startDate": 1738854640763,
    "endDate": 1738879690763,
    "unit": "bpm",
    "average": 58.2,
    "minimum": 49,
    "maximum": 76,
    "samples": []
  },
  "respiratoryRate": {
    "startDate": 1738854640763,
    "endDate": 1738879690763,
    "unit": "count/min",
    "average": 15.2,
    "minimum": 12.5,
    "maximum": 18,
    "samples": []
  }
}
```

`heartRate` 和 `respiratoryRate` 与范围查询使用相同结构，查询时间段就是目标夜晚的实际睡眠区间。任一类生命体征没有样本时，该部分仍会返回，但统计值为 `null`。组合结果缓存约 5 分钟。

## 没有数据时

- 用户可能没有授权这一类数据。
- 设备上可能还没有对应记录。
- Apple Watch 等设备同步到 iPhone 会有延迟。
- 小组件后台无法发起新的权限请求，只能读取主 App 已获准的数据。

请用 `try...catch` 设置回退内容，不要假设每个方法都会返回记录。

## 基础睡眠对象

只需要睡眠阶段、不需要生命体征时，可以使用下面两个新接口。

### 最近一晚睡眠汇总

```js
const sleep = await Health.lastSleepDetail()
const total = sleep.sleepDatas.find((item) => item.category === 99)?.seconds || 0

const hours = Math.floor(total / 3600)
const minutes = Math.floor((total % 3600) / 60)
this.sleep = `${hours} 小时 ${minutes} 分钟`
```

返回结构：

```json
{
  "startDate": 1738854640763,
  "endDate": 1738879690763,
  "sleepDatas": [
    { "category": 4, "seconds": 3000 },
    { "category": 3, "seconds": 15030 },
    { "category": 2, "seconds": 2700 },
    { "category": 5, "seconds": 4320 },
    { "category": 99, "seconds": 22350 }
  ]
}
```

| `category` | 含义 | 是否计入总睡眠 |
| ---: | --- | --- |
| 2 | 清醒 | 否 |
| 3 | 核心睡眠 | 是 |
| 4 | 深度睡眠 | 是 |
| 5 | REM 睡眠 | 是 |
| 99 | Omni 汇总的总睡眠时长 | — |

### 最近 48 小时的睡眠片段

需要绘制时间线时，读取原始片段：

```js
this.sleepSegments = (await Health.sleepData()).items
```

每个片段包含：

```json
{
  "startDate": 1738854640763,
  "endDate": 1738855510763,
  "value": 3,
  "sleepState": "sleepCore"
}
```

| `value` | `sleepState` | 含义 |
| ---: | --- | --- |
| 1 | `inBed` | 在床上 |
| 2 | `Awake` | 清醒 |
| 3 | `sleepCore` | 核心睡眠 |
| 4 | `asleepDeep` | 深度睡眠 |
| 5 | `asleepREM` | REM 睡眠 |

## 旧接口（1.8.3 及更早版本）

:::warning 已弃用
以下 `get...` 接口仅为已有小组件兼容而保留，方法名、参数和返回类型均保持不变。新代码请使用上面的无 `get` 接口。
:::

| 旧接口 | 原返回类型 | 新接口 |
| --- | --- | --- |
| `Health.getStepsToday()` | `Promise<number>` | `Health.stepsToday()` |
| `Health.getStepsBetween(startMs, endMs)` | `Promise<number>` | `Health.stepsBetween(startMs, endMs)` |
| `Health.getActiveEnergyToday()` | `Promise<number>` | `Health.activeEnergyToday()` |
| `Health.getDistanceToday()` | `Promise<number>` | `Health.distanceToday()` |
| `Health.getFlightsClimbedToday()` | `Promise<number>` | `Health.flightsClimbedToday()` |
| `Health.getLatestHeartRate()` | `Promise<string>` | `Health.latestHeartRate()` |
| `Health.getRestingHeartRate()` | `Promise<string>` | `Health.restingHeartRate()` |
| `Health.getLatestBodyMass()` | `Promise<string>` | `Health.latestBodyMass()` |
| `Health.getActivitySummaryToday()` | `Promise<string>` | `Health.activitySummaryToday()` |
| `Health.getRecentWorkouts(days)` | `Promise<string>` | `Health.recentWorkouts(days)` |
| `Health.getLastSleepDetail()` | `Promise<string>` | `Health.lastSleepDetail()` |
| `Health.getSleepData()` | `Promise<string>` | `Health.sleepData()` |

旧接口中标记为 `Promise<string>` 的结果仍需 `JSON.parse()`：

```js
const heartRate = JSON.parse(await Health.getLatestHeartRate())
```

## 速查

```js
Health.stepsToday() → Promise<object>
Health.stepsBetween(startMs, endMs) → Promise<object>
Health.dailySteps(days) → Promise<object>
Health.fitnessSummary(days) → Promise<object>
Health.activeEnergyToday() → Promise<object>
Health.distanceToday() → Promise<object>
Health.flightsClimbedToday() → Promise<object>
Health.latestHeartRate() → Promise<object>
Health.restingHeartRate() → Promise<object>
Health.heartRateBetween(startMs, endMs) → Promise<object>
Health.restingHeartRateBetween(startMs, endMs) → Promise<object>
Health.respiratoryRateBetween(startMs, endMs) → Promise<object>
Health.latestBodyMass() → Promise<object>
Health.activitySummaryToday() → Promise<object>
Health.recentWorkouts(days) → Promise<object>
Health.lastSleepDetail() → Promise<object>
Health.sleepData() → Promise<object>
Health.lastSleepHealthDetail() → Promise<object>
Health.sleepHealthDetail(daysAgo) → Promise<object>

// 1.8.3 旧接口（已弃用）
Health.getStepsToday() → Promise<number>
Health.getStepsBetween(startMs, endMs) → Promise<number>
Health.getActiveEnergyToday() → Promise<number>
Health.getDistanceToday() → Promise<number>
Health.getFlightsClimbedToday() → Promise<number>
Health.getLatestHeartRate() → Promise<string>
Health.getRestingHeartRate() → Promise<string>
Health.getLatestBodyMass() → Promise<string>
Health.getActivitySummaryToday() → Promise<string>
Health.getRecentWorkouts(days) → Promise<string>
Health.getLastSleepDetail() → Promise<string>
Health.getSleepData() → Promise<string>
```
