---
sidebar_position: 8
---

# Health

`Health` reads data that already exists in the Health app. You must authorize access in the main app first; a background widget can't show a permission prompt.

:::tip Authorize first
Request access in Omni under **Settings → Health Permission**. The user can change access for individual data types later in System Settings.
:::

## Return convention

Every new method without the `get` prefix returns a JavaScript object directly. You don't need `JSON.parse()`:

- Scalar results use `{ value, unit, startDate, endDate }`.
- List results use `{ items: [...] }`; daily steps also includes `unit`.
- Vital signs, activity rings, fitness summaries, and sleep details return their own structured objects.

## Today's activity data

These methods read the cumulative value from local midnight to now. Results are cached internally for about five minutes.

| Method | Unit |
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

### Steps in a time range

```js
const end = Date.now()
const start = end - 24 * 60 * 60 * 1000
const steps = await Health.stepsBetween(start, end)
this.steps = Math.round(steps.value)
```

Both arguments are millisecond timestamps.

### Daily steps for the last N days

For a trend chart, use one batch query instead of looping over `stepsBetween` in JavaScript:

```js
const result = await Health.dailySteps(7)
const days = result.items

this.values = days.map((item) => Math.round(item.value))
this.today = this.values.at(-1) || 0
```

The argument is clamped to `1...31` days. Results are sorted by date ascending. Each item contains:

```json
{
  "unit": "count",
  "items": [
    { "startDate": 1764604800000, "endDate": 1764691200000, "value": 8234 }
  ]
}
```

`startDate` and `endDate` are millisecond timestamps, and `value` is the cumulative step count for that day. This method runs one HealthKit statistics collection query, which fits widget execution limits better.

### Fitness trend summary

When you need a step trend, today's distance, and today's flights together, use one native batch request:

```js
const fitness = await Health.fitnessSummary(7)

this.steps = Math.round(fitness.dailySteps.at(-1)?.value || 0)
this.distance = Math.round(fitness.distanceToday) + " m"
this.floors = Math.round(fitness.flightsClimbedToday)
```

Return shape:

```json
{
  "dailySteps": [
    { "startDate": 1764604800000, "endDate": 1764691200000, "value": 8234 }
  ],
  "distanceToday": 5859.4,
  "flightsClimbedToday": 6
}
```

The native side requests permission once and runs the three HealthKit statistics queries concurrently. This fits complex widget execution limits better than multiple sequential JavaScript calls.

## Heart rate

| Method | Content |
| --- | --- |
| `Health.latestHeartRate()` | Most recent heart rate |
| `Health.restingHeartRate()` | Most recent resting heart rate |
| `Health.heartRateBetween(startMs, endMs)` | Heart rate in a time range |
| `Health.restingHeartRateBetween(startMs, endMs)` | Resting heart rate in a time range |
| `Health.respiratoryRateBetween(startMs, endMs)` | Respiratory rate in a time range |

```js
const heartRate = await Health.latestHeartRate()

this.bpm = Math.round(heartRate.value)
this.measuredAt = heartRate.date
```

Return shape:

```json
{
  "value": 72,
  "unit": "bpm",
  "date": 1700000000000
}
```

### Vital signs in a time range

All three range methods use the same return shape. Both arguments are millisecond timestamps:

```js
const end = Date.now()
const start = end - 8 * 60 * 60 * 1000

const heartRate = await Health.heartRateBetween(start, end)

this.averageBPM = heartRate.average == null
  ? "--"
  : Math.round(heartRate.average)
```

Return shape:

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

Heart rate and resting heart rate use `bpm`; respiratory rate uses `count/min`. `samples` is sorted by time ascending. When the range has no samples, `samples` is empty and `average`, `minimum`, and `maximum` are `null`.

Resting heart rate is usually a daily summary, so a short range may contain no sample. Respiratory rate is typically recorded by Apple Watch; unsupported devices, missing wear time, sync delays, or denied access can also produce an empty result.

## Body mass

```js
const bodyMass = await Health.latestBodyMass()
this.weight = bodyMass.value.toFixed(1) + " kg"
```

`date` is a millisecond timestamp, and `value` is in kg.

## Today's activity rings

```js
const activity = await Health.activitySummaryToday()

this.move = `${Math.round(activity.activeEnergyBurned)} / ${Math.round(activity.activeEnergyBurnedGoal)} kcal`
this.exercise = `${Math.round(activity.exerciseTime)} / ${Math.round(activity.exerciseTimeGoal)} min`
this.stand = `${Math.round(activity.standHours)} / ${Math.round(activity.standHoursGoal)} h`
```

Return fields:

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

A goal may be `0` when the user hasn't set it.

## Recent workouts

```js
const result = await Health.recentWorkouts(7)
const workouts = result.items
this.workoutCount = workouts.length
```

The argument is the number of days to look back. `0` or a negative number defaults to 7 days. Results are sorted newest first.

Each workout contains:

| Field | Content |
| --- | --- |
| `activityType` | Raw numeric value from `HKWorkoutActivityType` |
| `startDate` / `endDate` | Millisecond timestamps |
| `duration` | Seconds |
| `activeEnergyBurned` | kcal; may be `null` |
| `totalDistance` | Meters; may be `null` |

See Apple's [`HKWorkoutActivityType`](https://developer.apple.com/documentation/healthkit/hkworkoutactivitytype) for activity values.

## Sleep details and vital signs

Use the combined method when you need sleep stages, sleeping heart rate, and respiratory rate together:

```js
const detail = await Health.lastSleepHealthDetail()

this.sleepHeartRate = detail.heartRate.average == null
  ? "--"
  : Math.round(detail.heartRate.average) + " bpm"
this.sleepRespiratoryRate = detail.respiratoryRate.average == null
  ? "--"
  : detail.respiratoryRate.average.toFixed(1) + " breaths/min"
```

Pass a day offset to query the previous night:

```js
const previousNight = await Health.sleepHealthDetail(1)
```

`daysAgo` uses `0` for the latest night, `1` for the previous night, and so on. It's clamped to `0...30`. Each night uses a local-time window from 6:00 PM to 6:00 PM the next day; the returned `startDate` and `endDate` still mark the actual sleep segments for that night. `Health.lastSleepHealthDetail()` is equivalent to `Health.sleepHealthDetail(0)`.

Return shape:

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

`heartRate` and `respiratoryRate` use the same shape as the range methods, with the target night's actual sleep interval as their query range. If either vital sign has no samples, its section is still present with `null` statistics. The combined result is cached for about five minutes.

## When there is no data

- The user may not have authorized that data type.
- The device may not have a matching record yet.
- Data from Apple Watch and other devices can take time to sync to the iPhone.
- A background widget can't request new permission; it can only read data already authorized in the main app.

Use `try...catch` and provide fallback content. Don't assume every method returns a record.

## Basic sleep objects

Use these two new methods when you only need sleep stages without sleeping vital signs.

### Last night's sleep summary

```js
const sleep = await Health.lastSleepDetail()
const total = sleep.sleepDatas.find((item) => item.category === 99)?.seconds || 0

const hours = Math.floor(total / 3600)
const minutes = Math.floor((total % 3600) / 60)
this.sleep = `${hours}h ${minutes}m`
```

Return shape:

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

| `category` | Meaning | Included in total sleep |
| ---: | --- | --- |
| 2 | Awake | No |
| 3 | Core sleep | Yes |
| 4 | Deep sleep | Yes |
| 5 | REM sleep | Yes |
| 99 | Total sleep aggregated by Omni | — |

### Sleep segments from the last 48 hours

Read raw segments when you need to draw a timeline:

```js
this.sleepSegments = (await Health.sleepData()).items
```

Each segment contains:

```json
{
  "startDate": 1738854640763,
  "endDate": 1738855510763,
  "value": 3,
  "sleepState": "sleepCore"
}
```

| `value` | `sleepState` | Meaning |
| ---: | --- | --- |
| 1 | `inBed` | In bed |
| 2 | `Awake` | Awake |
| 3 | `sleepCore` | Core sleep |
| 4 | `asleepDeep` | Deep sleep |
| 5 | `asleepREM` | REM sleep |

## Legacy methods (1.8.3 and earlier)

:::warning Deprecated
The following `get...` methods remain only for existing widgets. Their names, parameters, and return types haven't changed. Use the new methods without `get` in new code.
:::

| Legacy method | Original return type | Replacement |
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

Legacy methods marked as `Promise<string>` still need `JSON.parse()`:

```js
const heartRate = JSON.parse(await Health.getLatestHeartRate())
```

## Quick reference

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

// Deprecated 1.8.3 methods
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
