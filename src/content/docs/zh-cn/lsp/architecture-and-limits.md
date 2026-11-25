---
title: 架构、诊断范围与运行边界
description: 了解 @eihrteam/xml-lsp 的三层诊断流水线、XSD 1.0 与转换器 1.0.0 的协作分工、安全格式化边界及本地资源预算。
order: 4
pageType: reference
---

`@eihrteam/xml-lsp` 在同一套核心语言服务之上连接了浏览器 Worker 与 Node.js stdio 两条传输通路。理解其三层校验分工、格式化安全边界与资源预算限制，有助于排查诊断定位差异并在大型文档中合理使用服务。

## 整体架构

语言服务把容错语法解析、编译期 XSD 状态机与发布版转换器串联为单向分析流水线：

```mermaid
flowchart TD
  MonacoAce["Monaco & Ace"] -->|LSP over postMessage| Worker
  VSCode["VS Code Desktop"] -->|LSP over stdio| Node
  Worker & Node --> Server["Shared LSP Server"]
  Server --> Service["Language Service"]
  Service --> Lezer["Lezer XML 容错解析"]
  Service --> Metadata["编译期 XSD 状态机元数据"]
  Service --> Converter["@eihrteam/xml@1.0.0 转换器"]
  XSD["XSD 1.0"] --> Compiler["Build-time Compiler"] --> Metadata
```

三层分析按顺序执行，并以 URI 为键缓存语法投影与诊断结果：

1. **语法层（Lezer XML）**：构建容错语法树并支持增量同步，定位词法错误、属性引号缺失和未闭合元素。
2. **静态 Schema 层**：基于构建期将 XSD 1.0 编译出的状态机（记录源路径、版本与 SHA-256 摘要），执行上下文元素序列、分支、无序分组、出现次数、枚举值、`minLength` 与属性检查，同时为补全与悬停提供上下文元数据。
3. **转换器层（`@eihrteam/xml@1.0.0`）**：仅当语法层与静态结构层均无阻断错误时执行，补全 XSD 1.0 无法表达的运行时语义校验。

## XSD 1.0 与转换器的诊断分工

XSD 1.0 与转换器 1.0.0 在约束粒度上各有侧重，语言服务结合两者的结果输出诊断：

| 约束维度 | XSD 1.0 静态层 | 转换器 1.0.0 与语言服务 |
| --- | --- | --- |
| 根元素元数据与简介 | 可重复的 `choice` 允许缺少或重复单例字段 | 转换器强制要求 `itemId`、`metainfo`、`description`；缺失由转换器诊断，重复字段沿用读取第一个的行为 |
| 章节模式属性 | `table`、`audio`、`dialog` 声明为字符串属性，直接章节表格允许两种行元素 | 转换器依据 `true` 判定互斥模式并验证实际子结构 |
| 对话与复杂表格 | 检查元素名称、出现次数与部分属性值 | 转换器进一步检查发言起止顺序、首条消息无图、表格矩形网格覆盖、列宽数量与表头位置 |
| 未知属性与子元素 | 多数普通元素开放额外属性，特定元素限制属性与子元素 | 转换器容忍部分多余内容（如根元素未知子元素），严格上下文约束由 Schema 层单独报告 |
| 注释与历史列表 | 限制注释内嵌套；允许历史列表在 `<li>` 后接兄弟子列表 | 复用转换器规则，对两种历史子列表布局保持一致 |

## `conversion-error` 的定位特点

由于 `@eihrteam/xml@1.0.0` 抛出的 `XmlWikiConversionError` 仅包含异常类型和英文消息（不含行列号），语言服务在转换器层报错时会生成错误代码为 `conversion-error` 的诊断，**默认将其范围定位在文档根元素名称（`sklandDocument`）上**。

- 语法错误与 Schema 静态错误可以精确定位到具体元素、属性名、非法值或闭合位置。
- 转换器遇首个错误即抛出，若文档同时存在多处转换规则冲突，修复当前 `conversion-error` 后即可继续暴露下一条错误。

## 安全格式化与快速修复原则

为避免格式化悄悄改变森空岛 Wiki 条目的最终正文排版，`@eihrteam/xml-lsp` 遵循**只改可证明安全的布局**原则：

- **允许修改的范围**：仅调整 Schema 标记为 element-only 容器中元素与注释之间的 XML 空白与缩进。
- **严格保留的内容**：mixed content（正文段落与行内元素混排）、CDATA 节、字符实体、XML 声明、属性字面值以及 `xml:space="preserve"` 子树均原样保留。
- **显式快速修复**：Quick Fix 严格绑定当前文档版本号生成（例如补全缺失的结束元素），必须由用户主动触发，不会静默改写文档。

## 本地运行边界与安全预算

语言服务默认按离线、受限资源环境设计，内置以下硬性安全限制：

| 限制项 | 默认上限 / 行为 |
| --- | --- |
| 网络与外部实体 | 全部本地处理，禁止网络访问，彻底禁用 DTD |
| 单文档体积 | 5 Mi（`5,242,880`）个 UTF-16 码元 |
| 元素嵌套深度 | 128 层 |
| 语法树节点数 | 500,000 个节点 |
| 复杂表格单格坐标与跨度 | 10,000 |
| 单文档表格总展开格数 | 250,000 格 |
| 单次返回诊断条数 | 100 条 |

当输入超出任一预算上限时，语言服务不会无限分配内存，而是停止深入分析并返回可定位的预算超限诊断。此外，大型文档的解析属于同步计算：虽然两种 transport 默认支持 LSP 消息式取消，但已经进入同步解析阶段的任务仍会运行到当前阶段结束再返回。

## 另见

- [Language Server Protocol 概览](../overview/)：查看工具包定位与能力矩阵
- [语言服务与 Server API 参考](../api/)：查阅全部编程接口
- [XSD 校验局限与转换器差异](../../schema/limitations/)：深入对比 XSD 1.0 与运行时规则
- [XML 语法与文档结构错误](../../errors/xml-syntax-and-structure/)：按消息排查 `conversion-error` 的具体原因
