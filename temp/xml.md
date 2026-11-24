# 森空岛 XML 文档站建设计划

Nov 19, 2026（修订于 Nov 23, 2026）· @null

## 目标、边界与读者

本站要成为森空岛 Wiki XML 条目格式的第一份完整规范和 `@eihrteam/xml` 的使用手册，仿照 MDN 的页面类型与文法，简体中文优先。文档仅面向最新版本（当前为 `v1.0.0`），不追踪历史版本差异（仅在「更新日志」板块记录版本演进）。目前 README 只覆盖格式的一部分，完整的元素与属性目录只存在于源码和测试里。

**范围内**

- 核心：XML 元素规范参考、npm 包 API 与 CLI 参考、报错信息参考、指南与教程、JSON↔XML 字段对照与背景。
- 扩展：在线 Playground、LLM/Agent 专章、形式化 Schema（XSD）、术语表、更新日志（`llms.txt` 暂时搁置）。

**范围外**

- 内部机制与贡献者文档，如 DocumentModel 和 ID 匹配算法的实现细节。`referenceJson` 是用户可见的选项，仍写入指南与 API 参考。
- 签名、认证、请求重放和任何网络请求，本包本身不含这些功能。
- 历史版本的兼容性说明与逐版本差异（仅在更新日志中保留版本记录）。
- 英文与繁体在阶段 0 至 3 中不做，简体中文写完后再补。

**读者优先级**

| 优先级 | 读者 | 要做的事 | 对内容的影响 |
| --- | --- | --- | --- |
| 1 | Wiki 编辑者、内部开发者 | 手写或审阅 XML，转换后提交 | 教程与元素参考写得最细，首页入口排第一 |
| 2 | 外部开发者、集成者 | 在自己的工具里调用包或 CLI | API/CLI 参考与编辑工作流完整，入口排第二 |
| 3 | LLM、Agent | 按格式读写条目 | LLM 专章，篇幅从简，如有必要可使用 TOON 展示结构化数据，入口排第三（`llms.txt` 暂时搁置） |

**写作约定**

用词以 MDN 为准，称“元素”，不说“标签”（Wiki 的条目标签 `tagIds` 与 git tag 除外；tab 称“选项卡”）。文档与代码冲突时以代码为准，并在页内标注差异。

**建议验收标准（待确认）**

1. 源码识别的每个元素和属性都有对应的参考条目。
2. 所有 `xml` 示例在构建时通过 `@eihrteam/xml` 解析，失败则构建失败。标注为反例的示例必须解析失败。
3. 源码中 141 处抛错点（按 v1.0.0 源码里的 `throw` 语句统计）全部收录到报错信息参考。

## 信息架构

站点按读者要完成的任务和内容类型组织，而不是按代码模块组织：编辑者找元素，开发者找 API，LLM 读专章指南。八个顶层分组与侧栏一一对应；页数是规划估算，实施中会随页面的拆分与合并调整。“页”指一个 MDX 文件，指南也按页计；首页不属于任何页面类型。

```mermaid
flowchart LR
    H["首页"] --> G["指南 · 9"]
    H --> E["XML 元素 · 15"]
    H --> N["npm 包 · 5"]
    H --> R["报错信息 · 8"]
    H --> M["字段对照 · 4"]
    H --> S["Schema · 2"]
    H --> T["术语表 · 约 10"]
    H --> C["更新日志 · 1"]
    E --> E0["概览 · 1"]
    E --> E1["文档与元信息 · 2"]
    E --> E2["章节与四种模式 · 4"]
    E --> E3["行内元素 · 4"]
    E --> E4["块级元素 · 4"]
```

| 分组 | 页面类型（第 3 节模板） | 页数（估） | 内容 |
| --- | --- | --- | --- |
| 指南 | 指南与教程页 | 9 | 什么是 SKLAND XML、快速上手、从 JSON 迁移、章节与选项卡、表格条目、对话条目、在线 Playground、让 LLM 写 XML、Agent 接入 |
| XML 元素 | 元素页 | 15 | 概览 1；文档与元信息 2；章节 4（通用与选项卡、简单表格、音频、对话）；行内 4（文本样式与颜色、引用类、pron、annotation）；块级 4（标题与文本、媒体与分隔线、img、table） |
| npm 包 | API 函数页（convert）；其余为参考页 | 5 | 安装与概览、convert、类型与常量、CLI、XmlWikiConversionError |
| 报错信息 | 报错页 | 8 | 141 处抛错点（按 v1.0.0 源码里的 throw 语句统计）按类别聚合成 8 页，页内按去重后的报错消息分小节 |
| 字段对照 | 参考页 | 4 | 总览、条目元信息与 publicMeta、章节与块、行内与颜色 |
| Schema | 参考页 | 2 | XSD Schema 本体、无法表达的规则 |
| 术语表 | 术语页 | 约 10 | 每个术语一页，如 itemId、publicMeta、章节 |
| 更新日志 | 参考页 | 1 | 记录格式与包的历史版本变化，与 npm 版本一一对应 |
| 合计 |  | 约 55 | 含首页 1；仅简体中文，英文与繁体按页追加 |

## 页面模板与文法规范

本站有 6 类页面。元素页、API 函数页、报错页、术语页照搬 MDN 对应模板的章节顺序（因文档仅面向最新版本，去掉“版本兼容”章节）；指南与教程页、参考页由本站自订。元素页模板中 MDN 没有“用法说明”章节，“技术摘要”在页尾。

| 页面类型 | MDN 对应模板 | 章节顺序（本站版本） | 与 MDN 的差异 |
| --- | --- | --- | --- |
| 元素页 | [HTML element page](https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Page_structures/Page_types/HTML_element_page_template) | 简介 → 本页内容 → 试一试 → 属性 → 示例 → 技术摘要 → 实现说明 → 另见 | 去掉“事件”“无障碍”“浏览器兼容”；技术摘要增加“对应 JSON 结构”；“规范”改为“实现说明” |
| API 函数页 | [JavaScript function](https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Page_structures/Page_types/JavaScript_function_page_template) | 简介 → 试一试 → 语法（参数、返回值、异常）→ 描述 → 示例 → 另见 | “异常”列出 `XmlWikiConversionError` 的触发条件；去掉“浏览器兼容” |
| 报错页 | [JavaScript error](https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Page_structures/Page_types/JavaScript_error_page_template) | 简介 → 消息 → 错误类型 → 问题原因 → 示例（错误写法与修正）→ 另见 | 按类别聚合成页，每条不同的报错消息一个小节；与 MDN 一样不设版本章节 |
| 术语页 | [Glossary](https://www.google.com/search?q=https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Page_types/Glossary_page_template) | 一句定义 → 至多两段补充 → 另见 | 超过一屏就改写成指南页 |
| 指南与教程页 | MDN 没有对应模板 | 目标与前置 → 步骤 → 验证结果 → 下一步 | 本站自订 |
| 参考页 | MDN 没有对应模板 | 简介 → 内容 → 示例 → 另见 | 本站自订，用于概览、字段对照、Schema、CLI、类型与常量、更新日志 |

元素页的“技术摘要”是一张两列表，行为：内容类别、允许的内容、允许的父元素、是否可为空、对应 JSON 结构。

**文法规则（采用 **[MDN 写作风格指南](https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Writing_style_guide)**）**

- 优先主动语态，句子短，一句一个意思，术语先定义再使用。
- 同级标题语法并行，不跳级，不出现唯一子节，标题下必须有引导句。
- 称“元素”不称“标签”，称“参数”不称“实参”；代码术语用反引号，元素写作 `<chapter>`。
- 每个示例有独立标题、前置说明和结果说明，并包含出错场景。
- 链接文字要能描述目标，不写“点击这里”“上文”“下文”；术语首次出现时链接到术语表。
- 列表项是完整句才加句号，片段不加。

**中文与编写补充规则（本站自订，非 MDN）**

- 中英文之间加空格，正文用全角标点，代码和 XML 里用半角。
- 术语首次出现附英文原词，如“透传（pass-through）”。
- XML 示例用 4 空格缩进、属性用双引号，与 `renderXml` 的输出一致。
- 提示块使用 Fumadocs 的 Callout 组件（`info`/`note`、`warn`/`caution`、`error`/`danger`），分别用于说明、易错点、会导致转换失败或数据丢失的情况。

**示例即测试**

所有 `xml` 代码块在构建时用 `@eihrteam/xml` 解析。手写示例转出的规范化 XML 可能不同，例如渲染器总会补上 `<img>` 的 `<id>` 和 `<format>`，所以页面上要分开标出“输入”和“规范化输出”。错误写法的示例用代码块元信息 `invalid` 标注，必须解析失败才算通过。

## 内容来源与事实源

文档以 `@eihrteam/xml` v1.0.0 的代码为准，它与 main 分支当前提交（09e3eb9）完全一致。文档与代码冲突时，页内标注差异，不改写代码行为。

**事实源优先级**

1. 源码：`src/xmlFormat.ts` 定义元素与属性，`src/model.ts`、`src/constants.ts`、`src/colors.ts` 定义校验与取值。
2. 测试与 fixture：`tests/` 下的用例和样例，作为示例与边界行为的依据。
3. README：只作补充，冲突时让位于代码。

**取值表（透传项为“已观察到，待确认”）**

包内只校验下表标为“校验”的取值，其余原样透传。透传项只写样例和测试里出现过的值，待项目负责人或 Wiki 编辑器团队确认。

| 项目 | 取值 | 包内处理 |
| --- | --- | --- |
| `color` | 20 个：`s_*` 4 个、`r_*` 6 个、`f_*` 10 个 | 校验 |
| `entry` 的 `type` | `card-big`、`link-img`、`link-txt` | 校验，其他值报 `Unsupported entry type` |
| `video` 的 `kind` | `skland`、`bilibili` | 校验 |
| `table` 的 `header` | `none`、`row`、`col`、`both` | 校验 |
| `align` 的 `value` | `left`、`center`、`right` | 透传，已观察到，待确认 |
| `line` 的 `kind` | `1` 到 `5` | 透传，已观察到，待确认 |
| `chapter` 的 `size` | `large`、`middle`、`small`，另见 `2x3`（公共页面边界用例） | 透传，已观察到，待确认；表格默认总宽按 large 1160、middle 754.7、small 349.3 取值（来自 `src/constants.ts` 的 `TABLE_TOTAL_WIDTH_BY_SIZE`，源码未标注单位；未列出的取值如 `2x3` 的宽度处理待确认） |

**版本范围说明**

正文各板块（元素、API、报错、指南等）仅面向最新版本（当前为 `v1.0.0`），不追溯历史版本或标注“起始版本”。历史版本变更统一由「更新日志」板块按 npm 发布版本维护。

**文档与代码的已知差异（按代码处理）**

| 文档里的说法 | 代码的实际行为 | 处理 |
| --- | --- | --- |
| README：`<id>`、`<format>` 仅在无法从 URL 反推时保存 | 渲染器总会输出；解析时可省略，按文件名 `{id}_{hash}.{ext}` 推断 | 以代码为准 |
| README 未区分库与 CLI 的格式名 | 库的 `convert()` 用 `'wiki-json'` 与 `'xml'`；CLI 用 `json`、`xml`、`submit-json` | 分开写，补全 CLI 短参数 `-f -t -i -o` |
| README 只覆盖格式的一部分 | 完整元素与取值在源码里 | 按源码补全 |
| 往返转换应当稳定 | 正文稳定，`<publicMeta>` 内嵌 JSON 的键顺序可能变化 | 写成“语义等价，不保证字节一致” |

**体积数据与示例素材**

相比原始 SKLAND Wiki JSON 数据格式，迁移至 SKLAND Wiki XML 最高可节省约 90% 空间。以下为基于真实条目文档的实测数据：

**Item ID 7 (Laevatain)**

| 指标 (Metric) | JSON | XML | 节省 (Saved) | 节省比例 (Saved %) | 剩余比例 (Remaining) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Raw size | 1,143,178 B | 280,040 B | 863,138 B (842.9 KiB) | **75.5%** | 24.5% |
| gzip -6 (CDN default) | 110,428 B | 49,788 B | 60,640 B (59.2 KiB) | **54.9%** | 45.1% |
| gzip -9 | 106,105 B | 48,876 B | 57,229 B (55.9 KiB) | **53.9%** | 46.1% |
| zstd -3 (CDN default) | 93,888 B | 50,433 B | 43,455 B (42.4 KiB) | **46.3%** | 53.7% |
| zstd -19 | 78,724 B | 42,983 B | 35,741 B (34.9 KiB) | **45.4%** | 54.6% |
| Lines | 35,330 | 4,426 | 30,904 | **87.5%** | 12.5% |

示例素材暂用 `tests/fixtures/sample.xml`（官方测试页，标注“请不要上线”），图片与链接用占位地址。

## 站点工程方案

站点技术栈采用 **TypeScript 7 + React 19 + React Compiler + Next.js 16 + Turbopack + Fumadocs**，已支持 LaTeX / Mermaid / MDX，同时提供 SSR 与静态 SPA 两种输出模式。**目前除 Playground 外，站点基建已全部完成。**

### 站点结构与内容模型

| 工作项 | 做法 | 状态与目的 |
| --- | --- | --- |
| 侧栏 | 基于 Fumadocs `meta.json` 与文件目录自动生成，重组为 指南 / 元素 / npm 包 / 报错信息 / 字段对照 / Schema / 术语表 / 更新日志 | 与第 2 节信息架构一一对应，新增页面不必手改侧栏 |
| Frontmatter 扩展 | 在 Fumadocs MDX 内容集合 schema 中增加 `pageType`（element / api / error / guide / glossary / reference）与 `elements`（页内元素名列表），缺项则构建失败 | 已完成；让第 3 节的模板可被机器检查 |
| 页面组件 | Syntax、Attributes、TechSummary、ErrorMessage、XmlExample，以及复用 Playground 转换逻辑的 TryIt（“试一试”），分别对应模板的各个区块 | 除 TryIt/Playground 外已完成；页面作者只写 MDX 内容，不写样式 |

### 构建、交付与部署

| 工作项 | 做法 | 状态与目的 |
| --- | --- | --- |
| 示例即测试 | 构建期遍历所有 `xml` 代码块，用 `@eihrteam/xml` 解析；失败则构建失败。反例用代码块元信息 `invalid` 标注，必须解析失败才算通过。API 与 CLI 示例同样在构建期实际运行 | 已完成；文档示例不与代码脱节（第 3 节「示例即测试」） |
| Playground | React 19 客户端交互组件，仅在浏览器端运行，调用 `convert()` 做 `wiki-json` 与 `xml` 互转，内容不上传 | **待完成**；编辑者可直接验证自己的条目 |
| llms.txt | 构建期从同一批 MDX 生成 `/llms.txt` 与 `/llms-full.txt` | **暂时搁置** |
| Schema 页 | 手写 XSD（XML Schema Definition），构建期用它校验 `sample.xml` 与补充的条目，并单独列出 XSD 无法表达、以转换器行为为准的规则 | 方案已定（XSD）；XML 编辑器可直接做补全与校验，同时不夸大 Schema 的覆盖范围 |
| 依赖版本 | `@eihrteam/xml` 使用精确版本 `1.0.0`，之后升级时同步审阅文档 | 已完成；与 1.0.0 的 `dialog` 等能力保持一致 |
| 部署与域名 | Cloudflare 部署，预期采用 `xml.eihrteam.org` 与 `xml.endfield.org.cn` 双域名（支持 SSR 与静态 SPA） | 基建已完成；主域名与双域名路由策略（如是否 301 重定向）待确认 |

## 实施阶段与验收

阶段按读者优先级排序：先让编辑者能用，再服务开发者，最后是机器可读与多语言。每个阶段末设一道验收门，通过后才进入下一阶段。术语表在阶段 3 才交付，此前页面里的术语链接先指向占位页，阶段 3 回填。

```mermaid
flowchart LR
    P0["阶段 0 · 骨架与规范（除 Playground 外已完成）"] --> G0{"门 0"}
    G0 --> P1["阶段 1 · 编辑者可用"]
    P1 --> G1{"门 1"}
    G1 --> P2["阶段 2 · 开发者可用"]
    P2 --> G2{"门 2"}
    G2 --> P3["阶段 3 · 机器可读与收尾"]
    P3 --> G3{"门 3"}
    G3 --> P4["阶段 4 · 英文与繁体"]
    P4 --> G4{"门 4"}
```

| 阶段 | 交付 | 验收门 |
| --- | --- | --- |
| 0 · 骨架与规范（除 Playground 外已完成） | 基于 TypeScript 7 + React 19 + Next.js 16 + Fumadocs 的站点基建（默认语言、侧栏、frontmatter、页面组件、示例即测试、依赖 `1.0.0`、SSR/静态 SPA、Cloudflare 部署） | 构建通过；选一个页面（如“文本样式与颜色”）按第 3 节模板写成完整页面，其 xml 示例在构建期通过解析 |
| 1 · 编辑者可用 | XML 元素 15 页、字段对照 4 页、指南 7 篇（含补齐在线 Playground）；绑定正式双域名 | 所有 xml 代码块按预期解析（反例必须失败）；找一位不熟悉该格式的编辑者，按指南独立写出一篇条目并往返转换后语义等价 |
| 2 · 开发者可用 | npm 包 5 页、报错信息 8 页 | API 与 CLI 示例在构建期实际运行；报错页列出的每条消息都能在源码中找到对应的抛错点，且源码中每个抛错点都被某个报错页收录 |
| 3 · 机器可读与收尾 | XSD Schema 2 页、术语表约 10 页、LLM/Agent 指南、更新日志（`llms.txt` 暂时搁置） | XSD Schema 能校验 `sample.xml` 与补充的真实条目，并列出已知表达不了的规则；用没有上下文的新 AI 实例做读者测试，5 到 10 个典型问题全部答对 |
| 4 · 英文与繁体 | 逐页追加译文 | 缺失页回退到简体中文并给出提示，不出现空页面 |

## 待确认事项

以下事项不阻塞当前内容编写，但需要在对应阶段结束前定下来。「当前倾向」是起草时的建议，不是已做出的决定。

| 事项 | 为什么要定 | 当前倾向 |
| --- | --- | --- |
| 透传值的真实取值范围 | `align`、线型 `kind`、章节 `size` 在转换器里不校验，文档只能标「已观察到，待确认」 | 先照此标注，向 Wiki 侧确认后再改成已确认 |
| `size="2x3"` 的含义 | 测试用例的公开页面边缘情况里出现过，代码没有解释 | 在元素页单独注明「已观察到」，不写成规范 |
| 示例素材 | 目前只有 `sample.xml` 一个官方样例，覆盖不到 `dialog`、`audio` 等模式 | 阶段 1 开始前补若干脱敏的真实条目（对话、音频等章节页需要它们） |
| 双域名主次策略 | 预期使用 `xml.eihrteam.org` + `xml.endfield.org.cn` 双域名，需确定 `canonical` 与 `sitemap` 的主域名 | 待项目负责人确认；另一域名做 301 或双域名独立服务 |
| README 与代码的出入 | 例如 `img` 的 `id`、`format` 实际总会输出，README 却不是这么写的 | 文档以代码为准，并考虑回头修订 xml 仓库的 README |
| 验收标准 | 第 1 节的三条建议验收标准还没有与第 6 节各阶段的验收门逐条对应，例如“每个元素和属性都有条目”目前没有对应的门 | 确认标准后逐条挂到验收门上，并两个方向都查：源码到文档、文档到源码 |

## 来源

- [MDN 页面类型总览](https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Page_structures/Page_types)
- [MDN · HTML 元素页模板](https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Page_structures/Page_types/HTML_element_page_template)
- [MDN · JavaScript 函数页模板](https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Page_structures/Page_types/JavaScript_function_page_template)
- [MDN · JavaScript 报错页模板](https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Page_structures/Page_types/JavaScript_error_page_template)
- [MDN · 术语表页模板](https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Page_structures/Page_types/Glossary_page_template)
- [MDN · 写作风格指南](https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Writing_style_guide)
- [EIHRTeam/xml（转换器源码，事实来源）](https://github.com/EIHRTeam/xml)
- [EIHRTeam/documents（站点仓库）](https://github.com/EIHRTeam/documents)
- [npm · @eihrteam/xml（v1.0.0）](https://www.npmjs.com/package/@eihrteam/xml)
