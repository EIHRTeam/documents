---
title: Schema 的校验范围
description: 了解 XSD 1.0 的结构校验、转换器补充校验，以及两者接受的 XML 写法有何差异。
order: 2
pageType: reference
---

XSD 检查 XML 的元素、属性和嵌套结构。转换为 Wiki JSON 时，`@eihrteam/xml` 还会检查依赖章节模式、元素位置或字段内容的规则。编辑完条目后，可以先用 XSD 检查结构，再运行转换器确认条目能否转换。

## 转换器补充校验的规则

根元素的子元素可以任意排序，`<chapters>` 可以出现多次。XSD 声明了每种子元素的结构，由转换器确认 `<itemId>`、`<metainfo>` 和 `<description>` 是否齐全。转换器还会检查以下规则。

- `table="true"` 的章节需要直接包含 `<table>`。`audio="true"` 的章节使用直接的 `<audios>` 或音频选项卡，每个音频选项卡必须恰好包含一个 `<audios>`。`dialog="true"` 的章节不能同时启用其他模式，且至少有一条对话记录。
- 对话分支的第一条消息必须为 `side="me"`，最后一条必须为 `side="other"`。第一条消息不能包含 `<image>`。
- 复杂表格需要检查表头位置、单元格坐标、跨行跨列、网格覆盖和列宽。省略 `widths` 时，转换器根据受支持的章节尺寸和逻辑列数计算默认列宽。
- 省略图片的 `<id>` 或 `<format>` 时，转换器尝试从 `<url>` 的文件名推断缺失字段。
- `<publicMeta>` 可以为空。非空内容必须是 JSON 对象。

## 转换器接受的宽松写法

转换器在某些位置会忽略无法识别的空元素，例如正文中的 `<unused/>`。对 `<metainfo>` 中重复出现的 `<name>`，转换器会读取第一个。XSD 会报告这两种结构问题。编辑条目时，可以删掉未知元素，并为每个单值字段保留一个元素。

## 示例

将每个示例分别保存为 `item.xml`，并用 [XSD Schema](../) 中的命令校验。随后运行 v1.0.0 的转换器，比较结果。

```sh
npx --yes --package=@eihrteam/xml@1.0.0 xml convert --from xml --to json --input item.xml
```

### 缺少必填的条目 ID

这个条目包含元信息和描述，缺少 `<itemId>`。

```xml invalid
<sklandDocument>
    <metainfo>
        <name>示例条目</name>
        <cover/>
        <subTypes/>
    </metainfo>
    <description/>
</sklandDocument>
```

XSD 校验通过。转换器会报告缺少 `<itemId>`。在根元素下加入实际的条目 ID 后，再运行转换命令。

### 描述中包含未知空元素

这个条目的 `<description>` 包含一个转换器会忽略的空元素。

```xml xsd-invalid
<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>示例条目</name>
        <cover/>
        <subTypes/>
    </metainfo>
    <description>示例文本<unused/></description>
</sklandDocument>
```

XSD 会报告 `<unused>` 不是允许的子元素。转换器会忽略该元素，并保留描述文本。删掉 `<unused/>` 后，两项检查都能通过。

## 另见

- [XSD Schema](../)
- [在线 Playground](../../guides/playground/)
