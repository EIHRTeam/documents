---
title: Agent 接入指南
description: 在自动化 Agent 工作流中组合 @eihrteam/xml 与 @eihrteam/xml-lsp，实现读取、修改、诊断修复与 ID 复用闭环。
order: 9
pageType: guide
---

本指南面向构建自动化编辑 Agent 或工具链的开发者，说明如何将 `@eihrteam/xml`（转换器）与 `@eihrteam/xml-lsp`（本地语言服务）接入工具调用循环，确保 Agent 对森空岛 Wiki 条目的每次修改都能通过严格校验并保留原有组件 ID。

## 目标与前置

完成本指南后，你将能够搭建一套完全在本地运行的 Agent 编辑闭环：把外部传入的 Wiki JSON 转为 XML 供模型阅读和编辑，用 LSP 语言服务返回带行列号的诊断给模型自愈，再用 `referenceJson` 稳定输出最终提交 JSON。

- 本地运行时为 **Node.js 24 LTS**（`@eihrteam/xml-lsp` 要求 `>=24.11.0`，`@eihrteam/xml` 要求 `>=20`）。
- 已安装 `@eihrteam/xml@1.0.0` 与 `@eihrteam/xml-lsp`。
- 外部接口抓取、身份认证与提交上传由宿主系统自行负责，两个包均不发出任何网络请求。

## 推荐工作流架构

```mermaid
flowchart LR
    A["输入 JSON (InfoRoot / SubmitRoot)"] --> B["@eihrteam/xml 转为 XML"]
    B --> C["LLM / Agent 编辑 XML"]
    C --> D["@eihrteam/xml-lsp 诊断校验"]
    D -->|存在错误| E["将行列号与错误消息回传 Agent"]
    E --> C
    D -->|零错误| F["传入 referenceJson 渲染目标 JSON"]
```

## 步骤

按准备参考快照、暴露诊断工具与安全回写 JSON 三个步骤集成。

### 1. 保留原始 JSON 作为 `referenceJson` 基准

Agent 开始编辑前，把上游获取的原始 `InfoRoot`、`InfoItem` 或 `SubmitRoot` 保存在会话状态中（记为 `lastValidJson`），并转换为 XML 交给模型读取：

```ts
import { submitJsonToXml } from "@eihrteam/xml";

const { text: xml } = submitJsonToXml(originalSubmitJson);
// 将 xml 交给 Agent 编辑，同时在宿主侧保留 originalSubmitJson
```

如果 Agent 会对同一条目执行多轮修改，每次校验并渲染成功后，都应把最新生成的 JSON 更新为 `lastValidJson`；失败的转换绝不能覆盖 `lastValidJson`。

### 2. 使用 `@eihrteam/xml-lsp` 为 Agent 提供带精确行号的诊断工具

与单独调用 `xmlToWikiJson()` 仅拿到一条纯文本错误相比，使用 `@eihrteam/xml-lsp` 的 `createXmlLanguageService()` 可以一次性返回语法、XSD Schema 与转换器三层诊断，并附带精确的起止行号、列号和错误代码，显著提升 Agent 自我修复效率：

```ts
import { createXmlLanguageService } from "@eihrteam/xml-lsp";

const service = createXmlLanguageService();

export function validateSklandXml(xml: string) {
  const uri = "inmemory:///agent/draft.skland.xml";
  service.openDocument({ uri, version: 1, text: xml });
  try {
    return service.diagnostics(uri).map((item) => ({
      code: item.code,
      severity: item.severity,
      line: item.range.start.line + 1,
      column: item.range.start.character + 1,
      message: item.message,
    }));
  } finally {
    service.closeDocument(uri);
  }
}
```

当 `validateSklandXml(draftXml)` 返回非空数组时，把格式化后的诊断列表直接作为工具结果返回给 Agent；当返回空数组时，再进入最终渲染步骤。

### 3. 在确认无诊断错误后渲染目标 JSON

诊断通过后，使用 `referenceJson` 渲染回目标格式（`xmlToSubmitJson` 用于 `item/update`，`xmlToWikiJson` 用于 `item/info`）：

```ts
import { xmlToSubmitJson } from "@eihrteam/xml";

const { text: nextSubmitJson, warnings } = xmlToSubmitJson(draftXml, {
  referenceJson: lastValidJson,
});
```

如果是命令行驱动的 Agent（例如通过 Shell 工具调用），则直接调用 CLI：

```sh
xml convert --from xml --to submit-json --input draft.xml --output next-submit.json
```

<Callout type="info" title="CLI 与 ID 复用">
`@eihrteam/xml` v1.0.0 的 CLI 不提供 `--reference` 参数，命令行转换会基于文档内容确定性地生成全新 ID。如果 Agent 需要复用既有组件 ID，请通过 Node.js API 调用 `xmlToSubmitJson()` 或 `xmlToWikiJson()` 并传入 `referenceJson`。
</Callout>

## 验证结果

上线 Agent 流水线前，用一份真实脱敏条目验证完整回路：

1. 将原始 JSON 转为 XML，不做改动直接带 `referenceJson` 渲染回 JSON，确认原有组件与块 ID 保持稳定。
2. 故意制造一个非法颜色或分支顺序错误，确认 `validateSklandXml()` 返回具体错误消息并能引导 Agent 在下一轮自动修复。
3. 确认修复后的输出再次转回 XML 时与 Agent 最终稿[语义等价](../../glossary/semantic-equivalence/)。

## 下一步

- [让 LLM 编写 XML](../writing-xml-with-llm/)：获取可直接嵌入系统提示词的格式速查与禁令列表
- [语言服务与 Server API 参考](../../lsp/api/)：查看 `createXmlLanguageService()` 的补全、悬停与安全格式化能力
- [`convert()` 与转换函数](../../package/convert/)：查阅全部转换函数与批量处理 API
- [架构、诊断范围与运行边界](../../lsp/architecture-and-limits/)：了解本地安全预算与 `conversion-error` 诊断说明
