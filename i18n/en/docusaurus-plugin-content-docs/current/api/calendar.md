---
sidebar_position: 9
---

# Calendar

`Calendar` reads system calendars, events, and source information, and also provides lunar-date and date-difference helpers. The new read APIs return JavaScript objects directly; the legacy string API remains available.

| Goal | Use |
| --- | --- |
| Request calendar access | `Calendar.requestAccess()` |
| Read calendar events | `Calendar.events()` |
| List calendars and sources | `Calendar.calendars()` |
| Check authorization | `Calendar.authorizationStatus()` |
| Display today's lunar date | `Calendar.lunarDate()` |
| Count down to a birthday or holiday | `daysUntilSolar()` / `daysUntilLunar()` |
| Count days between dates | `daysBetween()` / `daysFromNow()` |

## Authorization

The new read APIs don't show a permission prompt automatically. Explicitly request Full Access once in the main app editor:

```js
const status = Calendar.authorizationStatus()
if (status !== "fullAccess") {
  const granted = await Calendar.requestAccess()
  if (!granted) {
    console.error("Full calendar access wasn't granted")
    return
  }
}
```

`authorizationStatus()` can return `notDetermined`, `restricted`, `denied`, `writeOnly`, `fullAccess`, or `unknown` for a future system status.

:::warning A widget can't request access for the first time
A background widget can't show the system permission prompt. Call `requestAccess()` in the main app first. Without Full Access, `events()` and `calendars()` reject immediately and don't request access automatically.
:::

## List calendars and sources

```js
const calendars = await Calendar.calendars()
const work = calendars.find(item => item.title === "Work")
console.log(work.calendarIdentifier, work.source.title)
```

Each calendar object contains:

| Field | Content |
| --- | --- |
| `calendarIdentifier` | EventKit calendar identifier |
| `title` | Calendar name |
| `type` | `EKCalendarType` raw value |
| `allowsContentModifications` | Whether content can be added, removed, or changed |
| `isSubscribed` / `isImmutable` | Whether the calendar is subscribed / immutable |
| `cgColor` | Hex color string |
| `supportedEventAvailabilities` | Supported availability bitmask |
| `allowedEntityTypes` | Supported EventKit entity bitmask |
| `source` | Account source with `sourceIdentifier`, `title`, and `sourceType` |

`calendarIdentifier` can change after a full sync, so don't treat it as a permanent ID.

## Read event objects

With no options, `events()` reads seven days starting at midnight today. It returns at most 50 events, includes all-day events, doesn't require alarms, and deduplicates by default:

```js
try {
  this.events = await Calendar.events()
} catch (error) {
  console.error(error.code, error.message)
  this.events = []
}
```

You can also provide query options:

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

| Option | Type | Default | Content |
| --- | --- | --- | --- |
| `startDate` | `number` | Midnight today | Unix timestamp in milliseconds |
| `endDate` | `number` | Seven days after `startDate` | Unix timestamp in milliseconds; must be after `startDate` |
| `calendarIdentifiers` | `string[]` | All event calendars | Read only these calendars; an unknown identifier is an error |
| `includeAllDay` | `boolean` | `true` | Whether to include all-day events |
| `onlyWithAlarms` | `boolean` | `false` | Whether to return only events with alarms |
| `limit` | `number` | `50` | Positive integer, maximum `200` |
| `deduplicate` | `boolean` | `true` | Whether to merge the same event returned through multiple calendar sources |

The query range can't exceed 366 days. Results are filtered and deduplicated, sorted by `startDate` and `endDate`, then limited. Separate instances of a recurring event remain because their times differ.

## Event fields

`events()` returns ordinary JavaScript objects for EventKit's public data. Dates are Unix timestamps in milliseconds, enums keep their system `rawValue`, missing values are `null`, and empty collections are `[]`.

| Group | Fields |
| --- | --- |
| Identifiers | `eventIdentifier`, `calendarItemIdentifier`, `calendarItemExternalIdentifier` |
| Content | `title`, `location`, `notes`, `url` |
| Time | `startDate`, `endDate`, `creationDate`, `lastModifiedDate`, `occurrenceDate`, `timeZone`, `isAllDay` |
| State | `hasAlarms`, `hasRecurrenceRules`, `hasAttendees`, `hasNotes`, `availability`, `status`, `isDetached`, `birthdayContactIdentifier` |
| Relationships | `calendar`, `organizer`, `attendees`, `alarms`, `recurrenceRules`, `structuredLocation` |

Complex values continue to use EventKit property names:

- `organizer` / `attendees`: `url`, `name`, `participantStatus`, `participantRole`, `participantType`, and `isCurrentUser`.
- `alarms`: `relativeOffset`, `absoluteDate`, `structuredLocation`, and `proximity`.
- `recurrenceRules`: `calendarIdentifier`, `recurrenceEnd`, `frequency`, `interval`, `firstDayOfTheWeek`, and the recurrence date arrays.
- `structuredLocation`: `title`, `radius`, and `geoLocation`; coordinates include latitude, longitude, altitude, accuracy, course, speed, and timestamp.
- `calendar`: the same shape returned by `calendars()`, including nested `source` data.

The event source is included directly, so you don't need a second query:

```js
const event = (await Calendar.events())[0]
console.log(event.calendar.source)
// {
//   sourceIdentifier: "...",
//   title: "iCloud",
//   sourceType: 2
// }
```

## EventKit enum values

The API returns only system values and doesn't add `...Name` fields. Common mappings are:

| Field | Value mapping |
| --- | --- |
| `sourceType` | `0` Local, `1` Exchange, `2` CalDAV, `3` MobileMe, `4` Subscribed, `5` Birthdays |
| Calendar `type` | `0` Local, `1` CalDAV, `2` Exchange, `3` Subscription, `4` Birthday |
| Event `availability` | `-1` NotSupported, `0` Busy, `1` Free, `2` Tentative, `3` Unavailable |
| Event `status` | `0` None, `1` Confirmed, `2` Tentative, `3` Canceled |
| `participantStatus` | `0` Unknown, `1` Pending, `2` Accepted, `3` Declined, `4` Tentative, `5` Delegated, `6` Completed, `7` InProcess |
| `participantRole` | `0` Unknown, `1` Required, `2` Optional, `3` Chair, `4` NonParticipant |
| `participantType` | `0` Unknown, `1` Person, `2` Room, `3` Resource, `4` Group |
| Alarm `proximity` | `0` None, `1` Enter, `2` Leave |
| Recurrence `frequency` | `0` Daily, `1` Weekly, `2` Monthly, `3` Yearly |
| Recurrence `dayOfTheWeek` | `1` Sunday through `7` Saturday |

`supportedEventAvailabilities` is a bitmask: `1` Busy, `2` Free, `4` Tentative, and `8` Unavailable. `allowedEntityTypes` uses `1` for Event and `2` for Reminder.

## Error objects

The new Promises reject with an object:

```js
{
  code: "calendar_access_required",
  message: "...",
  field: "calendarIdentifiers", // May exist for an argument error
  status: "denied"              // Exists only for an access error
}
```

Common codes include `calendar_access_required`, `calendar_access_request_failed`, `calendar_invalid_option`, `calendar_invalid_range`, `calendar_range_too_large`, `calendar_invalid_limit`, `calendar_not_found`, and `calendar_query_failed`.

## Legacy string API

`getEvents()` keeps its existing behavior: it reads from now through the next month, requests access automatically, and returns a JSON string.

```js
try {
  const result = await Calendar.getEvents()
  const events = JSON.parse(result)
  this.events = events.slice(0, 3)
} catch (error) {
  console.error("Couldn't read calendar:", error)
  this.events = []
}
```

Each legacy event contains:

| Field | Content |
| --- | --- |
| `title` | Title |
| `startDate` / `endDate` | Start / end time strings |
| `notes` | Notes |
| `color` | Source calendar color as hex |

Set a VStack's Data Source to `${events[event]}`. Its children can display `${event.title}` and `${event.startDate}`. Prefer `events()` in new code.

## Display today's lunar date

```js
this.fullLunar = Calendar.lunarDate()
this.shortLunar = Calendar.getLunarDate()
```

- `lunarDate()` returns a more complete Chinese date.
- `getLunarDate()` returns a compact sexagenary year, month, and day string.

## Read lunar components

```js
this.year = Calendar.lunarYear()            // 1...60 in the sexagenary cycle
this.month = Calendar.lunarMonth()          // 1...12
this.day = Calendar.lunarDay()              // 1...30
this.isLeap = Calendar.isLunarLeapMonth()   // true / false
this.zodiac = Calendar.zodiac()             // Chinese zodiac
this.ganZhi = Calendar.ganZhi()             // Heavenly Stems and Earthly Branches
```

`lunarYear()` isn't a Gregorian year. Use `ganZhi()` when you need text such as “甲辰” or “丙午”.

## Count down to the next holiday

```js
this.springFestival = Calendar.daysUntilLunar(1, 1)
this.christmas = Calendar.daysUntilSolar(12, 25)
```

Arguments are month and day. The target date returns `0`; after it passes, the function counts to next year.

## Calculate date differences

```js
this.daysLeft = Calendar.daysFromNow("2030-01-01")
this.span = Calendar.daysBetween("2030-01-01", "2030-05-15")
```

- `daysFromNow()` returns target minus today: future is positive, past is negative.
- `daysBetween()` returns the second date minus the first.
- Dates may use `YYYY-MM-DD`, `YYYY/MM/DD`, or `YYYY.MM.DD`. A parse failure returns `0`.

## Convert Gregorian to lunar

```js
this.lunar = Calendar.lunarFromSolar("2030-02-03")
```

A parse failure returns an empty string.

## Quick reference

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
