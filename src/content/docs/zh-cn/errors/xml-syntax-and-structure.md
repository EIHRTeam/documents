---
title: XML 语法与文档结构错误
description: 排查 @eihrteam/xml 在解析 XML 语法、根元素、必填结构、<publicMeta>、纯文本元素与未知元素时抛出的错误。
order: 1
pageType: error
---

当输入的 XML 文档不符合良构语法、缺少必填顶层子元素，或在不允许的位置写入了未知元素时，转换器会在 XML 解析或模型渲染阶段抛出 `XmlWikiConversionError`。本页汇总这类文档骨架与语法相关的全部报错消息。

## 类别总览

| 错误消息模式 | 错误类型 | 触发阶段 |
| --- | --- | --- |
| `Invalid XML.` / 解析器语法错误消息 | `XmlWikiConversionError` | XML 解析 |
| `Expected root element <sklandDocument>.` | `XmlWikiConversionError` | XML 解析 |
| `Expected <tag> inside <parent>.` | `XmlWikiConversionError` | XML 解析 |
| `Invalid <publicMeta> JSON: <message>` | `XmlWikiConversionError` | XML 解析 |
| `<publicMeta> must contain a JSON object.` | `XmlWikiConversionError` | XML 解析 |
| `<subType> must include an id attribute.` | `XmlWikiConversionError` | XML 解析 |
| `Each <chapters> element must have a name attribute.` | `XmlWikiConversionError` | XML 解析 |
| `Each <chapter> element must have a name attribute.` | `XmlWikiConversionError` | XML 解析 |
| `Unsupported XML tag <tag> in content container.` | `XmlWikiConversionError` | XML 解析 |
| `Unsupported block tag <tag>.` | `XmlWikiConversionError` | XML 解析 |
| `Unsupported <nested> inside text-only <element>.` | `XmlWikiConversionError` | XML 解析 |
| `Unsupported paragraph kind '<kind>' for XML rendering.` | `XmlWikiConversionError` | XML 渲染 |
| `Unsupported block type '<blockType>'.` | `XmlWikiConversionError` | XML / JSON 渲染 |

## `Invalid XML.` 与 XML 语法解析错误

- **错误类型**：`XmlWikiConversionError`
- **问题原因**：输入文本为空、包含未闭合的元素、属性值缺少引号、或正文与属性中存在未转义的 `&` 和 `<` 字符，导致底层 XML 解析器报错。

错误写法：

```xml invalid
<?xml version="1.0" encoding="UTF-8"?>
<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>A & B</name>
        <cover/>
        <subTypes/>
    </metainfo>
    <description>未闭合段落
</sklandDocument>
```

修正写法：将特殊字符转义为 `&amp;`，并补齐闭合元素。

```xml
<?xml version="1.0" encoding="UTF-8"?>
<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>A &amp; B</name>
        <cover/>
        <subTypes/>
    </metainfo>
    <description>已正确闭合的段落。</description>
</sklandDocument>
```

## `Expected root element <sklandDocument>.`

- **错误类型**：`XmlWikiConversionError`
- **问题原因**：文档最外层根元素不是 `<sklandDocument>`（例如拼写大小写错误或误用了 `<document>`）。

错误写法：

```xml invalid
<?xml version="1.0" encoding="UTF-8"?>
<document>
    <itemId>1</itemId>
</document>
```

修正写法：将根元素改为 `<sklandDocument>` 并提供必填子元素。

```xml
<?xml version="1.0" encoding="UTF-8"?>
<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>示例</name>
        <cover/>
        <subTypes/>
    </metainfo>
    <description/>
</sklandDocument>
```

## `Expected <tag> inside <parent>.`

- **错误类型**：`XmlWikiConversionError`
- **问题原因**：父元素缺少必需的子元素。常见触发点包括：`<sklandDocument>` 缺少 `<itemId>`、`<metainfo>` 或 `<description>`；`<metainfo>` 缺少 `<name>`、`<cover>` 或 `<subTypes>`；`<img>` 缺少 `<url>`、`<width>`、`<height>` 或 `<size>`；`<imgIntro>` 缺少 `<name>`、`<type>`、`<imgUrl>` 或 `<description>`；`<chapter table="true">` 缺少 `<table>`；`<chapter audio="true">` 缺少 `<audios>`。

错误写法：

```xml invalid
<?xml version="1.0" encoding="UTF-8"?>
<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>缺少封面与分类</name>
    </metainfo>
    <description/>
</sklandDocument>
```

修正写法：补全空壳必填元素 `<cover/>` 和 `<subTypes/>`。

```xml
<?xml version="1.0" encoding="UTF-8"?>
<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>完整元信息</name>
        <cover/>
        <subTypes/>
    </metainfo>
    <description/>
</sklandDocument>
```

## `Invalid <publicMeta> JSON: <message>`

- **错误类型**：`XmlWikiConversionError`
- **问题原因**：`<publicMeta>` 内部文本非空，但不是合法的 JSON 语法（例如包含尾随逗号或单引号属性名）。

错误写法：

```xml invalid
<?xml version="1.0" encoding="UTF-8"?>
<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>示例</name>
        <cover/>
        <subTypes/>
    </metainfo>
    <publicMeta>{ "itemId": "1", }</publicMeta>
    <description/>
</sklandDocument>
```

修正写法：移除尾随逗号，确保内容可通过 `JSON.parse()` 解析。

```xml
<?xml version="1.0" encoding="UTF-8"?>
<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>示例</name>
        <cover/>
        <subTypes/>
    </metainfo>
    <publicMeta>{"itemId": "1"}</publicMeta>
    <description/>
</sklandDocument>
```

## `<publicMeta> must contain a JSON object.`

- **错误类型**：`XmlWikiConversionError`
- **问题原因**：`<publicMeta>` 解析后得到的不是 JSON 对象（例如写成了 JSON 数组 `[]`、字符串或数字）。

错误写法：

```xml invalid
<?xml version="1.0" encoding="UTF-8"?>
<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>示例</name>
        <cover/>
        <subTypes/>
    </metainfo>
    <publicMeta>[1, 2, 3]</publicMeta>
    <description/>
</sklandDocument>
```

修正写法：改为合法的 JSON 对象，或直接删除不需要的 `<publicMeta>`。

```xml
<?xml version="1.0" encoding="UTF-8"?>
<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>示例</name>
        <cover/>
        <subTypes/>
    </metainfo>
    <publicMeta>{"brief": {"itemId": "1"}}</publicMeta>
    <description/>
</sklandDocument>
```

## `<subType> must include an id attribute.`

- **错误类型**：`XmlWikiConversionError`
- **问题原因**：`<subTypes>` 下的 `<subType>` 元素缺少 `id` 属性。

错误写法：

```xml invalid
<?xml version="1.0" encoding="UTF-8"?>
<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>示例</name>
        <cover/>
        <subTypes>
            <subType>2001</subType>
        </subTypes>
    </metainfo>
    <description/>
</sklandDocument>
```

修正写法：补充 `id` 属性。

```xml
<?xml version="1.0" encoding="UTF-8"?>
<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>示例</name>
        <cover/>
        <subTypes>
            <subType id="1001">2001</subType>
        </subTypes>
    </metainfo>
    <description/>
</sklandDocument>
```

## `Each <chapters> element must have a name attribute.` 与 `Each <chapter> element must have a name attribute.`

- **错误类型**：`XmlWikiConversionError`
- **问题原因**：`<chapters>` 章节组或 `<chapter>` 章节缺少必填的 `name` 属性（即使希望标题为空，也必须显式写 `name=""`）。

错误写法：

```xml invalid
<?xml version="1.0" encoding="UTF-8"?>
<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>示例</name>
        <cover/>
        <subTypes/>
    </metainfo>
    <description/>
    <chapters>
        <chapter size="large">正文</chapter>
    </chapters>
</sklandDocument>
```

修正写法：为 `<chapters>` 和 `<chapter>` 同时补充 `name` 属性。

```xml
<?xml version="1.0" encoding="UTF-8"?>
<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>示例</name>
        <cover/>
        <subTypes/>
    </metainfo>
    <description/>
    <chapters name="基础资料">
        <chapter size="large" name="概述">正文</chapter>
    </chapters>
</sklandDocument>
```

## `Unsupported XML tag <tag> in content container.` 与 `Unsupported block tag <tag>.`

- **错误类型**：`XmlWikiConversionError`
- **问题原因**：在 `<description>`、`<chapter>`、`<tab>`、`<quote>`、`<td>`/`<th>` 或 `<content>` 等正文容器中使用了森空岛 Wiki XML 不支持的元素（最常见的是误用 HTML 标签 `<p>`、`<div>`、`<span>`、`<h4>`）。

错误写法：

```xml invalid
<?xml version="1.0" encoding="UTF-8"?>
<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>示例</name>
        <cover/>
        <subTypes/>
    </metainfo>
    <description>
        <p>不能使用 HTML 的 p 元素。</p>
    </description>
</sklandDocument>
```

修正写法：移除 `<p>`，直接书写文本行并用换行分隔段落。

```xml
<?xml version="1.0" encoding="UTF-8"?>
<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>示例</name>
        <cover/>
        <subTypes/>
    </metainfo>
    <description>
        直接书写段落文本。
    </description>
</sklandDocument>
```

## `Unsupported <nested> inside text-only <element>.`

- **错误类型**：`XmlWikiConversionError`
- **问题原因**：在纯文本提取容器（如 `<a>`、`<pron>`、`<cell>`、`<audio>` 或 `<img>` 下的 `<description>`）内部嵌套了 `<emoji>` 或 `<annotation>` 元素。

错误写法：

```xml invalid
<?xml version="1.0" encoding="UTF-8"?>
<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>示例</name>
        <cover/>
        <subTypes/>
    </metainfo>
    <description>
        <a href="https://example.com">链接内禁止表情<emoji id="emoji_001"/></a>
    </description>
</sklandDocument>
```

修正写法：将 `<emoji>` 移至 `<a>` 外部，保持 `<a>` 内部为纯文本。

```xml
<?xml version="1.0" encoding="UTF-8"?>
<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>示例</name>
        <cover/>
        <subTypes/>
    </metainfo>
    <description>
        <a href="https://example.com">纯文本链接</a><emoji id="emoji_001"/>
    </description>
</sklandDocument>
```

## `Unsupported paragraph kind '<kind>' for XML rendering.` 与 `Unsupported block type '<blockType>'.`

- **错误类型**：`XmlWikiConversionError`
- **问题原因**：手工构造或篡改了内存中的 `DocumentModel`，将段落的 `kind` 设为 `body`/`heading1`/`heading2`/`heading3` 之外的值，或将块对象的 `blockType` 设为未知字符串，调用 `renderXml()` 或 `renderWikiJson()` 时触发保护性校验。
- **修复方式**：使用 TypeScript 联合类型 `Block` 与 `ParagraphBlock['kind']` 约束模型字段，避免写入未定义的枚举字符串。

## 另见

- [`<sklandDocument>` 根元素](../../elements/document-root/)：查看根元素与必填子元素清单
- [`<metainfo>` 条目元信息](../../elements/metainfo/)：查看 `<cover>`、`<subTypes>` 与 `<publicMeta>` 规范
- [章节与媒体错误](../chapter-and-media/)：排查章节模式、音频、视频和图片错误
- [行内元素与注释错误](../inline-and-annotation/)：排查颜色、引用、表情和注释错误
