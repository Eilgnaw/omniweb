---
sidebar_position: 7
---

# 农历日期

`Lunar` 可以把 JavaScript 毫秒时间戳转换成农历年月日。它适合制作春节、元宵、端午、中秋等农历节日卡片。

## 转换单个日期

```js
const lunar = await Lunar.getDate(Date.now())

let lunarText = `${lunar.month}月${lunar.day}日`
```

返回字段：

| 字段 | 内容 |
| --- | --- |
| `cyclicalYear` | 干支纪年序号，范围 `1...60` |
| `month` | 农历月份，范围 `1...12` |
| `day` | 农历日期，范围 `1...30` |
| `isLeapMonth` | 是否为闰月 |

## 批量转换

需要扫描多个日期时，使用批量接口：

```js
const start = new Date()
const timestamps = []

for (let i = 0; i < 30; i++) {
  timestamps.push(new Date(
    start.getFullYear(),
    start.getMonth(),
    start.getDate() + i,
    12
  ).getTime())
}

const lunarDates = await Lunar.getDates(timestamps)
```

返回数组顺序与传入时间戳顺序一致。一次最多转换 500 个时间戳。

只关心日期时，建议使用当天中午的时间戳，避免跨时区或夏令时边界影响日期。

## 示例：识别中秋节

```js
const lunar = await Lunar.getDate(Date.now())
let festival = ""

if (!lunar.isLeapMonth && lunar.month === 8 && lunar.day === 15) {
  festival = "中秋节"
}
```

匹配传统节日时通常应排除闰月，避免把闰月中的同一日期重复识别为节日。

## 速查

```js
Lunar.getDate(timestamp)       // Promise<object>
Lunar.getDates(timestamps)    // Promise<object[]>
```
