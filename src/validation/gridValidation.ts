/**
 * Grid Columns DSL - Validation Module
 *
 * Provides validation functions for grid column attributes.
 * Used by the remark plugin to validate and sanitize input.
 */

export interface ValidationResult<T> {
  value: T;
  valid: boolean;
  warning?: string;
}

export interface ColumnsValidationInput {
  cols?: string | number;
  gap?: string | number;
}

export interface ColValidationInput {
  span?: string | number;
  md?: string | number;
  sm?: string | number;
  parentCols?: number;
}

export interface ValidatedColumnsAttrs {
  cols: number;
  gap: number;
}

export interface ValidatedColAttrs {
  span: number;
  md?: number;
  sm?: number;
}

/**
 * Default values for the grid system
 */
export const DEFAULTS = {
  cols: 12,
  gap: 16,
  span: 12,
} as const;

/**
 * Known attributes for validation
 */
export const KNOWN_ATTRIBUTES = {
  columns: new Set(["cols", "gap"]),
  col: new Set(["span", "md", "sm"]),
} as const;

/**
 * Parses a value to a positive integer
 */
export function parsePositiveInt(
  value: string | number | undefined,
  defaultValue: number
): ValidationResult<number> {
  if (value === undefined || value === null || value === "") {
    return { value: defaultValue, valid: true };
  }

  const num = typeof value === "number" ? value : parseInt(String(value), 10);

  if (isNaN(num)) {
    return {
      value: defaultValue,
      valid: false,
      warning: `Invalid value "${value}". Expected a positive integer.`,
    };
  }

  if (num < 1) {
    return {
      value: defaultValue,
      valid: false,
      warning: `Value ${num} must be a positive integer (>= 1).`,
    };
  }

  return { value: num, valid: true };
}

/**
 * Validates and clamps a value to a maximum
 */
export function clampToMax(
  value: number,
  max: number,
  fieldName: string
): ValidationResult<number> {
  if (value > max) {
    return {
      value: max,
      valid: false,
      warning: `${fieldName}=${value} exceeds maximum ${max}. Clamping to ${max}.`,
    };
  }
  return { value, valid: true };
}

/**
 * Validates columns directive attributes
 */
export function validateColumnsAttrs(
  input: ColumnsValidationInput
): { result: ValidatedColumnsAttrs; warnings: string[] } {
  const warnings: string[] = [];

  const colsResult = parsePositiveInt(input.cols, DEFAULTS.cols);
  if (colsResult.warning) {
    warnings.push(colsResult.warning);
  }

  const gapResult = parsePositiveInt(input.gap, DEFAULTS.gap);
  if (gapResult.warning) {
    warnings.push(gapResult.warning);
  }

  return {
    result: {
      cols: colsResult.value,
      gap: gapResult.value,
    },
    warnings,
  };
}

/**
 * Validates col directive attributes
 */
export function validateColAttrs(
  input: ColValidationInput
): { result: ValidatedColAttrs; warnings: string[] } {
  const warnings: string[] = [];
  const parentCols = input.parentCols ?? DEFAULTS.cols;

  // Validate span
  const spanResult = parsePositiveInt(input.span, DEFAULTS.span);
  if (spanResult.warning) {
    warnings.push(spanResult.warning);
  }

  let span = spanResult.value;
  const clampResult = clampToMax(span, parentCols, "span");
  if (clampResult.warning) {
    warnings.push(clampResult.warning);
  }
  span = clampResult.value;

  // Validate md (optional)
  let md: number | undefined;
  if (input.md !== undefined) {
    const mdResult = parsePositiveInt(input.md, span);
    if (mdResult.warning) {
      warnings.push(`md: ${mdResult.warning}`);
    }
    md = mdResult.value;
  }

  // Validate sm (optional)
  let sm: number | undefined;
  if (input.sm !== undefined) {
    const smResult = parsePositiveInt(input.sm, md ?? span);
    if (smResult.warning) {
      warnings.push(`sm: ${smResult.warning}`);
    }
    sm = smResult.value;
  }

  return {
    result: {
      span,
      ...(md !== undefined && { md }),
      ...(sm !== undefined && { sm }),
    },
    warnings,
  };
}

/**
 * Checks for unknown attributes and returns warnings
 */
export function checkUnknownAttributes(
  attrs: Record<string, unknown>,
  knownAttrs: Set<string>,
  directiveName: string
): string[] {
  const warnings: string[] = [];

  for (const key of Object.keys(attrs)) {
    if (!knownAttrs.has(key)) {
      warnings.push(
        `Unknown attribute "${key}" on :::${directiveName} directive. Ignoring.`
      );
    }
  }

  return warnings;
}

/**
 * Validates that a col is inside a columns container
 */
export function validateColParent(hasColumnsParent: boolean): string | null {
  if (!hasColumnsParent) {
    return ":::col directive must be a direct child of :::columns";
  }
  return null;
}
