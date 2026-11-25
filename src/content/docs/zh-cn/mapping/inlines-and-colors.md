---
title: 行内元素与颜色映射表
description: 详述文本样式、20 种预设颜色、超链接、条目引用、表情、读音与弹出注释在 XML 与官方 Wiki JSON 之间的精确映射表。
order: 4
pageType: reference
---

在官方 Wiki JSON 中，段落文本和行内组件以扁平数组 `text.inlineElements[]` 表示；而在森空岛 Wiki XML 中，样式以语义元素嵌套表达，并在解析时扁平化为带有布尔标记和颜色属性的文本片段。本页提供全部行内元素与 20 种预设颜色的完整对照表。

## 行内元素对照表

| XML 元素 | JSON `inline.kind` | 字段映射与说明 |
| --- | --- | --- |
| 纯文本与 `<b>` / `<i>` / `<u>` / `<s>` / `<color>` | `"text"` | 嵌套样式合并为单个 `text` 项上的布尔字段：`bold`、`italic`、`underline`、`strikethrough` 以及映射后的 `color` |
| `<a href="...">文本</a>` | `"link"` | `link.link` 对应 `href`，`link.text` 对应纯文本内容 |
| `<entry type="..." count="..." id="..."/>` | `"entry"` | `entry.id`、`entry.count`、`entry.showType`（见名称映射表） |
| `<emoji id="..."/>` | `"gameIcon"` | `gameIcon.id` 对应 `id`，`gameIcon.text` 必须为空字符串 `""` |
| `<pron>读音文本</pron>` | `"pronunciation"` | `pronunciation.text` 对应纯文本内容 |
| `<annotation><title>...</title><content>...</content></annotation>` | `"annotation"` | `annotation.title`（行内元素数组）与 `annotation.content`（指向或包含块级列表，禁止嵌套注释） |

<Callout type="info" title="显式换行 <br/> 的表示差异">
在普通正文段落中，`<br/>` 与原始换行共同切分段落或表示段落内显式换行；在 `<cell>`、`<audio>` 与对话 `<text>` 中，`<br/>` 对应文本中的换行符 `\n`（或段落分隔），规范化输出为 `<br></br>`。
</Callout>

## `<entry type>` 双向名称映射

XML 中的简写 `type` 值与官方 JSON 中的 `showType` 存在两处命名差异，转换器自动完成双向翻译：

| XML `type` | JSON `entry.showType` | 展示形式 |
| --- | --- | --- |
| `card-big` | `card-big` | 大卡片条目引用 |
| `link-img` | `link-imgText` | 图文行内链接 |
| `link-txt` | `link-text` | 纯文字条目链接 |

## 20 种预设颜色完整映射表

`@eihrteam/xml` 对文本颜色执行严格白名单校验，仅支持以下 20 个预设色值。JSON 中的默认正文色 `light_text_primary` 在转为 XML 时默认省略 `<color>` 包装，但在 XML 中显式写 `<color value="s_1">` 同样合法。

### 中性阶梯色（`s_1` – `s_4`）

| XML `<color value>` | JSON `text.color` | 说明 |
| --- | --- | --- |
| `s_1` | `light_text_primary` | 默认主文本色（JSON 转 XML 时默认省略） |
| `s_2` | `light_text_secondary` | 次级文本色 |
| `s_3` | `light_text_tertiary` | 三级弱化文本色 |
| `s_4` | `light_text_quaternary` | 四级最弱文本色 |

### 稀有度色（`r_1` – `r_6`）

| XML `<color value>` | JSON `text.color` | 对应色相 |
| --- | --- | --- |
| `r_1` | `light_rank_gray` | 灰（1 阶） |
| `r_2` | `light_rank_green` | 绿（2 阶） |
| `r_3` | `light_rank_blue` | 蓝（3 阶） |
| `r_4` | `light_rank_purple` | 紫（4 阶） |
| `r_5` | `light_rank_yellow` | 黄（5 阶） |
| `r_6` | `light_rank_orange` | 橙（6 阶） |

### 功能色（`f_*`）

| XML `<color value>` | JSON `text.color` | 对应色相 |
| --- | --- | --- |
| `f_orange` | `light_function_orange` | 功能橙 |
| `f_turquoise` | `light_function_turquoise` | 功能青绿 |
| `f_green` | `light_function_green` | 功能绿 |
| `f_sandstone` | `light_function_sandstone` | 功能砂岩色 |
| `f_yellow` | `light_function_yellow` | 功能黄 |
| `f_red` | `light_function_red` | 功能红 |
| `f_blue` | `light_function_blue` | 功能蓝 |
| `f_brown` | `light_function_brown` | 功能棕 |
| `f_violet` | `light_function_violet` | 功能紫罗兰 |
| `f_blueness` | `light_function_blueness` | 功能靛蓝 |

## 另见

- [行内样式与颜色](../../elements/inline-styles-and-color/)：查阅 `<b>`、`<i>`、`<u>`、`<s>`、`<color>` 与 `<br>` 用法
- [行内引用元素](../../elements/inline-references/)：查阅 `<a>`、`<entry>` 与 `<emoji>` 示例
- [`<annotation>` 注释](../../elements/annotation/)：查阅弹出注释元素规范
- [行内元素与注释错误](../../errors/inline-and-annotation/)：排查非法颜色、引用类型与注释嵌套错误
