import { defineConfig } from "fumadocs-mdx/config";

export default defineConfig({
  mdxOptions: {
    remarkImageOptions: false,
    rehypeCodeOptions: {
      icon: false,
      themes: { dark: "night-owl", light: "night-owl-light" },
    },
  },
});
