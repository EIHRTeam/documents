---
title: 更新日志
description: 记录 @eihrteam/xml 与 @eihrteam/xml-lsp 各发布版本的功能演进与格式变化。
order: 1
pageType: reference
---

本页按发布版本记录 `@eihrteam/xml` 转换器与 `@eihrteam/xml-lsp` 语言服务的演进历史。本站其余文档正文仅面向当前最新版本（`@eihrteam/xml` `v1.0.0` 与 `@eihrteam/xml-lsp` `0.1.1-rc.0`），不追溯历史版本差异。

## `@eihrteam/xml`

以下版本记录与 npm 包 `@eihrteam/xml` 的发布标签一一对应。

### v1.0.0（2026/11/18）

- 新增对话章节（`<chapter dialog="true">`），支持 `<message>`、`<text>`、`<image>`、`<branches>`、`<branch>` 与 `<divider>` 双向转换和完整结构校验。
- 保留对话 `<text>` 中的首尾空段落，并以 `<br></br>` 渲染段落边界。
- 扩展 `referenceJson` 匹配策略以覆盖对话发言、分支、分隔线、消息内容与对应文档块 ID。
- 升级运行时与开发依赖。

### v0.7.0（2026/11/17）

- 新增行内表情元素 `<emoji id="...">`（对应 JSON `gameIcon`）与行内注释元素 `<annotation>`（包含 `<title>` 与 `<content>`）。
- 新增 `EmojiInline` 与 `AnnotationInline` 公开类型，禁止注释递归嵌套与表格单元格内经由注释间接嵌套表格。
- 完善 `referenceJson` 对注释详情块及其内部组件的 ID 复用，并兼容样本中详情块 `parentId` 历史值。

### v0.6.1（2026/09/09）

- 将段落内显式换行（LF、CRLF、CR、`<br/>`、`<br></br>`）统一拆分为独立的 Wiki 文本块。
- 段落首尾空行会被裁剪，中间空行生成左对齐空正文块，并保留非空行的段落类型、对齐方式与行内样式。

### v0.6.0（2026/09/09）

- 新增 `RenderJsonOptions.referenceJson` 选项，支持在编辑 XML 转回 JSON 时复用组件、选项卡、文档、块、列表项、表格行列、音频与视频元素的既有 ID。
- 未提供 `referenceJson` 时改为基于输入模型确定性地生成 ID。
- 改进 XML 显式换行处理，构建工具由 `tsup` 迁移至 `tsdown`。

### v0.5.0（2026/08/25）

- 升级工程依赖并采用 TypeScript 7。
- 修复音频组件转换相关问题（包含 `v0.5.0-rc.1` 预发布验证）。

### v0.4.1（2026/07/24）

- 将 `<imgIntro>` 内的 `<description>` 升级为行内富文本解析，支持嵌套加粗、斜体、颜色等行内元素并按换行拆分为段落块。

### v0.4.0（2026/07/09）

- 新增外部视频块级元素 `<video kind="skland|bilibili" id="..."/>`，支持双向转换与校验。

### v0.3.4（2026/06/24）

- 修复 `<entry>` 条目引用元素的转换问题。

### v0.3.3（2026/05/02）

- 完善 Wiki JSON 列表渲染为 `<li>` 元素的测试覆盖，并修复 npm 发布工作流。

### v0.3.0 – v0.3.2（2026/04/30）

- 稳定 CLI 与核心 API 导出，补充包文档与发布配置。

### v0.1.1 – v0.2.0（2026/04/26 – 2026/04/27）

- 首个公开发布版本，确立 `<sklandDocument>` XML 格式与 `InfoRoot` / `InfoItem` / `SubmitRoot` 的本地双向转换基础能力。

## `@eihrteam/xml-lsp`（0.1.1-rc.0）

语言服务仓库处于初始发布周期，基于 `@eihrteam/xml@1.0.0` 与 XSD 1.0 规范构建，当前预发布版本包含以下特性：

- 推出纯本地 Language Server Protocol 3.17 实现，提供语法、XSD Schema 与转换器三层诊断、元素与属性补全、悬停文档、安全格式化、文档大纲、折叠区间、关联元素编辑、文档链接与显式 Quick Fix。
- 提供多入口导出：纯语言服务 `@eihrteam/xml-lsp`、共享服务 `@eihrteam/xml-lsp/server`、Node stdio 服务 `@eihrteam/xml-lsp/node`（含 CLI `skland-xml-language-server`）、浏览器 Worker `@eihrteam/xml-lsp/browser` 与 `@eihrteam/xml-lsp/worker`、无编辑器客户端 `@eihrteam/xml-lsp/browser-client`、Monaco 适配器 `@eihrteam/xml-lsp/monaco` 与 Ace 适配器 `@eihrteam/xml-lsp/ace`。
- 提供 VS Code 桌面扩展（关联 `*.skland.xml`）与支持 Strict CSP 的 Chromium MV3 扩展示例。

## 另见

- [npm 包安装与概览](../package/overview/)
- [Language Server Protocol 概览](../lsp/overview/)
- [XSD Schema](../schema/)
