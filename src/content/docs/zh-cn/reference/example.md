---
title: 语言参考
description: 本文档站点的语言路径和翻译回退规则。
---

| 语言     | 路径        |
| -------- | ----------- |
| 英文     | `/en/`      |
| 简体中文 | `/zh-cn/`   |
| 繁体中文 | `/zh-hant/` |

如果页面缺少所选语言的译文，站点会优先显示简体中文版。只有英文版的页面也可作为回退内容。页面会提示缺少译文。

## 样式测试

> [!IMPORTANT]
> 测试测试123

### 1. 文本样式

这是一段普通文本，包含 **粗体**、*斜体*、***粗斜体***、~~删除线~~ 和 `行内代码`。

还可以组合使用：**粗体中的 *斜体***，以及 ~~删除的 **粗体内容**~~。

这是一段包含特殊字符的文本：`<div>`、`{ value: true }`、`&copy;`。

---

### 2. 标题层级

# 一级标题 H1
## 二级标题 H2
### 三级标题 H3
#### 四级标题 H4
##### 五级标题 H5
###### 六级标题 H6

### 3. 列表

### 无序列表

- 第一项
- 第二项
  - 嵌套项目 A
  - 嵌套项目 B
    - 三级嵌套
- 第三项

### 有序列表

1. 初始化项目
2. 安装依赖
3. 启动开发服务器

### 任务列表

- [x] 完成基础组件
- [x] 实现 Markdown 解析
- [ ] 支持代码语法高亮
- [ ] 完善深色模式

### 4. 引用块

> 这是一段普通引用文本。
>
> **引用中也可以包含粗体、斜体和代码。**
>
> > 这是嵌套引用。
>
> — Markdown 示例

### 5. 链接与图片

这是一个 [GitHub 链接](https://github.com)。

这是一个带标题的 [Astro 官方网站](https://astro.build/ "Astro Web Framework")。

![示例图片](/assets/example-placeholder.png)

### 6. 代码块

`sudo apt update`

```rust
fn main() {
    println!("Hello, World!");
}
```

```rust
use std::collections::HashMap;

#[derive(Debug, Clone)]
struct User {
    id: u64,
    name: String,
    active: bool,
}

impl User {
    fn new(id: u64, name: &str) -> Self {
        Self {
            id,
            name: name.to_string(),
            active: true,
        }
    }

    fn greet(&self) -> String {
        format!("Hello, {}! ID: {}", self.name, self.id)
    }
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    // 创建用户并测试不同语法的高亮效果
    let mut users: HashMap<u64, User> = HashMap::new();
    let user = User::new(42, "Ferris");

    users.insert(user.id, user);

    if let Some(user) = users.get(&42) {
        println!("{}", user.greet());

        match user.active {
            true => println!("Status: Active"),
            false => eprintln!("Status: Inactive"),
        }
    }

    let numbers = [1, 2, 3, 4, 5];
    let squares: Vec<i32> = numbers
        .iter()
        .map(|&n| n.pow(2))
        .filter(|&n| n > 10)
        .collect();

    println!("Squares: {squares:?}");
    Ok(())
}
```

```typescript
interface User {
  id: number;
  name: string;
  active?: boolean;
}

const greet = (user: User): string => {
  return `Hello, ${user.name}!`;
};
```

### 7. 表格

| 功能 | 支持状态 | 优先级 | 备注 |
|:-----|:--------:|-------:|------|
| 标题渲染 | ✅ | High | H1–H6 |
| 代码高亮 | ✅ | High | Rust / TypeScript |
| 数学公式 | ⚠️ | Medium | 需要 KaTeX |
| Mermaid | ✅ | Low | 流程图 |

### 8. 数学公式

行内公式：$E = mc^2$

块级公式：

$$
\int_{-\infty}^{+\infty} e^{-x^2}\,dx = \sqrt{\pi}
$$

### 9. 脚注

Markdown 支持脚注扩展语法[^1]，但具体支持情况取决于渲染器。

[^1]: 这是一条用于测试的脚注。

## 10. 折叠内容与 HTML

<details>
<summary>点击展开详细信息</summary>

这是一段默认隐藏的内容。

**支持情况取决于 Markdown 渲染器是否允许 HTML。**

</details>

## 11. 转义字符

\*这段文字不应该显示为斜体\*

\# 这不是标题

## 12. 分隔线

第一部分内容。

---

第二部分内容。

***

第三部分内容。

---

## 13. Mermaid 流程图

```mermaid
flowchart TD
    accTitle: 文档语言回退流程
    A["打开文档"] --> B{"有目标语言的译文吗？"}
    B -->|有| C["显示译文"]
    B -->|没有| D["优先显示简体中文版，并提示缺译"]
```
