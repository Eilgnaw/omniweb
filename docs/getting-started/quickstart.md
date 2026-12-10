---
sidebar_position: 2
---

# 文档地图

第一次使用请先看[做出第一个小组件](./first-widget.md)。已经熟悉编辑器时，可以从这里按目标直接跳到答案。

## 常用语法

```text
${name}          普通值
${user.name}     对象字段
${list[0]}       数组项
${rows[row]}     容器的循环数据源
```

## 常用 JavaScript

```js
const data = await new Request("https://2f0.cn/api/omni").fetchJSON()

Config.set("count", 1)
const count = Config.get("count", 0)

const city = Setting.string("city") || "北京"

setUpdateFreq(30)
console.log(data)
```

## 小组件形态

| 位置 | 类型 | 适合展示 |
| --- | --- | --- |
| 主屏幕 | 小 / 中 / 大 | 天气、照片、日程、信息面板 |
| 锁屏 | 圆形 / 矩形 / 内联 | 简短状态、数字和进度 |
| 控制中心 | 按钮 / 开关 | 触发操作或切换状态 |
| 灵动岛与锁屏 | 实时活动 | 比赛、计时、配送等持续进度 |

## 按目标找组件

| 目标 | 组件 |
| --- | --- |
| 显示文字或 JavaScript 结果 | [文本](../components/text.md) |
| 显示照片、网络图或本地图片 | [图片](../components/image.md) |
| 显示 SF Symbol | [图标](../components/icon.md) |
| 显示时间、相对时间或倒计时 | [日期](../components/date.md) |
| 制作背景、胶囊或简单进度条 | [形状](../components/shape.md) |
| 点击后运行 JavaScript | [按钮](../components/button.md) |
| 组织横向、纵向、叠层或富文本布局 | [容器](../components/stack.md) |
| 推开相邻内容或添加分隔线 | [间隔](../components/spacer.md) / [分割线](../components/divider.md) |
| 固定列数并自动换行 | [网格](../components/grid.md) |
| 按数组重复一套布局 | [循环](../components/loop.md) |
| 显示系统样式进度 | [仪表](../components/gauge.md) |
| 绘制图表、路径或复杂图形 | [画布](../components/canvas.md) |
| 添加混合、模糊或缩放效果 | [视觉效果](../components/visual-effects.md) |

## 按目标找 API

| 目标 | 文档 |
| --- | --- |
| 发起 HTTP 请求 | [网络请求](../api/network.md) |
| 保存状态或读取用户设置 | [配置与设置](../api/config.md) |
| 控制刷新或实时活动 | [刷新与实时活动](../api/control.md) |
| 读取当前小组件信息或打开 URL | [小组件信息](../api/widget.md) |
| 查看调试输出 | [控制台](../api/console.md) |
| 获取设备、屏幕、电量或网络状态 | [设备信息](../api/device.md) |
| 获取坐标和地址 | [位置信息](../api/location.md) |
| 读取天气 | [天气](../api/weather.md) |
| 读取日历或计算农历 | [日历](../api/calendar.md) |
| 读取健康数据 | [健康](../api/health.md) |
| 读取或控制 Apple Music | [Apple Music](../api/music.md) |
| 读写本地或 iCloud 文件 | [文件管理](../api/fileManager.md) |
| 计算和格式化日期 | [日期与时间](../api/date.md) |
| 从网页 HTML 提取内容 | [HTML 解析](../api/html.md) |
| 在主 App 中显示弹窗、分享或网页 | [主 App 交互界面](../api/ui.md) |

## 分享与排错

| 目标 | 文档 |
| --- | --- |
| 导出、署名并限制编辑或转发 | [分享与编辑权限](./protected-sharing.md) |
| 数据没有显示 | [占位符语法](./placeholder.md) |
| 想确认代码执行到哪里 | [控制台](../api/console.md) |
| 想了解最近变化 | [更新日志](../changelog.md) |
