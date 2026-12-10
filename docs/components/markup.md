---
sidebar_position: 13
draft: true
---

# Omni Widgets Markup（AWML）

:::warning 当前版本暂未开放
App Store 版本暂时关闭布局源码编辑和相关 MCP 接口。你现在不需要学习或使用 AWML；已有小组件会继续使用已保存的原生布局。
:::

本页保留为后续开放时的技术参考。AWML 用 XML 风格标签描述原生小组件布局，JavaScript 继续负责提供变量。

## 核心结构

每份源码只有一个 `<widget>` 根节点，`type` 必须与当前小组件类型一致：

```xml
<widget version="1" type="medium">
  <vstack width="0" height="0" alignment="leading" spacing="8" padding="16">
    <text width="0" height="0" font-size="16">${city}</text>
    <text width="0" height="0" font-size="32" color="#FFB800">${temperature}°</text>
  </vstack>
</widget>
```

JavaScript 在独立编辑器中提供变量：

```js
this.city = "杭州"
this.temperature = 26
```

未填写宽高时默认 24；`0` 表示自动尺寸。需要铺满背景时，使用根 `zstack`、背景 Shape 和独立内容容器。

## 编辑与保存行为

- 有效源码会更新预览，也会随小组件保存和导出。
- 源码错误时保留草稿和最后一次有效预览，并暂停可视化写入和保存。
- 点击诊断可以跳到错误行；修复后恢复同步。
- 可视化修改会更新源码，同时尽量保留未修改节点的格式和注释。
- 草稿只保存在当前设备。
- 源码编辑器使用与 JavaScript 编辑器相同的主题、行号、换行、撤销和重做能力。

## 支持的标签

`text`、`icon`、`image`、`date`、`vstack`、`hstack`、`zstack`、`tstack`、`grid`、`hgrid`、`shape`、`spacer`、`button`、`gauge`、`canvas`。

布局与动作行为沿用对应的原生组件。`button` 的 `value` 仍然是点击后执行的代码。

## 基本语法

- 所有标签必须闭合，属性值必须加引号。
- 空节点可以写成 `<icon value="sun.max.fill" />`。
- Text 的标签内容保留空格和换行；其他组件使用 `value` 属性。
- `&` 和 `<` 必须写成 `&amp;` 和 `&lt;`。
- 缺少 `id` 时会自动生成；空 ID 或重复 ID 会报错。新增节点不要复制已有 ID。
- 不支持 HTML、CSS、DOM、`script`、DTD 或自定义实体。

## 常用属性

| 属性 | 作用 |
| --- | --- |
| `name`、`value` | 编辑名称和组件内容 |
| `width`、`height` | 数字尺寸 |
| `font-size`、`font-name` | 字号和字体 |
| `color`、`background` | 单色或深浅色值，例如 `#FF0000`、`000000\|ffffff` |
| `padding`、`insets`、`spacing` | 整体留白、四边留白、子项间距 |
| `alignment`、`corner-radius`、`clip-shape` | 对齐、圆角、裁剪 |
| `opacity`、`hidden`、`rotation`、`offset-x`、`offset-y` | 显示状态与变换 |
| `data-source`、`columns` | 循环数据源和网格列数 |
| `open-url` | 对应组件的 URL 点击行为 |

`font-name` 和 `font-size` 可以使用变量绑定。数字尺寸和间距不接受变量绑定，也不能填写 CSS 单位。`${...}` 只读取变量路径，不执行 JavaScript 表达式。

## 循环

```xml
<widget version="1" type="medium">
  <vstack width="0" height="0" data-source="${rows[row]}">
    <text width="0" height="0">${row.title}</text>
  </vstack>
</widget>
```

`grid` 和 `hgrid` 最多包含一个模板组件。变量作用域与可视化编辑器一致，详见[循环](./loop.md)。

## 复杂属性

`foreground`、`background`、`shadow` 和 `text-stroke` 子节点保存现有属性 JSON。Canvas 使用 `commands` 子节点。CDATA 可以避免逐个转义 JSON 字符：

```xml
<widget version="1" type="small">
  <text width="0" height="0" font-size="24">${title}
    <foreground><![CDATA[{"1":"FF0000|0000FF","4":"lgradient","2":"topLeading","3":"bottomTrailing"}]]></foreground>
    <shadow><![CDATA[{"2":4,"3":0,"4":2}]]></shadow>
  </text>
</widget>
```

同一个属性不能同时使用简写属性和子节点。Canvas 的 `commands` 可以放指令数组，也可以放绑定整个数组的 JSON 字符串，例如 `"${drawing}"`。

## 实时活动与控制小组件

实时活动用 `<region name="...">` 声明区域。可用名称：`lockWidget`、`expandBottom`、`expandCenter`、`expandLead`、`expandTrail`、`compactLead`、`compactTrail`、`minimal`、`watch`。

```xml
<widget version="1" type="live">
  <region name="lockWidget"><text width="0" height="0">${status}</text></region>
  <region name="minimal"><icon value="timer" /></region>
</widget>
```

未提供的区域使用空布局，区域不能重复。推送仍只更新变量，不会因为使用 AWML 而执行 JavaScript。

控制小组件使用 `control-toggle`，支持 `title`、`image`、`state`、`color`、`url`、`code`：

```xml
<widget version="1" type="toggle">
  <control-toggle title="灯光" image="lightbulb.fill" state="${state}" code="${code}" />
</widget>
```

## AI 与 MCP 工作流

AWML 接口当前关闭，但 MCP 仍可以用语义化 Patch 编辑已经保存的原生布局。推荐顺序是：

1. `get_guide`：先读取 Agent 约束、组件和 JavaScript 接口说明。
2. `list_widgets` / `get_widget`：找到目标小组件，并取得语义化 `document` 和最新 `revision`。
3. `patch_widget`：按组件 ID 修改属性、插入、删除或移动节点；也可以在同一个原子批次中更新 JavaScript、Setting 和名称。
4. 视觉变化较大时先传 `dryRun: true`。App 会验证 Patch 并返回 PNG 预览，但不会保存或改变 revision。
5. 正式提交时继续传入 `get_widget` 返回的 `expectedRevision`。发生冲突后重新读取，不要创建重名副本。
6. 使用 `list_widget_versions` 查看历史，必要时通过 `restore_widget_version` 回滚。
7. 完整完成用户当前请求后调用一次 `finish_editing`，让 App 收起 Agent 状态并解除同组件编辑保护。迭代修改期间或等待用户查看预览时不要调用。

`validate_widget` 会把问题分为 Error 和 Warning。Error 会阻止保存；固定尺寸、主要布局使用 offset、动态文字可能溢出等问题会作为 Warning 返回，并附上组件 ID 和修复建议。

Agent 写入的 JavaScript 必须保持多行可读格式：使用 4 空格缩进、描述性变量名，并把数据读取、数据转换、变量输出和 Canvas 指令分段。压缩成一行或包含超长行的代码会被 MCP 拒绝。

预览默认使用测试数据或最近缓存，不会执行 JavaScript。只有明确传入 `executeJS: true`，并在 App 的 MCP 高级设置里允许代码执行后，才会调用真实桥接接口。

在 App 的 MCP 连接页选择“自然语言配置”，可以复制一段包含当前地址和 Token 的指令给 Agent。Agent 会按 Codex、Claude Code、Cursor 或其他客户端的实际配置方式添加服务，并用只读工具验证连接。

AWML 功能重新开放后，才需要使用 `get_markup_schema`、`validate_markup` 和 `markup` 参数。`markup` 与旧的 `layout/text` 参数互斥；校验不会保存小组件，也不会执行 JavaScript。

:::tip 布局原则
优先使用 Stack、对齐、间距、内边距和 Spacer，让 Text、Icon、Date、Stack、Grid、Button 和 Spacer 默认跟随内容。固定宽高仍然可用，但会收到 Warning；只有设计确实需要明确边界时才保留，不要用 offset 完成主要排版。Image、非背景 Shape、Gauge 和 Canvas 更常需要明确绘制区域。

全尺寸背景必须使用两个顶层同级 ZStack：第一个是设置背景色且只包含 Spacer 的背景层，第二个是只包含内容的内容层。不要把背景和内容放进同一个容器，也不要用指定组件画布宽高的 Rectangle 模拟背景。
:::

## 限制

- 源码最大 1 MiB。
- 最多 10,000 个节点。
- 最多 64 层嵌套。
- 不支持的源码版本会保留原文，并阻止重写。
