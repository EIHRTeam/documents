import { remarkMdxMermaid } from "fumadocs-core/mdx-plugins";
import { defineConfig } from "fumadocs-mdx/config";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";

import { preserveMarkdownAnchors } from "../content/anchors.mjs";

export function createSourceConfig({ math, mermaid }) {
  return defineConfig({
    mdxOptions: {
      remarkPlugins: [
        preserveMarkdownAnchors,
        ...(math ? [remarkMath] : []),
        ...(mermaid ? [remarkMdxMermaid] : []),
      ],
      rehypePlugins: (plugins) => (math ? [rehypeKatex, ...plugins] : plugins),
      remarkImageOptions: false,
      rehypeCodeOptions: {
        icon: false,
        themes: { dark: "dark-plus", light: "night-owl-light" },
      },
    },
  });
}
