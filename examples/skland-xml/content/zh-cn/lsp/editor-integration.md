---
title: 编辑器接入指南
description: 在 Monaco Editor、Ace Editor、VS Code 与 Chromium MV3 扩展中集成 @eihrteam/xml-lsp 的语言服务。
order: 2
pageType: guide
---

`@eihrteam/xml-lsp` 为常见的桌面和浏览器编辑器提供开箱即用的客户端适配器与打包脚本。本指南说明如何部署同源 Module Worker，并在 Monaco、Ace、VS Code 与 Chromium MV3 扩展中完成接入。

## 目标与前置

完成本指南后，你可以在目标编辑器中获得完整的森空岛 Wiki XML 诊断、补全、悬停、折叠、关联重命名与安全格式化支持。

- 浏览器宿主需先把 `@eihrteam/xml-lsp/worker` 对应的脚本产物复制到应用的**同源静态目录**（例如 `/workers/xml-worker.js`），并使用 `{ type: "module" }` 启动 Dedicated Worker。
- 所有客户端与服务端统一使用 UTF-16 字符偏移；单个客户端会话可以同时服务多个打开的文档。

## 在 Monaco Editor 中接入

Monaco 适配器（`@eihrteam/xml-lsp/monaco`）直接注册原生 LSP provider，不依赖沉重的 VS Code Workbench 兼容层。

### 1. 注册语言并创建客户端

注册语言 ID `skland-xml`，启动同源 Module Worker，并把模型绑定到客户端：

```ts
import * as monaco from "monaco-editor";
import { createMonacoClient } from "@eihrteam/xml-lsp/monaco";

const languageId = "skland-xml";
monaco.languages.register({ id: languageId });

const worker = new Worker("/workers/xml-worker.js", { type: "module" });
const client = await createMonacoClient(monaco, worker, languageId);

const model = monaco.editor.createModel(
  "<sklandDocument/>",
  languageId,
  monaco.Uri.parse("inmemory:///page.skland.xml"),
);
const attachment = client.attachModel(model);
```

### 2. 处理高亮与资源释放

- 按需为 `skland-xml` 注册 XML 的 Monarch 语法高亮；若使用精简后的自定义 Monaco 构建，需确保已引入悬停、补全、代码操作等对应编辑器贡献模块。
- 调用 `attachment.dispose()` 可关闭单个模型的 LSP 文档；当模型销毁或切换到其他语言时，适配器也会自动解除绑定。
- 页面或工作台关闭时，调用 `await client.dispose()` 彻底终止 Worker。

## 在 Ace Editor 中接入

Ace 适配器（`@eihrteam/xml-lsp/ace`）直接对接 Ace 的会话、补全器与提示框，并支持通过原生片段管理器按 `Tab` 键在占位符间跳转。

### 1. 加载扩展并绑定编辑器

确保已加载 XML mode 与 `ext-language_tools`，同时关闭 Ace 自带的 XML Worker 以免内置诊断与 LSP 诊断互相覆盖：

```ts
import ace from "ace-builds";
import "ace-builds/src-noconflict/ext-language_tools.js";
import { createAceClient } from "@eihrteam/xml-lsp/ace";

editor.session.setOption("useWorker", false);

const worker = new Worker("/workers/xml-worker.js", { type: "module" });
const client = await createAceClient(ace, worker);
const attachment = client.attachEditor(editor, "inmemory:///page.skland.xml");

// 全文格式化，传 true 则仅格式化当前选区
await attachment.format();
```

### 2. 多文档与异常取消处理

- 多文档宿主可以为 `attachEditor()` 的第二个参数传入一个从 `EditSession` 映射到 URI 的函数，在切换文档时自动同步。
- Monaco 与 Ace 两个适配器均支持在最后一个参数传入 `{ signal, onUnexpectedClose }`：取消 `signal` 会立即终止 Worker；如果 Worker 在初始化后意外崩溃，适配器会自动清空诊断并回调 `onUnexpectedClose`（宿主仍需调用 `dispose()` 清理编辑器监听器）。

## 在 VS Code 中接入

`@eihrteam/xml-lsp` 源码仓库内置了桌面版 VS Code 扩展，使用 Node.js stdio 传输和 `vscode-languageclient` 与本地服务通信：

1. 在 `EIHRTeam/xml-lsp` 仓库根目录运行构建与打包命令：

```sh
pnpm build && pnpm package:vscode
```

2. 安装生成的 `dist/skland-xml-0.1.0.vsix` 扩展包。
3. 扩展注册的语言 ID 为 `skland-xml`，默认自动关联 `*.skland.xml` 文件。普通 `.xml` 文件可以手动切换右下角语言模式，或在项目的 `.vscode/settings.json` 中通过 `files.associations` 绑定到 `skland-xml`。

## 在 Chromium MV3 扩展中接入

浏览器扩展环境受 Strict CSP 与同源 Worker 策略约束，接入时需遵守以下规则：

- **随包分发资源**：在默认扩展 CSP 下，所有脚本、编辑器资源、编译后的 Schema 元数据以及 Worker 模块必须随扩展包静态分发，不使用 `Blob:` URL 或内联脚本。
- **扩展页面直接启动 Worker**：扩展弹出页或独立扩展页（例如仓库构建产物 `examples/dist/chromium-extension`）可直接创建并管理自己的 Dedicated Worker，在页面关闭时释放 Worker。
- **Content Script 通过扩展源 iframe 承载**：网页源的 Content Script 无法直接从扩展路径实例化 Worker（受同源策略限制）。正确的做法是在目标页面注入一个扩展源的 `<iframe>`，由该 `<iframe>` 内的编辑器创建并连接 Worker。

## 验证结果

接入完成后，打开一份包含已知错误的 `.skland.xml` 文档（例如写 `<color value="red">`）检查以下四项：

1. 编辑器在非法属性值位置立即标出错误波浪线，悬停时显示允许的 20 个预设色值说明。
2. 在 `<sklandDocument>` 内输入 `<` 后弹出上下文子元素补全列表。
3. 执行格式化命令后，容器缩进恢复为 4 空格，但段落文本内的空格与 `xml:space="preserve"` 子树保持原样。
4. 修改开始元素的名称时，对应的结束元素名称同步联动更新。

## 下一步

- [语言服务与 Server API 参考](../api/)：查看无编辑器场景下如何直接调用 `createXmlLanguageService()` 或 `connectBrowserClient()`
- [架构、诊断范围与运行边界](../architecture-and-limits/)：了解分析预算、诊断上限与故障恢复细节
- [Agent 接入指南](../../guides/agent-integration/)：在 Node.js 自动化脚本中复用语言服务做精准报错定位
