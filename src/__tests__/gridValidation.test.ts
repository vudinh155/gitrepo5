import { describe, it, expect } from "vitest";
import {
  parsePositiveInt,
  clampToMax,
  validateColumnsAttrs,
  validateColAttrs,
  checkUnknownAttributes,
  validateColParent,
  DEFAULTS,
  KNOWN_ATTRIBUTES,
} from "../validation";

describe("Grid Validation", () => {
  describe("parsePositiveInt", () => {
    it("parses valid positive integer string", () => {
      const result = parsePositiveInt("6", 12);
      expect(result.value).toBe(6);
      expect(result.valid).toBe(true);
      expect(result.warning).toBeUndefined();
    });

    it("parses valid positive integer number", () => {
      const result = parsePositiveInt(8, 12);
      expect(result.value).toBe(8);
      expect(result.valid).toBe(true);
    });

    it("returns default for undefined", () => {
      const result = parsePositiveInt(undefined, 12);
      expect(result.value).toBe(12);
      expect(result.valid).toBe(true);
    });

    it("returns default for null", () => {
      const result = parsePositiveInt(null as unknown as string, 12);
      expect(result.value).toBe(12);
      expect(result.valid).toBe(true);
    });

    it("returns default for empty string", () => {
      const result = parsePositiveInt("", 12);
      expect(result.value).toBe(12);
      expect(result.valid).toBe(true);
    });

    it("returns default with warning for NaN", () => {
      const result = parsePositiveInt("abc", 12);
      expect(result.value).toBe(12);
      expect(result.valid).toBe(false);
      expect(result.warning).toContain("Invalid value");
    });

    it("returns default with warning for zero", () => {
      const result = parsePositiveInt(0, 12);
      expect(result.value).toBe(12);
      expect(result.valid).toBe(false);
      expect(result.warning).toContain("positive integer");
    });

    it("returns default with warning for negative", () => {
      const result = parsePositiveInt(-5, 12);
      expect(result.value).toBe(12);
      expect(result.valid).toBe(false);
      expect(result.warning).toContain("positive integer");
    });

    it("handles string with leading zeros", () => {
      const result = parsePositiveInt("007", 12);
      expect(result.value).toBe(7);
      expect(result.valid).toBe(true);
    });

    it("handles floating point by truncating", () => {
      const result = parsePositiveInt("6.9", 12);
      expect(result.value).toBe(6);
      expect(result.valid).toBe(true);
    });
  });

  describe("clampToMax", () => {
    it("returns value unchanged when within max", () => {
      const result = clampToMax(6, 12, "span");
      expect(result.value).toBe(6);
      expect(result.valid).toBe(true);
    });

    it("returns value unchanged when equal to max", () => {
      const result = clampToMax(12, 12, "span");
      expect(result.value).toBe(12);
      expect(result.valid).toBe(true);
    });

    it("clamps value with warning when exceeding max", () => {
      const result = clampToMax(20, 12, "span");
      expect(result.value).toBe(12);
      expect(result.valid).toBe(false);
      expect(result.warning).toContain("exceeds");
      expect(result.warning).toContain("Clamping");
    });
  });

  describe("validateColumnsAttrs", () => {
    it("validates valid columns attributes", () => {
      const { result, warnings } = validateColumnsAttrs({ cols: 12, gap: 16 });
      expect(result.cols).toBe(12);
      expect(result.gap).toBe(16);
      expect(warnings).toHaveLength(0);
    });

    it("uses defaults when not specified", () => {
      const { result, warnings } = validateColumnsAttrs({});
      expect(result.cols).toBe(DEFAULTS.cols);
      expect(result.gap).toBe(DEFAULTS.gap);
      expect(warnings).toHaveLength(0);
    });

    it("parses string values", () => {
      const { result, warnings } = validateColumnsAttrs({ cols: "16", gap: "24" });
      expect(result.cols).toBe(16);
      expect(result.gap).toBe(24);
      expect(warnings).toHaveLength(0);
    });

    it("collects warnings for invalid values", () => {
      const { result, warnings } = validateColumnsAttrs({ cols: "abc", gap: "-5" });
      expect(result.cols).toBe(DEFAULTS.cols);
      expect(result.gap).toBe(DEFAULTS.gap);
      expect(warnings.length).toBeGreaterThan(0);
    });
  });

  describe("validateColAttrs", () => {
    it("validates valid col attributes", () => {
      const { result, warnings } = validateColAttrs({ span: 6, parentCols: 12 });
      expect(result.span).toBe(6);
      expect(warnings).toHaveLength(0);
    });

    it("validates with responsive breakpoints", () => {
      const { result, warnings } = validateColAttrs({
        span: 4,
        md: 6,
        sm: 12,
        parentCols: 12,
      });
      expect(result.span).toBe(4);
      expect(result.md).toBe(6);
      expect(result.sm).toBe(12);
      expect(warnings).toHaveLength(0);
    });

    it("clamps span to parentCols", () => {
      const { result, warnings } = validateColAttrs({ span: 20, parentCols: 12 });
      expect(result.span).toBe(12);
      expect(warnings.length).toBeGreaterThan(0);
      expect(warnings.some((w) => w.includes("Clamping"))).toBe(true);
    });

    it("uses default parentCols when not specified", () => {
      const { result, warnings } = validateColAttrs({ span: 6 });
      expect(result.span).toBe(6);
      expect(warnings).toHaveLength(0);
    });

    it("excludes md/sm from result when not provided", () => {
      const { result } = validateColAttrs({ span: 6 });
      expect(result.md).toBeUndefined();
      expect(result.sm).toBeUndefined();
    });

    it("warns on invalid md value", () => {
      const { result, warnings } = validateColAttrs({ span: 6, md: "invalid" });
      expect(result.span).toBe(6);
      expect(result.md).toBe(6); // Falls back to span
      expect(warnings.length).toBeGreaterThan(0);
    });

    it("warns on invalid sm value", () => {
      const { result, warnings } = validateColAttrs({ span: 6, sm: -1 });
      expect(result.span).toBe(6);
      expect(result.sm).toBe(6); // Falls back to span
      expect(warnings.length).toBeGreaterThan(0);
    });
  });

  describe("checkUnknownAttributes", () => {
    it("returns empty array for valid attributes", () => {
      const warnings = checkUnknownAttributes(
        { cols: 12, gap: 16 },
        KNOWN_ATTRIBUTES.columns,
        "columns"
      );
      expect(warnings).toHaveLength(0);
    });

    it("returns warnings for unknown attributes", () => {
      const warnings = checkUnknownAttributes(
        { cols: 12, unknown: "value", another: true },
        KNOWN_ATTRIBUTES.columns,
        "columns"
      );
      expect(warnings).toHaveLength(2);
      expect(warnings.some((w) => w.includes("unknown"))).toBe(true);
      expect(warnings.some((w) => w.includes("another"))).toBe(true);
    });

    it("works with col attributes", () => {
      const warnings = checkUnknownAttributes(
        { span: 6, md: 12, invalid: "x" },
        KNOWN_ATTRIBUTES.col,
        "col"
      );
      expect(warnings).toHaveLength(1);
      expect(warnings[0]).toContain("invalid");
    });
  });

  describe("validateColParent", () => {
    it("returns null when col has columns parent", () => {
      const error = validateColParent(true);
      expect(error).toBeNull();
    });

    it("returns error message when col has no columns parent", () => {
      const error = validateColParent(false);
      expect(error).not.toBeNull();
      expect(error).toContain(":::col");
      expect(error).toContain(":::columns");
    });
  });

  describe("DEFAULTS", () => {
    it("has correct default values", () => {
      expect(DEFAULTS.cols).toBe(12);
      expect(DEFAULTS.gap).toBe(16);
      expect(DEFAULTS.span).toBe(12);
    });
  });

  describe("KNOWN_ATTRIBUTES", () => {
    it("has correct columns attributes", () => {
      expect(KNOWN_ATTRIBUTES.columns.has("cols")).toBe(true);
      expect(KNOWN_ATTRIBUTES.columns.has("gap")).toBe(true);
      expect(KNOWN_ATTRIBUTES.columns.has("span")).toBe(false);
    });

    it("has correct col attributes", () => {
      expect(KNOWN_ATTRIBUTES.col.has("span")).toBe(true);
      expect(KNOWN_ATTRIBUTES.col.has("md")).toBe(true);
      expect(KNOWN_ATTRIBUTES.col.has("sm")).toBe(true);
      expect(KNOWN_ATTRIBUTES.col.has("cols")).toBe(false);
    });
  });
});
