---
title: API、批量与杂项错误
description: 排查调用 @eihrteam/xml 的 convert()、wikiJsonToXmlBatch()、xmlToWikiJsonBatch() 以及 CLI 参数时抛出的 TypeError 与 Error。
order: 8
pageType: error
---

除了文档校验相关的 `XmlWikiConversionError` 外，`@eihrteam/xml` 在参数类型不合法或批量转换中断时会抛出标准的 `TypeError` 或 `Error`。本页汇总这组调用层错误以及 CLI 参数校验失败时的退出行为。

## 类别总览

| 错误消息模式 | 错误类型 | 触发函数 |
| --- | --- | --- |
| `XML input must be a string.` | `TypeError` | `convert()` |
| `Unsupported input format: <from>` | `TypeError` | `convert()` |
| `Unsupported output format: <to>` | `TypeError` | `convert()` |
| `wikiJsonToXmlBatch entry <index> failed: <message>` | `Error` | `wikiJsonToXmlBatch()` |
| `xmlToWikiJsonBatch entry <index> failed: <message>` | `Error` | `xmlToWikiJsonBatch()` |

## `XML input must be a string.`

- **错误类型**：`TypeError`
- **问题原因**：调用 `convert(source, { from: "xml", to: "wiki-json" })` 时，`source` 不是字符串（例如传入了对象或 `undefined`）。
- **修复方式**：先确保 XML 内容已读取为 UTF-8 字符串再传入。

```ts
// 错误：直接传入了对象或未读取文本
// convert({ itemId: "1" }, { from: "xml", to: "wiki-json" });

// 正确：传入 XML 字符串
convert(xmlString, { from: "xml", to: "wiki-json" });
```

## `Unsupported input format: <from>` 与 `Unsupported output format: <to>`

- **错误类型**：`TypeError`
- **问题原因**：调用 `convert()` 时，在 `options.from` 或 `options.to` 中传入了 `'wiki-json'` 与 `'xml'` 之外的值——最常见的是把 CLI 的格式名 `'json'` 或 `'submit-json'` 传给了 `convert()`。
- **修复方式**：
  - 使用 `convert()` 时，仅传入 `'wiki-json'` 或 `'xml'`。
  - 涉及提交态 JSON 时，改用专用函数 `submitJsonToXml()`、`xmlToSubmitJson()`、`wikiJsonToSubmitJson()` 或 `submitJsonToWikiJson()`。

## `wikiJsonToXmlBatch entry <index> failed: <message>` 与 `xmlToWikiJsonBatch entry <index> failed: <message>`

- **错误类型**：`Error`（普通 `Error`，而非 `XmlWikiConversionError`）
- **问题原因**：`wikiJsonToXmlBatch()` 或 `xmlToWikiJsonBatch()` 在处理第 `index` 项（从 `0` 开始计数）时底层单条转换抛出异常。批量函数采用遇错即止策略，会把底层错误消息包装后重新抛出，整个批次不会返回部分结果。
- **修复方式**：
  - 根据消息中的 `index` 定位出错输入条目，并按 `<message>` 对应的错误类型排查（参考其他报错页）。
  - 如果业务希望「跳过单条错误并收集其余成功项」，请自行循环调用单条 `wikiJsonToXml()` 或 `xmlToWikiJson()` 并使用 `try / catch` 逐条收集结果。

## CLI 参数与输入错误（退出码 `1`）

使用 `xml convert` 命令行工具时，以下参数错误不会抛出 JavaScript 异常栈，而是向 `stderr` 打印 `Error: ...` 并以退出码 `1` 终止进程：

- `Error: Unknown command: <cmd>. Run with --help for usage.`：子命令不是 `convert`。
- `Error: Both --from and --to are required.`：缺少 `-f/--from` 或 `-t/--to`。
- `Error: Invalid --from format: <fmt>. Must be one of: json, xml, submit-json`（以及对应的 `--to` 错误）：格式名不在 `json`、`xml`、`submit-json` 中。
- `Error: No input provided. Use --input <path> or pipe data via stdin.`：未传 `--input` 且当前 `stdin` 是交互终端（未通过管道重定向输入）。

## 另见

- [`convert()` 与转换函数](../../package/convert/)：查阅所有单条与批量转换函数签名
- [`XmlWikiConversionError`](../../package/xml-wiki-conversion-error/)：了解错误类型边界与推荐捕获方式
- [CLI 命令行参考](../../package/cli/)：查阅 `xml convert` 选项与退出码约定
