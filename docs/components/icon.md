---
sidebar_position: 3
---

# 图标 Icon

用 Icon 显示 Apple 的 SF Symbols，或内置的 Typicons、Captain Icon、Font Awesome Free、Material Icons 和 Ionicons。图标随 App 提供，可以离线用于桌面小组件、锁屏小组件和实时活动。

## 最快用法

1. 添加 **icon**。
2. 打开图标选择器，点击导航栏中间的图库名称切换图标库，再在库内搜索或浏览。
3. 点击图标即可更新预览，也可以在“内容”里输入完整图标 ID。

| 内容 | 结果 |
| --- | --- |
| `sun.max` | 太阳图标 |
| `cloud.rain` | 雨云图标 |
| `heart.fill` | 系统实心爱心 |
| `fa-regular:heart` | Font Awesome Free 空心爱心 |
| `ionicons:heart-outline` | Ionicons 轮廓爱心 |
| `${icon}` | 由 JavaScript 决定 |

选择器支持名称和关键词搜索，提供库内样式筛选与最近使用记录。编辑已有图标时会定位到所属库。左上角的信息按钮可以查看当前图标库的来源和许可。SF Symbols 的名称也可以在 Apple 网站查找。[Apple SF Symbols](https://developer.apple.com/sf-symbols/)

## 内置图标库

| 图标库 | 内容示例 | 范围 |
| --- | --- | --- |
| SF Symbols | `sf:heart.fill` 或 `heart.fill` | 当前系统支持的符号 |
| Typicons | `typicons:anchor` | 内置发行版的全部图标 |
| Captain Icon | `captain:001` | 使用原始编号，可通过名称和关键词查找 |
| Font Awesome Free | `fa-solid:house`、`fa-regular:heart`、`fa-brands:github` | Free 的 Solid、Regular 和 Brands |
| Material Icons | `material-baseline:home` | 经典 Filled／baseline 样式 |
| Ionicons | `ionicons:heart`、`ionicons:heart-outline`、`ionicons:heart-sharp` | Filled、Outline、Sharp 和实际提供的 Logo 图标 |

切换样式时选择对应的图标。各库提供的样式有所不同，选择器只展示该库实际支持的选项。控制中心按钮和开关使用 SF Symbols。

第三方图标支持尺寸、前景色、渐变、旋转、透明度和阴影，按原始比例缩放，并使用图标库提供的轮廓与线宽。SF Symbols 的系统字重、分层、调色板和多色设置按系统图标能力显示。

## 常用属性

| 属性 | 作用 |
| --- | --- |
| 内容 | 图标 ID、系统符号名称或 `${icon}` |
| 尺寸 | 图标大小，支持占位符 |
| 颜色 | 单色或渐变 |
| 粗细 | SF Symbols 从 `ultraLight` 到 `black` 的系统图标字重，支持占位符 |
| 渲染模式 | SF Symbols 的单色、分层、调色板或系统多色 |
| 调色板颜色 | 调色板模式使用前景色、辅助色和第三色 |
| 不透明度 | `0` 到 `1` |
| 旋转 / 偏移 | 调整角度和位置 |
| Blend Mode | 与下方内容混合；详见[视觉效果](./visual-effects.md#blend-mode) |

## 动态切换图标

```js
this.icon = "ionicons:heart-outline"
```

把 Icon 的内容设为 `${icon}`，即可由 JavaScript 返回完整 ID。同一个变量可以切换图标库。已有作品中的 `sun.max` 等系统名称继续可用。

如果名称无效或当前 App 尚未收录该图标，会显示问号占位图标并保留原内容。可重新选择图标或更新 App。导出、导入和历史恢复会保留图标 ID。

## 通过 MCP 查找图标

1. 调用 `list_icon_libraries` 获取可用库 ID 和样式。
2. 调用 `search_icons`，传入 `library`、`query` 和可选的 `style`。使用 `nextCursor` 继续分页。
3. 调用 `get_icon` 查看具体图标及可用属性，可设置 `includePreview` 获取预览。
4. 将返回的 `id` 用作图标组件的 `value`，通过现有组件创建或修改接口保存。

例如，`search_icons` 的参数可以写成下面这样。

```json
{"library":"fontawesome","query":"heart","style":"regular","limit":20}
```

`fa-regular:heart` 可以直接保存到 Icon 内容中。搜索结果与选择器共用图标目录。更换查询条件时从第一页开始；静态无效 ID 和不支持的属性会返回诊断。

## 图标粗细

粗细使用 SF Symbols 的系统字重。支持值按从细到粗排列：

```text
ultraLight / thin / light / regular / medium
semibold / bold / heavy / black
```

默认值是 `regular`。粗细支持占位符，例如：

```js
this.symbolWeight = "bold"
```

把粗细设为 `${symbolWeight}`。不支持的值会回退到 `regular`。

## 系统图标的多色模式

Icon 支持四种 SF Symbols 渲染模式：

| 模式 | 颜色来源 |
| --- | --- |
| `monochrome` | 使用前景色或渐变 |
| `hierarchical` | 从前景色生成不同强调层级 |
| `palette` | 使用前景色、辅助色和第三色，图标实际使用几层由 SF Symbol 决定 |
| `multicolor` | 使用 SF Symbol 自带的系统颜色 |

渲染模式和调色板颜色都支持占位符。例如：

```js
this.symbolMode = "palette"
this.secondaryColor = "FF9500"
this.tertiaryColor = "34C759"
```

把渲染模式设为 `${symbolMode}`，再在辅助色和第三色的手动输入中分别使用 `${secondaryColor}` 和 `${tertiaryColor}`。

不是所有 SF Symbol 都有多个颜色层。使用 `multicolor` 后仍显示单色，通常表示该图标没有内置多色版本；需要自定义颜色时改用 `palette`。

## 示例：显示天气图标

```js
const weather = await Weather.current()
this.icon = weather.symbolName
```

把 Icon 的内容设为 `${icon}`。WeatherKit 返回的 `symbolName` 可以直接使用。

:::tip 锁屏组件
锁屏圆形、矩形和内联组件通常以单色显示。优先使用轮廓清楚的 SF Symbol，避免依赖多种颜色表达含义。
:::
