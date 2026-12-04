---
title: submit-json（SubmitRoot）
description: 森空岛 Wiki 条目更新接口（item/update）使用的提交体 JSON 格式。
order: 7
pageType: glossary
---

**`submit-json`（`SubmitRoot`）**是森空岛 Wiki `item/update` 写入模型对应的 JSON 对象结构，顶层由提交说明 `commitMsg` 与条目对象 `item` 组成。

与公开读取模型 [`InfoItem` / `InfoRoot`](../info-root/) 相比，`submit-json` 在顶层携带 `commitMsg`（对应 XML 中的 `<commitMsg>` 元素），并在音频条目的 `audioList[*]` 中包含提交态临时 `id` 字段。转换器提供 `submitJsonToXml()`、`xmlToSubmitJson()`、CLI 的 `submit-json` 格式名等专用入口处理此模型。

## 另见

- [`InfoRoot` 与 `InfoItem`](../info-root/)
- [CLI 命令行参考](../../package/cli/)
- [从 JSON 迁移](../../guides/migrate-from-json/)
