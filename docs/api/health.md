---
sidebar_position: 8
---

# 健康

`Health` 读取“健康”App 中已经存在的数据。首次使用必须在主 App 中授权；小组件后台运行时不能弹出权限框。

:::tip 先完成授权
在 Omni 的**设置 → 健康权限**中请求访问。用户可以随时到系统设置中调整具体数据类型的权限。
:::

## 先看返回类型

| 数据 | 返回 |
| --- | --- |
| 今日步数、距离、活动能量、楼层 | 数字，直接使用 |
| 每日步数、生命体征、体重、活动环、训练、睡眠 | JSON 字符串，先 `JSON.parse()` |

## 今日活动数据

这些方法读取当地零点到现在的累计值，内部缓存约 5 分钟。

| 方法 | 单位 |
| --- | --- |
| `Health.getStepsToday()` | 步 |
| `Health.getActiveEnergyToday()` | kcal |
| `Health.getDistanceToday()` | m |
| `Health.getFlightsClimbedToday()` | 层 |

```js
const steps = await Health.getStepsToday()
const distance = await Health.getDistanceToday()

this.steps = Math.round(steps)
this.distance = (distance / 1000).toFixed(2) + " km"
```

### 指定时间段的步数

```js
const end = Date.now()
const start = end - 24 * 60 * 60 * 1000
this.steps = await Health.getStepsBetween(start, end)
```

两个参数都是毫秒时间戳。

### 最近 N 天每日步数

绘制趋势图时，使用一次批量查询，不要在 JavaScript 中循环调用 `getStepsBetween`：

```js
const result = await Health.getDailySteps(7)
const days = JSON.parse(result)

this.values = days.map((item) => Math.round(item.value))
this.today = this.values.at(-1) || 0
```

参数限制在 `1...31` 天。返回数组按日期升序排列，每项包含：

```json
{
  "startDate": 1764604800000,
  "endDate": 1764691200000,
  "value": 8234
}
```

`startDate` 和 `endDate` 是毫秒时间戳，`value` 是当天累计步数。这个方法只发起一次 HealthKit 统计集合查询，适合小组件的执行时间限制。

### 健身趋势汇总

同时需要步数趋势、今日距离和楼层时，使用一个原生批量请求：

```js
const result = await Health.getFitnessSummary(7)
const fitness = JSON.parse(result)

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
| `Health.getLatestHeartRate()` | 最近一次心率 |
| `Health.getRestingHeartRate()` | 最近一次静息心率 |
| `Health.getHeartRateBetween(startMs, endMs)` | 指定时间段的心率 |
| `Health.getRestingHeartRateBetween(startMs, endMs)` | 指定时间段的静息心率 |
| `Health.getRespiratoryRateBetween(startMs, endMs)` | 指定时间段的呼吸频率 |

```js
const result = await Health.getLatestHeartRate()
const heartRate = JSON.parse(result)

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

const result = await Health.getHeartRateBetween(start, end)
const heartRate = JSON.parse(result)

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
const result = await Health.getLatestBodyMass()
const bodyMass = JSON.parse(result)
this.weight = bodyMass.value.toFixed(1) + " kg"
```

`date` 是毫秒时间戳，`value` 单位为 kg。

## 今日活动环

```js
const result = await Health.getActivitySummaryToday()
const activity = JSON.parse(result)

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
const result = await Health.getRecentWorkouts(7)
const workouts = JSON.parse(result)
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

## 最近一晚睡眠汇总

```js
const result = await Health.getLastSleepDetail()
const sleep = JSON.parse(result)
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

### 最近一晚睡眠与生命体征

需要同时读取睡眠阶段、睡眠期间心率和呼吸频率时，使用组合接口：

```js
const result = await Health.getLastSleepHealthDetail()
const detail = JSON.parse(result)

this.sleepHeartRate = detail.heartRate.average == null
  ? "--"
  : Math.round(detail.heartRate.average) + " bpm"
this.sleepRespiratoryRate = detail.respiratoryRate.average == null
  ? "--"
  : detail.respiratoryRate.average.toFixed(1) + " 次/分钟"
```

查询前一晚时，传入向前偏移的天数：

```js
const result = await Health.getSleepHealthDetail(1)
const previousNight = JSON.parse(result)
```

`daysAgo` 为 `0` 时表示最近一晚，`1` 表示前一晚，依此类推；参数限制在 `0...30`。每晚按当地时间 18:00 到次日 18:00 划分，返回的 `startDate` 和 `endDate` 仍是该晚实际睡眠片段的起止时间。`Health.getLastSleepHealthDetail()` 等同于 `Health.getSleepHealthDetail(0)`。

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

## 最近 48 小时的睡眠片段

需要绘制时间线时，读取原始片段：

```js
const result = await Health.getSleepData()
this.sleepSegments = JSON.parse(result)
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

## 没有数据时

- 用户可能没有授权这一类数据。
- 设备上可能还没有对应记录。
- Apple Watch 等设备同步到 iPhone 会有延迟。
- 小组件后台无法发起新的权限请求，只能读取主 App 已获准的数据。

请用 `try...catch` 设置回退内容，不要假设每个方法都会返回记录。

## 速查

```js
Health.getStepsToday() → Promise<number>
Health.getStepsBetween(startMs, endMs) → Promise<number>
Health.getDailySteps(days) → Promise<string>
Health.getFitnessSummary(days) → Promise<string>
Health.getActiveEnergyToday() → Promise<number>
Health.getDistanceToday() → Promise<number>
Health.getFlightsClimbedToday() → Promise<number>
Health.getLatestHeartRate() → Promise<string>
Health.getRestingHeartRate() → Promise<string>
Health.getHeartRateBetween(startMs, endMs) → Promise<string>
Health.getRestingHeartRateBetween(startMs, endMs) → Promise<string>
Health.getRespiratoryRateBetween(startMs, endMs) → Promise<string>
Health.getLatestBodyMass() → Promise<string>
Health.getActivitySummaryToday() → Promise<string>
Health.getRecentWorkouts(days) → Promise<string>
Health.getLastSleepDetail() → Promise<string>
Health.getLastSleepHealthDetail() → Promise<string>
Health.getSleepHealthDetail(daysAgo) → Promise<string>
Health.getSleepData() → Promise<string>
```
