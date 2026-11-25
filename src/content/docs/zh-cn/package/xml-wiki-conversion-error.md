---
title: XmlWikiConversionError
description: 了解 @eihrteam/xml 导出的 XmlWikiConversionError 错误类、与其他原生异常的边界以及推荐的错误捕获模式。
order: 5
pageType: reference
---

`XmlWikiConversionError` 是 `@eihrteam/xml` 导出的专用错误类，继承自 JavaScript 原生 `Error`。转换器在解析 XML、解析 JSON、校验中间模型或复用参考 JSON 过程中遇到的所有格式与结构错误，均以该错误类抛出。

## 语法与属性

```ts
export class XmlWikiConversionError extends Error {
  constructor(message: string)
}
```

- `error.name`：固定为 `"XmlWikiConversionError"`。
- `error.message`：面向排查的英文错误消息字符串，通常会包含出错元素名、属性名、行列坐标或组件 ID。
- `error instanceof XmlWikiConversionError`：返回 `true`。
- `error instanceof Error`：返回 `true`。

<Callout type="info" title="无独立错误码字段">
`@eihrteam/xml` v1.0.0 的 `XmlWikiConversionError` 仅携带 `name`、`message` 和 `stack`，不附加结构化 `code` 或行列号属性。如果需要带精确行列号与 `code` 字段的诊断对象，请使用 `@eihrteam/xml-lsp` 的语言服务。
</Callout>

## 与其他错误类型的边界

调用 `@eihrteam/xml` API 时，除了 `XmlWikiConversionError` 外，还有两类调用层错误使用标准错误类型抛出：

| 错误类型 | 触发场景 | 典型消息模式 |
| --- | --- | --- |
| `XmlWikiConversionError` | XML 语法/结构错误、JSON 语法/字段错误、表格几何错误、对话分支顺序错误、环引用、无有效 `referenceJson` | 全部 140+ 条领域校验消息，详见[报错参考](../../errors/xml-syntax-and-structure/) |
| `TypeError` | `convert()` 收到不支持的 `from`/`to` 值，或 `from: 'xml'` 但 `source` 非字符串 | `XML input must be a string.`、`Unsupported input format: ...` |
| `Error` | `wikiJsonToXmlBatch()` 或 `xmlToWikiJsonBatch()` 中某一项失败时的外层包装错误 | `wikiJsonToXmlBatch entry <index> failed: <message>` |

## 示例

在业务代码或脚本中区分文档内容错误与调用参数错误：

```ts
import { XmlWikiConversionError, xmlToSubmitJson } from "@eihrteam/xml";

try {
  const { text } = xmlToSubmitJson(draftXml, { referenceJson });
  saveDraft(text);
} catch (err) {
  if (err instanceof XmlWikiConversionError) {
    // 文档本身不符合规范，将消息反馈给作者或 Agent 修复
    console.error("文档校验失败：", err.message);
  } else {
    // 非预期的运行时或调用参数异常
    throw err;
  }
}
```

## 另见

- [XML 语法与文档结构错误](../../errors/xml-syntax-and-structure/)：按类别查阅全部报错消息与修正方法
- [API、批量与杂项错误](../../errors/api-and-batch/)：查阅 `TypeError` 与批量包装错误
- [架构、诊断范围与运行边界](../../lsp/architecture-and-limits/)：了解 `@eihrteam/xml-lsp` 如何将 `XmlWikiConversionError` 映射为 `conversion-error` 诊断
