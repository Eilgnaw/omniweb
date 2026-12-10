---
sidebar_position: 5
---

# 按钮 Button

Button 在用户点击后运行一小段 JavaScript。适合切换状态、记录操作或触发 App Intent。

## 先判断该用哪一种点击

| 目标 | 使用 |
| --- | --- |
| 点击后运行 JavaScript | **Button** |
| 点击后打开网页或 App | 带“打开 URL”属性的 [Stack](./stack.md#让容器可点击) |

:::warning Button 不能直接打开 URL
Button 基于 App Intent，只负责运行代码。要跳转 URL，请让 `vstack`、`hstack`、`zstack`、`tstack` 或 `grid` 变成可点击容器。
:::

:::warning 系统限制
主屏幕小组件的 Button 需要 iOS 17 或更高版本。锁屏组件和实时活动不能放这种可点击 Button。
:::

## 最快用法

1. 添加 **button**。
2. 在 Button 里面放 `text`、`icon` 或 `image`，决定它的外观。
3. 在 Button 的“内容”里填写点击后运行的 JavaScript。

Button 代码运行完成后，Omni 会请求刷新小组件，让新状态显示出来。

:::warning 不要在 Button 里放循环容器
尽量不要把设置了循环数据源的 `vstack`、`hstack`、`zstack` 或 `grid` 放在 Button 里面。这种嵌套在部分小组件中可能无法显示。让 Button 只包含 `text`、`icon`、`image` 或其他不带循环的简单布局，并把循环容器放在 Button 外面。
:::

## 主 JS 与 Button 代码

| | 主 JS | Button 代码 |
| --- | --- | --- |
| 运行时机 | 小组件刷新时 | 用户点击时 |
| 主要用途 | 获取数据并设置 `this.xxx` | 修改状态或触发操作 |
| 建议长度 | 可以包含完整的数据流程 | 保持简短，通常几行 |

## 可靠的页面切换模式

Button 基于 App Intent。用户点击后，Omni 会暂存 Button 的“内容”，并在生成新时间线时把这段调用放到主 JS 末尾执行。最终输出会包含按钮处理函数对 `this.xxx` 的修改。

因此，多页面小组件推荐采用下面的结构：

1. 主 JS 定义 `applyView()`、页面数据加载函数和 `btnX()`。
2. Button 的“内容”只调用一个已定义的处理函数，例如 `await btnWeather()`。
3. 处理函数先更新 index 和页面显隐，再保存 index，最后初始化目标页数据。
4. 主 JS 初次运行时从 `Config` 恢复上次 index。

不要把完整的数据流程复制进每个 Button，也不要依赖旧的 `$done()` 插入方式。

### 主 JS：更新 index、保存状态、初始化数据

```js
const VIEW_HOME = 0
const VIEW_WEATHER = 1

this.index = Number(Config.get("index", VIEW_HOME))

function applyView(index) {
  // 1. 更新当前 index 和页面显隐
  this.index = index
  this.homeHidden = index === VIEW_HOME ? 0 : 1
  this.weatherHidden = index === VIEW_WEATHER ? 0 : 1

  // 2. 保存 index，供下一次时间线恢复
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

  // 3. 只初始化目标页需要的数据
  if (index === VIEW_WEATHER) {
    try {
      await loadWeather(forceRefresh)
    } catch (error) {
      console.error("天气初始化失败：", error)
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

// 普通刷新时恢复上次页面，优先读取缓存
await initializePage(this.index)
```

两个 Button 的“内容”分别填写：

```js
await btnHome()
```

```js
await btnWeather()
```

### 用 Hidden 切页，不要只改透明度

把首页容器的“隐藏”绑定到 `${homeHidden}`，天气页容器绑定到 `${weatherHidden}`：

- `0`：显示并渲染子组件。
- `1`：隐藏，子树不会被实例化，也不会参与点击命中。

仅把不透明度改为 `0` 仍可能保留布局和交互区域，不适合做整页切换。

### index 与缓存应该存在哪里

- 页面 index、天气缓存等属于小组件本身的数据，使用 `Config`。
- 只有明确需要“同一种小组件的每个桌面槽位各自保存状态”时，才使用 `getValue` / `setValue`。
- 不要用全局变量保存跨刷新状态；小组件每次时间线运行都是新的 JavaScript 上下文。

:::warning Omni 的 Promise 没有静态组合方法
Omni 提供的异步 API 支持 `await`，但不提供 `Promise.all()`、`Promise.race()` 或 `Promise.allSettled()`。请逐项等待，并为每项准备错误处理或缓存 fallback：

```js
const current = await Weather.current()
const hourly = await Weather.hourly(6)
const daily = await Weather.daily(5)
```
:::

## Button 没反应时

按下面的顺序检查：

1. 先在编辑器中运行主 JavaScript，确认控制台没有错误。
2. 确认 Button“内容”调用的函数已经在主 JavaScript 中定义，名称和大小写完全一致。
3. 在处理函数开头和结束位置加入 `console.log()`，确认点击后代码是否完整执行。
4. 检查需要跨刷新保留的状态是否已经写入 `Config` 或 `setValue()`。
5. 如果状态已经变化但界面没变，检查对应组件的占位符和“隐藏”属性。

每个 Button 都应单独点按一次；多页面小组件还应完整走一轮页面切换，确认每个页面都能进入和返回。

## 示例：切换收藏状态

主 JS 读取状态：

```js
this.icon = getValue("favorite") || "heart"
```

Button 内容切换状态：

```js
const current = getValue("favorite") || "heart"
setValue("favorite", current === "heart" ? "heart.fill" : "heart")
```

在 Button 里添加一个 Icon，把内容设为 `${icon}`。每次点击会在空心和实心爱心之间切换。

## 常用属性

| 属性 | 作用 |
| --- | --- |
| 子组件 | Button 显示的文字、图标或图片 |
| 内容 | 点击后执行的 JavaScript |
| 样式 | `plain` 无边框；`noflash` 不闪烁；`normal` 使用系统样式 |
| 背景 / 圆角 | 调整 Button 外观 |
