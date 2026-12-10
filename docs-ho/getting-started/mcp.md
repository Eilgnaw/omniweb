---
sidebar_position: 8
---

# MCP 本地服务

电脑上的 MCP 客户端可以通过局域网查询、新建和编辑鸿蒙卡片，也可以校验布局、查看 PNG 预览和恢复版本。

## 连接

1. 将电脑和鸿蒙设备连接到同一个 Wi-Fi。
2. 在鸿蒙 App 打开「设置 → MCP 本地服务」，开启服务。
3. 点「复制自然语言配置」，粘贴到 AI 客户端的对话里，让它添加 MCP 服务并检查连接。也可以复制客户端配置或 Codex CLI 配置命令。连接使用 Streamable HTTP，地址格式为 `http://<设备 IP>:8081/mcp`。
4. 保持 App 在前台。连接成功后，先用 `get_guide` 查看指南，再用 `list_widgets` 查询本机卡片。

使用 Codex CLI 时，在同一个终端中执行复制的命令并启动 Codex，让客户端读取该终端里的 Token。

配置包含连接 Token。重置 Token 后，在客户端换用新配置。设备切换网络后，以页面显示的新地址为准。

:::warning 只连接可信客户端
连接 Token 可以读取和修改本机卡片。不要把配置粘贴到公开对话、工单或不可信客户端；怀疑泄露时，请立即在 App 中重置 Token。
:::

## 用鸿蒙布局创建和编辑卡片

新建桌面卡片时，`kind` 填 `desk`，`dimension` 可填 `1*2`、`2*2`、`2*4`、`4*4` 或 `6*4`。锁屏卡片用 `lock`，规格为 `lock_1*1` 或 `lock_1*2`。

`create_widget` 的 `text` 可以直接填文本。自定义布局时，把下面的鸿蒙布局作为 `layout` 参数的 JSON 字符串传入，或让客户端调用 `get_guide` 的 `layout-json` 主题获取示例。

```json
{
  "type": "Stack",
  "attrs": { "width": "100%", "height": "100%" },
  "child": [
    {
      "type": "Text",
      "attrs": { "content": "你好，鸿蒙", "width": "50%" }
    }
  ]
}
```

此处的层叠容器铺满卡片，文本宽度为容器可用宽度的一半。宽和高也支持数值、`auto`、`16vp` 之类的带单位长度和 `${...}` 变量。占位的「最小占位」和仪表的「环宽」要使用大于零的固定长度。

继续编辑时，先调用 `get_widget` 获取当前的 `revision` 和节点 ID，再用 `patch_widget` 提交同一张卡片的变更。若提示修订冲突，重新读取后按最新布局调整。卡片的布局和代码仍受作者授权限制。

## 预览和恢复

- 在 `patch_widget` 传入 `dryRun: true`，先校验修改并查看 PNG。用 `render_widget_preview` 查看已保存卡片，也可以传入 `testData` 测试变量绑定。
- 用 `list_widget_versions` 查找历史版本，再通过 `restore_widget_version` 恢复。恢复也需要最新的 `revision`。
- 按住 MCP 指示器左侧的图标或文字，可以拖动指示器。编辑完成后调用 `finish_editing`，也可以点指示器上的「结束编辑」解除编辑保护。

## 远程 JavaScript

`validate_js` 只检查卡片脚本的语法。在设置中开启「允许远程运行 JavaScript」后，客户端可通过 `run_js` 执行脚本。预览中显式指定 `executeJS: true` 也需要开启此开关。

远程运行可以使用卡片支持的系统接口。给 `run_js` 传入 `widgetId` 后，脚本可以读取对应卡片的配置和文件，因此只应向可信客户端开放。

每次远程运行最多等待 4.5 秒。发生超时后，需要等上一次运行结束，才能继续执行新的 JavaScript。
