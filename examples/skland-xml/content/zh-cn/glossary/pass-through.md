---
title: 透传（Pass-through）
description: 转换器不对取值集合做白名单校验，而将字符串原样保留并在格式间双向传递的处理方式。
order: 9
pageType: glossary
---

**透传（pass-through）**是指 `@eihrteam/xml` 不对某项属性或字段的取值范围做严格枚举校验，而是在 XML 与 Wiki JSON 之间直接保留原始字符串值的行为。

例如 `<align>` 的 `value`、`<line>` 的 `kind` 以及 `<chapter>` 的 `size`（不触发默认表格列宽计算时）均采用透传处理。对于透传项，文档中列出的常见值会标注「已观察到，待确认」，以区分转换器强制校验的固定枚举。

## 另见

- [XML 元素概览](../../elements/overview/)
- [类型与选项参考](../../package/types-and-constants/)
- [Schema 的校验范围](../../schema/limitations/)
