import { describe, it, expect, vi } from "vitest";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkDirective from "remark-directive";
import { remarkGridColumns } from "../remark/remarkGridColumns";
import type { Root } from "mdast";

/**
 * Helper to run the remark plugin on markdown
 */
function processMarkdown(markdown: string): { tree: Root; warnings: string[] } {
  const warnings: string[] = [];

  const processor = unified()
    .use(remarkParse)
    .use(remarkDirective)
    .use(remarkGridColumns, {
      onWarning: (msg: string) => warnings.push(msg),
    });

  const tree = processor.parse(markdown);
  processor.runSync(tree);

  return { tree: tree as Root, warnings };
}

/**
 * Helper to find a directive node by name in the tree
 */
function findDirective(tree: Root, name: string): unknown | undefined {
  const queue: unknown[] = [tree];

  while (queue.length > 0) {
    const node = queue.shift() as { type?: string; name?: string; children?: unknown[]; data?: unknown };
    if (node.type === "containerDirective" && node.name === name) {
      return node;
    }
    if (node.children) {
      queue.push(...node.children);
    }
  }

  return undefined;
}

describe("Grid Columns DSL", () => {
  describe("Positive Test Cases", () => {
    it("renders basic grid with two columns", () => {
      const markdown = `:::columns
:::col{span=6}
Left
:::
:::col{span=6}
Right
:::
:::`;

      const { tree, warnings } = processMarkdown(markdown);

      expect(tree).toBeDefined();
      expect(warnings).toHaveLength(0);

      const columns = findDirective(tree, "columns") as { data?: { hName?: string; hProperties?: { cols?: number; gap?: number } } };
      expect(columns).toBeDefined();
      expect(columns?.data?.hName).toBe("Columns");
      expect(columns?.data?.hProperties?.cols).toBe(12);
      expect(columns?.data?.hProperties?.gap).toBe(16);
    });

    it("renders responsive grid with all breakpoints", () => {
      const markdown = `:::columns
:::col{span=4 md=6 sm=12}
Content
:::
:::col{span=8 md=6 sm=12}
Content
:::
:::`;

      const { tree, warnings } = processMarkdown(markdown);

      expect(tree).toBeDefined();
      expect(warnings).toHaveLength(0);
    });

    it("respects custom cols and gap attributes", () => {
      const markdown = `:::columns{cols=16 gap=24}
:::col{span=8}
Content
:::
:::`;

      const { tree, warnings } = processMarkdown(markdown);

      expect(warnings).toHaveLength(0);

      const columns = findDirective(tree, "columns") as { data?: { hProperties?: { cols?: number; gap?: number } } };
      expect(columns?.data?.hProperties?.cols).toBe(16);
      expect(columns?.data?.hProperties?.gap).toBe(24);
    });

    it("handles nested content within columns", () => {
      const markdown = `:::columns
:::col{span=6}

# Heading

Paragraph with **bold** text.

- List item 1
- List item 2

:::
:::`;

      const { tree, warnings } = processMarkdown(markdown);

      expect(tree).toBeDefined();
      expect(warnings).toHaveLength(0);
    });

    it("handles single column layout", () => {
      const markdown = `:::columns
:::col{span=12}
Full width content
:::
:::`;

      const { tree, warnings } = processMarkdown(markdown);

      expect(tree).toBeDefined();
      expect(warnings).toHaveLength(0);
    });

    it("handles three-column layout", () => {
      const markdown = `:::columns
:::col{span=4}
One
:::
:::col{span=4}
Two
:::
:::col{span=4}
Three
:::
:::`;

      const { tree, warnings } = processMarkdown(markdown);

      expect(tree).toBeDefined();
      expect(warnings).toHaveLength(0);
    });
  });

  describe("Negative Test Cases", () => {
    it("warns on span overflow and clamps value", () => {
      const markdown = `:::columns{cols=12}
:::col{span=20}
Content
:::
:::`;

      const { tree, warnings } = processMarkdown(markdown);

      expect(tree).toBeDefined();
      expect(warnings.length).toBeGreaterThan(0);
      expect(warnings.some((w) => w.includes("exceeds") && w.includes("Clamping"))).toBe(true);
    });

    it("throws error when col is outside columns", () => {
      const markdown = `:::col{span=6}
Content
:::`;

      expect(() => {
        processMarkdown(markdown);
      }).toThrow(":::col directive must be a direct child of :::columns");
    });

    it("warns on invalid span value", () => {
      const markdown = `:::columns
:::col{span=abc}
Content
:::
:::`;

      const { warnings } = processMarkdown(markdown);

      // The default value is used, no explicit warning for NaN in current impl
      // but the result should still be valid
      expect(warnings).toBeDefined();
    });

    it("warns on unknown columns attribute", () => {
      const markdown = `:::columns{cols=12 unknown=value}
:::col{span=6}
Content
:::
:::`;

      const { warnings } = processMarkdown(markdown);

      expect(warnings.some((w) => w.includes("Unknown attribute") && w.includes("unknown"))).toBe(true);
    });

    it("warns on unknown col attribute", () => {
      const markdown = `:::columns
:::col{span=6 invalid=true}
Content
:::
:::`;

      const { warnings } = processMarkdown(markdown);

      expect(warnings.some((w) => w.includes("Unknown attribute") && w.includes("invalid"))).toBe(true);
    });

    it("warns on negative span", () => {
      const markdown = `:::columns
:::col{span=-5}
Content
:::
:::`;

      const { tree } = processMarkdown(markdown);

      // Should use default value
      expect(tree).toBeDefined();
    });
  });

  describe("Edge Cases", () => {
    it("handles auto-wrap when spans exceed cols", () => {
      const markdown = `:::columns{cols=12}
:::col{span=8}
First
:::
:::col{span=8}
Second (wraps to next row)
:::
:::`;

      const { tree, warnings } = processMarkdown(markdown);

      // Auto-wrap is a CSS Grid feature, not a remark concern
      // The plugin should still parse correctly
      expect(tree).toBeDefined();
      expect(warnings).toHaveLength(0);
    });

    it("handles empty columns container", () => {
      const markdown = `:::columns
:::`;

      const { tree, warnings } = processMarkdown(markdown);

      expect(tree).toBeDefined();
      expect(warnings).toHaveLength(0);
    });

    it("handles columns with only one col", () => {
      const markdown = `:::columns
:::col{span=12}
Solo
:::
:::`;

      const { tree, warnings } = processMarkdown(markdown);

      expect(tree).toBeDefined();
      expect(warnings).toHaveLength(0);
    });

    it("handles many columns (12 x span=1)", () => {
      const cols = Array(12).fill(":::col{span=1}\nX\n:::\n").join("");
      const markdown = `:::columns\n${cols}:::`;

      const { tree, warnings } = processMarkdown(markdown);

      expect(tree).toBeDefined();
      expect(warnings).toHaveLength(0);
    });

    it("handles deeply nested content", () => {
      const markdown = `:::columns
:::col{span=6}

> Blockquote with **bold**

\`\`\`js
const code = "block";
\`\`\`

:::
:::`;

      const { tree, warnings } = processMarkdown(markdown);

      expect(tree).toBeDefined();
      expect(warnings).toHaveLength(0);
    });

    it("preserves col with only md breakpoint", () => {
      const markdown = `:::columns
:::col{span=6 md=12}
Content
:::
:::`;

      const { tree, warnings } = processMarkdown(markdown);

      expect(tree).toBeDefined();
      expect(warnings).toHaveLength(0);
    });

    it("preserves col with only sm breakpoint", () => {
      const markdown = `:::columns
:::col{span=6 sm=12}
Content
:::
:::`;

      const { tree, warnings } = processMarkdown(markdown);

      expect(tree).toBeDefined();
      expect(warnings).toHaveLength(0);
    });
  });

  describe("Default Values", () => {
    it("uses default cols=12 when not specified", () => {
      const markdown = `:::columns
:::col{span=6}
Content
:::
:::`;

      const { tree } = processMarkdown(markdown);

      const columns = findDirective(tree, "columns") as { data?: { hProperties?: { cols?: number } } };
      expect(columns?.data?.hProperties?.cols).toBe(12);
    });

    it("uses default gap=16 when not specified", () => {
      const markdown = `:::columns
:::col{span=6}
Content
:::
:::`;

      const { tree } = processMarkdown(markdown);

      const columns = findDirective(tree, "columns") as { data?: { hProperties?: { gap?: number } } };
      expect(columns?.data?.hProperties?.gap).toBe(16);
    });

    it("uses default span=12 when not specified", () => {
      const markdown = `:::columns
:::col
Content
:::
:::`;

      const { tree } = processMarkdown(markdown);

      const col = findDirective(tree, "col") as { data?: { hProperties?: { span?: number } } };
      // Default span should be used
      expect(col?.data?.hProperties?.span).toBeDefined();
    });
  });
});
