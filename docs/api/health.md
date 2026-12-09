---
sidebar_position: 8
---

# 健康

`Health` 读取“健康”App 中已经存在的数据。首次使用必须在主 App 中授权；小组件后台运行时不能弹出权限框。

:::tip 先完成授权
在 Omni 的**设置 → 健康权限**中请求访问。用户可以随时到系统设置中调整具体数据类型的权限。
:::

## 批量读取健康指标

用对象字段选择需要的指标，不用传类型字符串或模式常量。一次调用最多选择 32 项：

```js
const data = await Health.query({
  bodyTemperature: true,
  oxygenSaturation: true,
  heartRateVariabilitySDNN: true
})
this.temperature = data.bodyTemperature.value ?? "--"
this.oxygen = data.oxygenSaturation.value ?? "--"
this.hrv = data.heartRateVariabilitySDNN.value ?? "--"
```

每个字段独立返回结果，包含 `type`、`kind`、`mode`、`status`。没有可读数据时正常返回 `status: "empty"`、数值 `null` 和空列表；真实零值仍是 `0`，状态为 `"ok"`。HealthKit 无法可靠区分拒绝读取与缺少记录，不要通过空结果推断授权。

### 查询方式

| 字段选项 | 行为 |
| --- | --- |
| `true` 或 `{}` | 离散指标、事件、关联和训练取最新记录；累计指标取今日总计；活动环取今日记录；特征和药物清单取当前快照 |
| `{ latest: true }` | 最新一条样本；累计类型的单条记录不等于当天总量 |
| `{ range: { startDate, endDate } }` | 原始区间记录 |
| `{ daily: 7 }` | 包含今天的最近 7 个本地自然日，范围 1–366 天 |
| `{ summary: { startDate, endDate } }` | 完整可读区间的统计 |
| `{ current: true }` | 当前特征或药物清单 |

每项最多指定一种查询方式。区间时间使用毫秒时间戳，必须递增且跨度不超过 366 天。数量支持 `latest/range/daily/summary`；分类、关联、训练、心境、评估、服药事件和视力处方支持 `latest/range`；活动环支持 `latest/range/daily`；特征和药物清单只支持 `current`。未知字段、无效参数和不支持的组合会报错。

```js
const endDate = Date.now()
const startDate = endDate - 86400000
const data = await Health.query({
  stepCount: { daily: 7 },
  oxygenSaturation: { range: { startDate, endDate }, limit: 500 },
  bodyTemperature: { latest: true, unit: "°F" },
  bloodPressure: true
})
this.steps = data.stepCount.items.map(day => day.sum)
this.systolic = data.bloodPressure.systolic ?? "--"
```

累计统计返回 `sum`，离散统计返回 `average`、`minimum`、`maximum`。`daily.items` 按日期升序，空日桶保留空状态与 `null`，不自动补零。统计按 HealthKit 聚合规则计算，不从截断明细推算。通用睡眠查询返回原始阶段，需要睡眠汇总时使用下文的专用接口。

原始区间明细默认最新 500 条，`limit` 支持 1–2000。数量明细放在 `samples`，其他记录放在 `items`，同时返回 `limit`、`truncated` 和 `order: "newestFirst"`。`truncated: true` 表示不完整，需要缩小时间范围；没有续查游标。药物清单也有数量上限，但没有日期排序，返回 `order: "unspecified"`。

### 结果形态与单位

最新血氧结果的主要字段如下。实际样本还包含 `sampleId`、`source`、白名单 `metadata` 和可用的 `coverage`：

```json
{
  "type": "oxygenSaturation",
  "kind": "quantity",
  "mode": "latest",
  "status": "ok",
  "value": 98,
  "unit": "%",
  "startDate": 1796800000000,
  "endDate": 1796800000000
}
```

| 指标或类别 | 默认单位或结构 |
| --- | --- |
| `bodyTemperature` / `basalBodyTemperature` | `°C`，允许 `°F`、`K` |
| `appleSleepingWristTemperature` | 绝对手腕温度 `°C`，不是健康 App 显示的基线温差 |
| 血氧、体脂等百分比 | `%`，按 0–100 表示，例如 98，不是 0.98 |
| `heartRateVariabilitySDNN` / `heartRateVariabilityRMSSD` | `ms`，两种算法是独立指标 |
| `bloodPressure` | 同一关联中的 `systolic`、`diastolic`，默认 `mmHg`；缺失成员为 `null` |
| `bloodGlucose` | `mg/dL`，允许 `mmol/L` |
| 分类记录 | 原始整数 `value`、稳定名称 `state`、起止时间；未知值保留整数且 state 为 `unknown` |
| 食物关联 | 嵌套 `items` 保留各营养项自己的类型、值与单位 |
| 心境 / 评估 | 心境类别、valence、labels、associations，或 score、risk、answers；不附加诊断 |
| 药物 / 服药记录 | 药物概念、昵称、计划信息，或计划/实际剂量、日期、记录状态和单位 |
| 视力处方 | 处方类型、签发/到期日期、左右眼镜片字段；单位分别为 `D`、`pD`、`deg`、`mm` |

每个指标可通过 `unit` 覆盖兼容单位，所有数值和统计字段一起换算。不兼容单位报 `invalid_unit`；多单位复合记录不接受全局单位。药物概念标识是不透明字符串，只用于关联药物和服药记录，不应解析其内容。

### 类型清单与系统版本

`Health.types()` 同步返回完整能力清单，不读取个人健康数据：

```js
const types = Health.types().items
this.availableTypes = types.filter(item => item.available)
// 每项包含 type、kind、domain、minimumIOS、available、defaultMode、modes、defaultUnit、units、authorization、states
```

注册表覆盖 208 个结构化类型入口，包括活动、移动能力、身体、心肺、听觉、营养、症状、生殖、睡眠、特征、训练、心境、评估、药物和视力处方。`available` 只代表系统支持，不代表授权或一定存在数据。

心境和 GAD7/PHQ9 评估等需要 iOS 18；药物与服药记录需要 iOS 26；高血压事件需要 iOS 26.2；HRV RMSSD、更年期状态和绝经后出血需要 iOS 27。低版本请求会报 `type_unavailable` 并提供 `minimumIOS`。ECG 波形、心搏序列、训练路线、听力图和临床文档不在范围内。

### 授权与查询覆盖

在设置页按领域申请读取权限。药物和视力处方需要系统逐对象选择，服药事件随对应药物授权。通用查询和新增快捷方法不自动弹权限页，也不写入健康数据。“已请求”不表示全部类型均已获准。

iOS 27 在系统明确返回有限历史窗口时，样本结果附带 `coverage.accessWindow: "limited"`、`earliestReadableDate`、`requestedStartDate`、`effectiveStartDate`。其他情况标为 `"unknown"`，不能解释为完全授权。部分可读的日桶也附带覆盖信息。

### 批量错误

参数在执行前整体校验。执行期间某项失败时，Promise 拒绝并返回 `HealthBatchError`：`results` 保留成功/空结果，`errors` 按指标名列出失败原因。没有样本不是错误，不会导致批量失败。

```js
let data
try {
  data = await Health.query({ bodyTemperature: true, oxygenSaturation: true })
} catch (error) {
  data = error.results ?? {}
  console.log(error.errors ?? error.message)
}
this.oxygen = data.oxygenSaturation?.value ?? "--"
```

原生层限制并发，一次 JS 调用不保证只执行一条 HealthKit 查询，也不是跨类型事务快照。新查询不持久化缓存健康明细。

## 新增常用快捷方法

| 方法 | 内容 |
| --- | --- |
| `Health.latestBodyTemperature()` | 最新体温 |
| `Health.bodyTemperatureBetween(startMs, endMs)` | 区间体温明细 |
| `Health.latestOxygenSaturation()` | 最新血氧 |
| `Health.oxygenSaturationBetween(startMs, endMs)` | 区间血氧明细 |
| `Health.latestHeartRateVariability()` | 最新 HRV SDNN |
| `Health.heartRateVariabilityBetween(startMs, endMs)` | 区间 HRV SDNN 明细 |
| `Health.latestBloodPressure()` | 最新配对血压 |
| `Health.bloodPressureBetween(startMs, endMs)` | 区间配对血压 |
| `Health.latestRespiratoryRate()` | 最新呼吸频率 |

这些方法直接返回单指标的上述结构，带 `type/kind/mode/status`。没有最新样本时返回空状态和 `null`；区间结果遵循相同上限与截断规则。原有方法的字段、排序、错误与缓存行为保持不变。

## 原有接口的返回约定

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
Health.query(selection) → Promise<object>
Health.types() → { items: [...] }
Health.latestBodyTemperature() → Promise<object>
Health.bodyTemperatureBetween(startMs, endMs) → Promise<object>
Health.latestOxygenSaturation() → Promise<object>
Health.oxygenSaturationBetween(startMs, endMs) → Promise<object>
Health.latestHeartRateVariability() → Promise<object>
Health.heartRateVariabilityBetween(startMs, endMs) → Promise<object>
Health.latestBloodPressure() → Promise<object>
Health.bloodPressureBetween(startMs, endMs) → Promise<object>
Health.latestRespiratoryRate() → Promise<object>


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
