---
sidebar_position: 5
---

# Button

Button runs a short piece of JavaScript after the user taps it. Use it to change state, record an action, or trigger an App Intent.

## Pick the right kind of tap

| Goal | Use |
| --- | --- |
| Run JavaScript after a tap | **Button** |
| Open a website or app after a tap | A [Stack](./stack.md#make-a-container-tappable) with Open URL |

:::warning Button can't open a URL directly
Button is built on App Intent and only runs code. To navigate, make a `vstack`, `hstack`, `zstack`, `tstack`, or `grid` tappable.
:::

:::warning System limits
Button in a Home Screen widget requires iOS 17 or later. Lock Screen widgets and Live Activities can't contain this kind of tappable Button.
:::

## Quick start

1. Add **button**.
2. Put `text`, `icon`, or `image` inside it to define its appearance.
3. Enter the JavaScript to run in the Button's Content field.

After the code finishes, Omni asks the system to refresh the widget so the new state can appear.

:::warning Don't put a loop container inside a Button
Avoid placing a `vstack`, `hstack`, `zstack`, or `grid` with a loop data source inside a Button. This nesting may fail to appear in some widgets. Keep the Button label to `text`, `icon`, `image`, or another simple layout without a loop, and place the loop container outside the Button.
:::

## Main JS vs. Button code

| | Main JS | Button code |
| --- | --- | --- |
| Runs | When the widget refreshes | When the user taps |
| Best for | Fetching data and assigning `this.xxx` | Changing state or triggering an action |
| Suggested length | May contain the full data flow | Keep it short, usually a few lines |

## A reliable page-switching pattern

Button is built on App Intent. After a tap, Omni stores the Button Content and runs that call at the end of the main JS while generating the new timeline. The final output includes any `this.xxx` changes made by the button handler.

For a multi-page widget, use this structure:

1. Define `applyView()`, page data loaders, and `btnX()` in the main JS.
2. Keep Button Content to one handler call, such as `await btnWeather()`.
3. In the handler, update the index and page visibility first, persist the index, and then initialize the target page's data.
4. On a normal run, restore the previous index from `Config`.

Don't copy a full data pipeline into every Button, and don't rely on the legacy `$done()` insertion pattern.

### Main JS: update the index, persist state, and initialize data

```js
const VIEW_HOME = 0
const VIEW_WEATHER = 1

this.index = Number(Config.get("index", VIEW_HOME))

function applyView(index) {
  // 1. Update the current index and page visibility
  this.index = index
  this.homeHidden = index === VIEW_HOME ? 0 : 1
  this.weatherHidden = index === VIEW_WEATHER ? 0 : 1

  // 2. Persist the index for the next timeline
  Config.set("index", index)
}

async function loadWeather(forceRefresh) {
  let cache = Config.get("weatherCache", null)
  const fresh = cache && Date.now() - cache.fetchedAt < 15 * 60 * 1000

  if (!fresh || forceRefresh) {
    const current = await Weather.current()
    cache = {
      temperature: Math.trunc(current.temperature.value),
      icon: current.symbolName,
      fetchedAt: Date.now()
    }
    Config.set("weatherCache", cache)
  }

  this.temperature = cache ? cache.temperature : "--"
  this.weatherIcon = cache ? cache.icon : "questionmark"
}

async function initializePage(index, forceRefresh = false) {
  applyView(index)

  // 3. Initialize only the data needed by the target page
  if (index === VIEW_WEATHER) {
    try {
      await loadWeather(forceRefresh)
    } catch (error) {
      console.error("Weather initialization failed:", error)
      this.temperature = "--"
      this.weatherIcon = "exclamationmark.triangle.fill"
    }
  }
}

async function btnHome() {
  await initializePage(VIEW_HOME)
}

async function btnWeather() {
  await initializePage(VIEW_WEATHER, true)
}

// Restore the last page and prefer cached data on a normal refresh
await initializePage(this.index)
```

Set the two Buttons' Content fields to:

```js
await btnHome()
```

```js
await btnWeather()
```

### Switch pages with Hidden, not just opacity

Bind the home container's Hidden property to `${homeHidden}` and the weather container's Hidden property to `${weatherHidden}`:

- `0`: show the page and render its children.
- `1`: hide the page. Its subtree isn't instantiated and can't intercept taps.

Setting opacity to `0` may leave the layout and hit-testing area in place, so it isn't suitable for whole-page switching.

### Where the index and cache belong

- Store page indexes, weather caches, and other widget-owned data in `Config`.
- Use `getValue` / `setValue` only when each Home Screen slot of the same widget type intentionally needs its own state.
- Don't use a global variable for state that must survive refreshes. Every widget timeline runs in a new JavaScript context.

:::warning Omni's Promise has no static combinators
Bridge results support `await`, but `Promise.all()`, `Promise.race()`, and `Promise.allSettled()` aren't available. Await each bridge call separately and provide error handling or a cached fallback:

```js
const current = await Weather.current()
const hourly = await Weather.hourly(6)
const daily = await Weather.daily(5)
```
:::

## Check a Button with MCP

`validate_js` only checks syntax. Use `run_js` when you need to verify bridge calls, state, and logs:

1. Read the latest main JS with `get_widget`.
2. Append the Button Content to the main JS, for example `await btnWeather()`.
3. Call `run_js` with the same `widgetId` and widget type.
4. Check `logs` for `[error]`, then confirm the index, Hidden variables, and page data in `dataJSON`.
5. Run every Button separately and test at least one full cycle, such as “Overview → Weather → Calendar → Overview.”

A common debugging mistake is checking only the index and ignoring `logs`. A data initializer may throw after the page state changes, leaving the previous timeline on screen.

:::warning Always inspect the result after changing or running JS
Don't treat a completed `replace_jscode`, `patch_widget`, or `run_js` call as proof that the code worked:

- Check the tool's top-level error state and `errors` first.
- When executing JS, inspect the complete `logs`, not only the final `[result]`.
- Confirm that key variables exist in `dataJSON`, have the expected types, and aren't unexpected `"--"` values, empty arrays, or stale cached values.
- If you find `[error]`, a JavaScript exception, or missing key output, fix it and run the code again before reporting success.
:::

## Example: toggle a favorite

Main JS reads the state:

```js
this.icon = getValue("favorite") || "heart"
```

Button Content toggles it:

```js
const current = getValue("favorite") || "heart"
setValue("favorite", current === "heart" ? "heart.fill" : "heart")
```

Add an Icon inside the Button and set its Content to `${icon}`. Each tap switches between an outline and filled heart.

## Common properties

| Property | What it does |
| --- | --- |
| Children | The text, symbol, or image shown by the Button |
| Content | JavaScript to run after a tap |
| Style | `plain` has no border; `noflash` doesn't flash; `normal` uses the system style |
| Background / Corner radius | Changes the Button's appearance |
