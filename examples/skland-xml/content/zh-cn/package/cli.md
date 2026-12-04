---
title: CLI 命令行参考
description: 使用 @eihrteam/xml 内置的 xml convert 命令行工具在文件或标准输入输出之间转换 json、xml 与 submit-json。
order: 4
pageType: reference
---

安装 `@eihrteam/xml` 后，包会在 `node_modules/.bin`（或全局可执行路径）中注册 `xml` 命令。你可以直接用它在 `json`、`xml` 和 `submit-json` 三种格式之间做文件转换或标准流管道处理。

## 命令语法

```sh
xml convert --from <format> --to <format> [--input <path>] [--output <path>]
xml --help
```

不传子命令或传入 `-h` / `--help` 时，CLI 会向标准输出打印帮助说明并以状态码 `0` 退出。

## 选项列表

`xml convert` 支持以下五个命令行选项（全部支持单字母短参数）：

| 选项 | 短参数 | 必填 | 说明 |
| --- | --- | --- | --- |
| `--from <format>` | `-f` | 是 | 输入格式，必须为 `json`、`xml` 或 `submit-json` |
| `--to <format>` | `-t` | 是 | 输出格式，必须为 `json`、`xml` 或 `submit-json` |
| `--input <path>` | `-i` | 否 | 输入文件路径；省略时从 `stdin` 读取（若未重定向则报错） |
| `--output <path>` | `-o` | 否 | 输出文件路径；省略时写入 `stdout` |
| `--help` | `-h` | 否 | 打印帮助文本并以 `0` 退出 |

<Callout type="info" title="与库函数之间的差异">
CLI 的 `--from` / `--to` 使用 `json` 表示展示态 Wiki JSON（对应库的 `'wiki-json'`），并原生支持 `submit-json`。但 CLI 当前（`v1.0.0`）不提供 `--reference`、`--no-wrap` 等渲染选项；如需复用原有组件 ID 或输出无外层信封的 `InfoItem`，请改用 Node.js API。
</Callout>

## 标准流与退出码

- **正常输出**：未指定 `--output` 时，转换结果写入 `stdout`，退出码为 `0`。
- **警告信息**：转换产生的非致命 `warnings` 会逐条以 `Warning: <message>` 格式写入 `stderr`，不污染 `stdout`，也不改变退出码 `0`。
- **错误输出**：未知命令、缺少参数、非法格式名、TTY 无输入或转换器抛出异常时，CLI 向 `stderr` 输出错误并以退出码 `1` 退出（转换失败时未捕获的 `XmlWikiConversionError` 也会导致非零退出码）。
- **同格式透传**：当 `--from` 与 `--to` 相同，CLI 直接原样回写输入文本，不执行解析或校验。

## 示例

以下展示本地文件转换、标准输入输出管道以及脚本校验三种常见 CLI 用法。

### 将下载的展示态 JSON 转为 XML

```sh
pnpm exec xml convert --from json --to xml --input item-info.json --output item.xml
```

### 将修改后的 XML 转为提交态 JSON

```sh
pnpm exec xml convert -f xml -t submit-json -i item.xml -o item-update.json
```

### 通过标准输入输出管道校验一份 XML

省略 `--input` 和 `--output` 时，可以配合管道直接验证文件是否能通过转换器校验：

```sh
cat draft.xml | pnpm exec xml convert -f xml -t json > /dev/null
```

如果 `draft.xml` 存在结构或字段错误，命令将返回非零退出码并在 `stderr` 打印具体异常信息。

## 另见

- [安装与概览](../overview/)：查看安装方式与格式转换矩阵
- [`convert()` 与转换函数](../convert/)：了解如何在代码中传入 `referenceJson` 和 `wrapInfoRoot`
- [快速上手](../../guides/quick-start/)：用 CLI 完成第一次往返转换
- [Language Server Protocol 概览](../../lsp/overview/)：了解配套的 `skland-xml-language-server` 可执行命令
