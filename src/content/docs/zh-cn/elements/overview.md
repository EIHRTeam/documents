---
title: XML 元素概览
description: 浏览森空岛 Wiki XML 的全部元素分类、受校验与透传取值表以及空白换行处理规则。
order: 1
pageType: reference
---

森空岛 Wiki XML 以 `<sklandDocument>` 为根元素，将条目拆分为顶层元信息、条目描述、章节分组以及各类块级与行内内容。本页按内容类别汇总 `@eihrteam/xml` v1.0.0 源码识别的全部元素、属性取值策略和通用空白规范化规则，便于快速索引到具体元素页面。

## 元素分类目录

整个格式由文档元信息、章节容器、块级内容和行内内容四个层次组成。

### 文档与元信息元素

顶层元信息元素直接位于 `<sklandDocument>` 下或 `<metainfo>` 容器内，决定条目的编号、标题、封面、分类、提交说明以及透传元数据。

| 元素 | 所属页面 | 职责 |
| --- | --- | --- |
| `<sklandDocument>` | [`<sklandDocument>` 与顶层元信息](../document-root/) | 文档根元素，无命名空间 |
| `<itemId>` | [`<sklandDocument>` 与顶层元信息](../document-root/) | 必填的条目唯一编号 |
| `<commitMsg>` | [`<sklandDocument>` 与顶层元信息](../document-root/) | 可选的 `item/update` 提交说明 |
| `<publicMeta>` | [`<sklandDocument>` 与顶层元信息](../document-root/) | 可选的正式页元数据 JSON 容器 |
| `<metainfo>` | [`<metainfo>` 与 `<description>`](../metainfo/) | 必填的条目基础信息容器 |
| `<name>` | [`<metainfo>` 与 `<description>`](../metainfo/) | 条目名称 |
| `<cover>` | [`<metainfo>` 与 `<description>`](../metainfo/) | 封面图片地址与详情页显示开关 |
| `<subTypes>`、`<subType>` | [`<metainfo>` 与 `<description>`](../metainfo/) | 条目子分类列表及单项键值 |
| `<description>` | [`<metainfo>` 与 `<description>`](../metainfo/) | 必填的条目富文本简介容器 |

### 章节与四种模式元素

章节组通过 `<chapters>` 聚合多个 `<chapter>`。每个 `<chapter>` 按属性进入四种互斥模式之一：通用章节、简单表格章节、音频章节或对话章节。

| 模式 | 元素 | 所属页面 |
| --- | --- | --- |
| 通用章节与选项卡 | `<chapters>`、`<chapter>`、`<tab>`、`<imgIntro>` | [章节与通用选项卡](../chapters-and-tabs/) |
| 简单表格章节（`table="true"`） | `<table>`、`<row>`、`<cell>` | [简单表格章节](../simple-table-chapter/) |
| 音频章节（`audio="true"`） | `<audios>`、`<audio>`、`<tab>` | [音频章节](../audio-chapter/) |
| 对话章节（`dialog="true"`） | `<message>`、`<text>`、`<image>`、`<branches>`、`<branch>`、`<divider>` | [对话章节](../dialog-chapter/) |

### 块级元素

块级元素出现在 `<description>`、通用 `<chapter>`、通用 `<tab>`、`<quote>`、`<li>`、`<td>`、`<th>` 以及 `<annotation>` 的 `<content>` 中。

| 元素 | 所属页面 | 职责 |
| --- | --- | --- |
| `<h1>`、`<h2>`、`<h3>` | [标题、对齐、引用与列表](../headings-and-text-blocks/) | 一至三级标题段落 |
| `<align>` | [标题、对齐、引用与列表](../headings-and-text-blocks/) | 指定对齐方式的正文段落 |
| `<quote>` | [标题、对齐、引用与列表](../headings-and-text-blocks/) | 引用块容器 |
| `<ul>`、`<ol>`、`<li>` | [标题、对齐、引用与列表](../headings-and-text-blocks/) | 无序列表、有序列表与列表项 |
| `<video>` | [`<video>` 与 `<line>`](../media-and-divider/) | 外部视频嵌入（森空岛与 Bilibili） |
| `<line>` | [`<video>` 与 `<line>`](../media-and-divider/) | 水平分隔线 |
| `<img>` | [`<img>` 图片元素](../img/) | 块级图片及尺寸与描述元数据 |
| `<table>`、`<tr>`、`<th>`、`<td>` | [`<table>` 复杂表格元素](../table/) | 支持表头、列宽与合并单元格的复杂表格 |

### 行内元素

行内元素嵌入在段落文本、标题、对齐块、图片展示简介或注释标题中。

| 元素 | 所属页面 | 职责 |
| --- | --- | --- |
| `<b>`、`<i>`、`<u>`、`<s>` | [文本样式与颜色](../inline-styles-and-color/) | 粗体、斜体、下划线与删除线 |
| `<color>` | [文本样式与颜色](../inline-styles-and-color/) | 20 种预设语义文本颜色 |
| `<br>` | [文本样式与颜色](../inline-styles-and-color/) | 显式空行或段落拆行标记 |
| `<a>` | [链接、条目引用与表情](../inline-references/) | 外部或站内超链接 |
| `<entry>` | [链接、条目引用与表情](../inline-references/) | Wiki 条目卡片或图文链接引用 |
| `<emoji>` | [链接、条目引用与表情](../inline-references/) | 行内表情图标（`gameIcon`） |
| `<pron>` | [`<pron>` 注音元素](../pron/) | 带注音的纯文本片段 |
| `<annotation>`、`<title>`、`<content>` | [`<annotation>` 注释元素](../annotation/) | 行内词条注释与展开详情块 |

## 属性取值与校验策略

转换器仅对核心枚举属性执行白名单校验，其余外观与尺寸属性按[透传（pass-through）](../../glossary/pass-through/)处理。下表汇总源码中的校验边界。

| 项目 | 取值范围 | 包内处理方式 |
| --- | --- | --- |
| `<color value>` | 20 个预设色值：`s_1`–`s_4`、`r_1`–`r_6`、`f_*` 共 10 个 | 严格校验 |
| `<entry type>` | `card-big`、`link-img`、`link-txt` | 严格校验（渲染为 JSON 时校验） |
| `<video kind>` | `skland`、`bilibili` | 严格校验 |
| `<table header>` | `none`、`row`、`col`、`both` | 严格校验 |
| `<message side>` | `me`、`other` | 严格校验 |
| `<align value>` | `left`、`center`、`right` | 透传（已观察到，待确认） |
| `<line kind>` | `1`、`2`、`3`、`4`、`5` | 透传（已观察到，待确认） |
| `<chapter size>` | `large`、`middle`、`small`；另见 `2x3` | 透传（已观察到，待确认）；省略表格 `widths` 时仅支持 `large`、`middle`、`small` |

## 空白与换行总规则

不同容器对源码排版换行和空白字符的处理方式各不相同，编写 XML 时应遵循以下规则。

- **混合块容器**（`<description>`、通用 `<chapter>`、`<tab>`、`<quote>`、`<li>`、`<td>`、`<th>`、`<annotation>` 内的 `<content>`）：单次换行结束当前段落；连续空行产生左对齐空正文段落；容器首尾空行会被自动裁剪；行首尾排版空白被去除。
- **单行行内容器**（`<h1>`、`<h2>`、`<h3>`、`<align>` 以及 `<b>`/`<i>`/`<u>`/`<s>`/`<color>` 内部）：普通空白与排版换行会折叠为单个空格；显式 `<br/>` 或 `<br></br>` 会把当前段落拆分为多个独立段落块。
- **字符串换行字段**（`<audio>` 文本、`<img>` 内的 `<description>`、简单表格 `<cell>`）：文本中的换行使用显式 `<br/>` 或 `<br></br>` 表达，规范化输出统一渲染为 `<br></br>`。
- **对话文本**（`<message>` 内的 `<text>`）：保留首尾空段落，仅支持纯文本、`<emoji>` 与 `<br>`，输出时使用 `<br></br>` 连接段落。

## 示例

这个示例展示一份同时包含元信息、正文简介与通用章节的最小完整文档。

```xml
<?xml version="1.0" encoding="UTF-8"?>
<sklandDocument>
    <itemId>1</itemId>
    <metainfo>
        <name>示例条目</name>
        <cover showInDetail="false"></cover>
        <subTypes></subTypes>
    </metainfo>
    <description>
        这是一段包含<b>重点强调</b>与<color value="f_blue">蓝色提示</color>的简介。
    </description>
    <chapters name="基础信息">
        <chapter size="large" name="概述">
            <h1>小节标题</h1>
            正文内容按行拆分为独立段落。
        </chapter>
    </chapters>
</sklandDocument>
```

转换器会将 `<description>` 与 `<chapter>` 解析为对应的 `DocumentModel` 块列表，并在渲染为 Wiki JSON 时自动生成 `widgetCommonMap` 与 `documentMap`。

## 另见

- [`<sklandDocument>` 与顶层元信息](../document-root/)
- [JSON 与 XML 对照总览](../../mapping/overview/)
- [XSD Schema](../../schema/)
- [快速上手](../../guides/quick-start/)
