import { visit } from "unist-util-visit";
import type { Root, Parent } from "mdast";
import type { ContainerDirective } from "mdast-util-directive";
import type { VFile } from "vfile";

/**
 * Grid Columns DSL - Remark Plugin
 *
 * Transforms :::columns and :::col directives into React components
 * that render as CSS Grid layouts.
 *
 * Syntax:
 *   :::columns{cols=12 gap=16}
 *   :::col{span=6 md=12 sm=12}
 *   Content here
 *   :::
 *   :::
 */

interface GridColumnsOptions {
  /**
   * Callback for warnings (useful for testing)
   */
  onWarning?: (message: string, node: unknown) => void;
}

interface ColumnsAttributes {
  cols?: string | number;
  gap?: string | number;
  [key: string]: unknown;
}

interface ColAttributes {
  span?: string | number;
  md?: string | number;
  sm?: string | number;
  [key: string]: unknown;
}

interface DirectiveNode extends ContainerDirective {
  data?: {
    hName?: string;
    hProperties?: Record<string, unknown>;
  };
  attributes?: Record<string, string | undefined>;
}

const KNOWN_COLUMNS_ATTRS = new Set(["cols", "gap"]);
const KNOWN_COL_ATTRS = new Set(["span", "md", "sm"]);

/**
 * Validates and clamps a numeric value
 */
function parsePositiveInt(
  value: string | number | undefined,
  defaultValue: number,
  max?: number
): number {
  if (value === undefined || value === null) {
    return defaultValue;
  }

  const num = typeof value === "number" ? value : parseInt(String(value), 10);

  if (isNaN(num) || num < 1) {
    return defaultValue;
  }

  if (max !== undefined && num > max) {
    return max;
  }

  return num;
}

/**
 * Checks if a node is a container directive
 */
function isContainerDirective(node: unknown): node is DirectiveNode {
  return (
    typeof node === "object" &&
    node !== null &&
    (node as { type?: string }).type === "containerDirective"
  );
}

/**
 * Checks if a node is inside a columns container
 */
function isInsideColumns(node: unknown, ancestors: Parent[]): boolean {
  for (const ancestor of ancestors) {
    if (
      isContainerDirective(ancestor) &&
      (ancestor as DirectiveNode).name === "columns"
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Remark plugin for grid columns DSL
 */
export function remarkGridColumns(options: GridColumnsOptions = {}) {
  const { onWarning } = options;

  function warn(file: VFile, message: string, node: unknown): void {
    if (onWarning) {
      onWarning(message, node);
    }
    file.message(message, node as Parameters<VFile["message"]>[1]);
  }

  return (tree: Root, file: VFile) => {
    // Track ancestors for validation
    const ancestors: Parent[] = [];

    visit(
      tree,
      (node, _index, parent) => {
        // Update ancestor tracking
        if (parent && !ancestors.includes(parent)) {
          ancestors.push(parent);
        }

        if (!isContainerDirective(node)) {
          return;
        }

        const directiveNode = node as DirectiveNode;

        // Handle :::columns directive
        if (directiveNode.name === "columns") {
          const attrs = (directiveNode.attributes || {}) as ColumnsAttributes;

          // Check for unknown attributes
          for (const key of Object.keys(attrs)) {
            if (!KNOWN_COLUMNS_ATTRS.has(key)) {
              warn(
                file,
                `Unknown attribute "${key}" on :::columns directive. Ignoring.`,
                node
              );
            }
          }

          const cols = parsePositiveInt(attrs.cols, 12);
          const gap = parsePositiveInt(attrs.gap, 16);

          directiveNode.data = {
            hName: "Columns",
            hProperties: {
              cols,
              gap,
            },
          };

          return;
        }

        // Handle :::col directive
        if (directiveNode.name === "col") {
          const attrs = (directiveNode.attributes || {}) as ColAttributes;

          // Validate that col is inside columns
          const isNested = isInsideColumns(node, ancestors);

          if (!isNested) {
            // Check immediate parent
            const parentIsColumns =
              parent &&
              isContainerDirective(parent) &&
              (parent as DirectiveNode).name === "columns";

            if (!parentIsColumns) {
              const error = new Error(
                ":::col directive must be a direct child of :::columns"
              );
              (error as Error & { node: unknown }).node = node;
              throw error;
            }
          }

          // Check for unknown attributes
          for (const key of Object.keys(attrs)) {
            if (!KNOWN_COL_ATTRS.has(key)) {
              warn(
                file,
                `Unknown attribute "${key}" on :::col directive. Ignoring.`,
                node
              );
            }
          }

          // Get parent cols for validation
          let parentCols = 12;
          if (
            parent &&
            isContainerDirective(parent) &&
            (parent as DirectiveNode).name === "columns"
          ) {
            const parentAttrs = ((parent as DirectiveNode).attributes ||
              {}) as ColumnsAttributes;
            parentCols = parsePositiveInt(parentAttrs.cols, 12);
          }

          // Parse and validate span
          let span = parsePositiveInt(attrs.span, 12, parentCols);
          const originalSpan = attrs.span;

          if (originalSpan !== undefined) {
            const parsedOriginal = parseInt(String(originalSpan), 10);
            if (!isNaN(parsedOriginal) && parsedOriginal > parentCols) {
              warn(
                file,
                `span=${parsedOriginal} exceeds cols=${parentCols}. Clamping to ${parentCols}.`,
                node
              );
              span = parentCols;
            }
          }

          // Parse responsive breakpoints
          const md = attrs.md !== undefined ? parsePositiveInt(attrs.md, span) : undefined;
          const sm = attrs.sm !== undefined ? parsePositiveInt(attrs.sm, span) : undefined;

          // Validate md and sm
          if (attrs.md !== undefined) {
            const parsedMd = parseInt(String(attrs.md), 10);
            if (isNaN(parsedMd) || parsedMd < 1) {
              warn(
                file,
                `Invalid md value "${attrs.md}". Must be a positive integer.`,
                node
              );
            }
          }

          if (attrs.sm !== undefined) {
            const parsedSm = parseInt(String(attrs.sm), 10);
            if (isNaN(parsedSm) || parsedSm < 1) {
              warn(
                file,
                `Invalid sm value "${attrs.sm}". Must be a positive integer.`,
                node
              );
            }
          }

          directiveNode.data = {
            hName: "Col",
            hProperties: {
              span,
              ...(md !== undefined && { md }),
              ...(sm !== undefined && { sm }),
            },
          };

          return;
        }
      }
    );
  };
}

export default remarkGridColumns;
