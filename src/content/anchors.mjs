// Legacy Markdown content may put a named anchor on its own line before a heading.
export function markdownAnchor(node) {
  const html =
    node.type === "html"
      ? node.value
      : node.type === "paragraph" && node.children.every((child) => child.type === "html")
        ? node.children.map((child) => child.value).join("")
        : "";
  const match = /^\s*<a\s+(?:id|name)\s*=\s*(?:"([^"]+)"|'([^']+)')\s*>\s*<\/a>\s*$/i.exec(html);
  return match?.[1] ?? match?.[2];
}

export function preserveMarkdownAnchors() {
  return (tree) => {
    function visit(node) {
      const id = markdownAnchor(node);
      if (id) {
        node.type = "paragraph";
        node.children = [];
        node.data = { hName: "a", hProperties: { id } };
      }
      node.children?.forEach(visit);
    }
    visit(tree);
  };
}
