---
sidebar_position: 8
---

# Health

`Health` reads data that already exists in the Health app. You must authorize access in the main app first; a background widget can't show a permission prompt.

:::tip Authorize first
Request access in Omni under **Settings → Health Permission**. The user can change access for individual data types later in System Settings.
:::

## Check the return type first

| Data | Return value |
| --- | --- |
| Today's steps, distance, active energy, and flights | Number; use it directly |
| Daily steps, vital signs, body mass, activity rings, workouts, and sleep | JSON string; call `JSON.parse()` first |

## Today's activity data

These methods read the cumulative value from local midnight to now. Results are cached internally for about five minutes.

| Method | Unit |
| --- | --- |
| `Health.getStepsToday()` | steps |
| `Health.getActiveEnergyToday()` | kcal |
| `Health.getDistanceToday()` | meters |
| `Health.getFlightsClimbedToday()` | flights |

```js
const steps = await Health.getStepsToday()
const distance = await Health.getDistanceToday()

this.steps = Math.round(steps)
this.distance = (distance / 1000).toFixed(2) + " km"
```

### Steps in a time range

```js
const end = Date.now()
const start = end - 24 * 60 * 60 * 1000
this.steps = await Health.getStepsBetween(start, end)
```

Both arguments are millisecond timestamps.

### Daily steps for the last N days

For a trend chart, use one batch query instead of looping over `getStepsBetween` in JavaScript:

```js
const result = await Health.getDailySteps(7)
const days = JSON.parse(result)

this.values = days.map((item) => Math.round(item.value))
this.today = this.values.at(-1) || 0
```

The argument is clamped to `1...31` days. Results are sorted by date ascending. Each item contains:

```json
{
  "startDate": 1764604800000,
  "endDate": 1764691200000,
  "value": 8234
}
```

`startDate` and `endDate` are millisecond timestamps, and `value` is the cumulative step count for that day. This method runs one HealthKit statistics collection query, which fits widget execution limits better.

### Fitness trend summary

When you need a step trend, today's distance, and today's flights together, use one native batch request:

```js
const result = await Health.getFitnessSummary(7)
const fitness = JSON.parse(result)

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
| `Health.getLatestHeartRate()` | Most recent heart rate |
| `Health.getRestingHeartRate()` | Most recent resting heart rate |
| `Health.getHeartRateBetween(startMs, endMs)` | Heart rate in a time range |
| `Health.getRestingHeartRateBetween(startMs, endMs)` | Resting heart rate in a time range |
| `Health.getRespiratoryRateBetween(startMs, endMs)` | Respiratory rate in a time range |

```js
const result = await Health.getLatestHeartRate()
const heartRate = JSON.parse(result)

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

const result = await Health.getHeartRateBetween(start, end)
const heartRate = JSON.parse(result)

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
const result = await Health.getLatestBodyMass()
const bodyMass = JSON.parse(result)
this.weight = bodyMass.value.toFixed(1) + " kg"
```

`date` is a millisecond timestamp, and `value` is in kg.

## Today's activity rings

```js
const result = await Health.getActivitySummaryToday()
const activity = JSON.parse(result)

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
const result = await Health.getRecentWorkouts(7)
const workouts = JSON.parse(result)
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

## Last night's sleep summary

```js
const result = await Health.getLastSleepDetail()
const sleep = JSON.parse(result)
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

### Last night's sleep and vital signs

Use the combined method when you need sleep stages, sleeping heart rate, and respiratory rate together:

```js
const result = await Health.getLastSleepHealthDetail()
const detail = JSON.parse(result)

this.sleepHeartRate = detail.heartRate.average == null
  ? "--"
  : Math.round(detail.heartRate.average) + " bpm"
this.sleepRespiratoryRate = detail.respiratoryRate.average == null
  ? "--"
  : detail.respiratoryRate.average.toFixed(1) + " breaths/min"
```

Pass a day offset to query the previous night:

```js
const result = await Health.getSleepHealthDetail(1)
const previousNight = JSON.parse(result)
```

`daysAgo` uses `0` for the latest night, `1` for the previous night, and so on. It's clamped to `0...30`. Each night uses a local-time window from 6:00 PM to 6:00 PM the next day; the returned `startDate` and `endDate` still mark the actual sleep segments for that night. `Health.getLastSleepHealthDetail()` is equivalent to `Health.getSleepHealthDetail(0)`.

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

## Sleep segments from the last 48 hours

Read raw segments when you need to draw a timeline:

```js
const result = await Health.getSleepData()
this.sleepSegments = JSON.parse(result)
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

## When there is no data

- The user may not have authorized that data type.
- The device may not have a matching record yet.
- Data from Apple Watch and other devices can take time to sync to the iPhone.
- A background widget can't request new permission; it can only read data already authorized in the main app.

Use `try...catch` and provide fallback content. Don't assume every method returns a record.

## Quick reference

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
