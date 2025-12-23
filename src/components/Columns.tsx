import React from "react";

export interface ColumnsProps {
  /**
   * Total number of grid columns
   * @default 12
   */
  cols?: number;

  /**
   * Gap between grid columns in pixels
   * @default 16
   */
  gap?: number;

  /**
   * Child elements (should be Col components)
   */
  children?: React.ReactNode;

  /**
   * Additional class name
   */
  className?: string;
}

/**
 * Grid container component using CSS Grid.
 *
 * Defines a grid layout with configurable column count and gap.
 * Child Col components will span across the defined grid.
 *
 * @example
 * ```tsx
 * <Columns cols={12} gap={16}>
 *   <Col span={6}>Left</Col>
 *   <Col span={6}>Right</Col>
 * </Columns>
 * ```
 */
export function Columns({
  cols = 12,
  gap = 16,
  children,
  className,
}: ColumnsProps): JSX.Element {
  const style = {
    "--grid-cols": cols,
    "--grid-gap": `${gap}px`,
  } as React.CSSProperties;

  const classNames = ["grid-columns", className].filter(Boolean).join(" ");

  return (
    <div className={classNames} style={style}>
      {children}
    </div>
  );
}

export default Columns;
