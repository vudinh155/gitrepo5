/**
 * Grid Columns DSL for Docusaurus
 *
 * A grid-based column layout system using Markdown Directives.
 *
 * @example
 * ```md
 * :::columns{cols=12 gap=16}
 * :::col{span=6 md=12}
 * Left content
 * :::
 * :::col{span=6 md=12}
 * Right content
 * :::
 * :::
 * ```
 */

// Remark Plugin
export { remarkGridColumns } from "./remark/remarkGridColumns";
export { default as remarkGridColumnsPlugin } from "./remark/remarkGridColumns";

// React Components
export { Columns, Col } from "./components";
export type { ColumnsProps, ColProps } from "./components";

// Validation utilities
export {
  validateColumnsAttrs,
  validateColAttrs,
  checkUnknownAttributes,
  validateColParent,
  parsePositiveInt,
  clampToMax,
  DEFAULTS,
  KNOWN_ATTRIBUTES,
} from "./validation";

export type {
  ValidationResult,
  ColumnsValidationInput,
  ColValidationInput,
  ValidatedColumnsAttrs,
  ValidatedColAttrs,
} from "./validation";
