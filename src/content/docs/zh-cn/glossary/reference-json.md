---
title: referenceJson
description: 在将 XML 渲染为 JSON 时用于尽量复用原有组件与块 ID 的参考 JSON 选项。
order: 8
pageType: glossary
---

**`referenceJson`** 是 `@eihrteam/xml` 的 JSON 渲染选项（定义于 `RenderJsonOptions`），接受一份同条目的原始 `InfoRoot`、`InfoItem` 或 `SubmitRoot`（字符串或对象），用于将修改后的 XML 转回 JSON 时复用未变更组件、选项卡、文档、块、列表项、表格行列与对话节点的既有 ID。

使用 `referenceJson` 不会向 XML 引入任何隐藏 ID 属性，XML 依然保持干净可读。参考对象的 `itemId` 必须与待渲染条目一致；若省略 `referenceJson`，转换器会根据输入模型确定性地生成全新 ID。

## 另见

- [`convert()` 与转换函数](../../package/convert/)
- [从 JSON 迁移](../../guides/migrate-from-json/)
- [循环引用与 ID 复用错误](../../errors/cycles-and-references/)
