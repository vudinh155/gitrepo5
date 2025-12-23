import React from "react";

export interface ColProps {
  /**
   * Number of grid columns to span on desktop
   * @default 12
   */
  span?: number;

  /**
   * Number of grid columns to span on tablet (max-width: 996px)
   */
  md?: number;

  /**
   * Number of grid columns to span on mobile (max-width: 768px)
   */
  sm?: number;

  /**
   * Child content
   */
  children?: React.ReactNode;

  /**
   * Additional class name
   */
  className?: string;
}

/**
 * Grid column component for use within Columns.
 *
 * Defines how many grid columns this item should span.
 * Supports responsive breakpoints via md and sm props.
 *
 * @example
 * ```tsx
 * <Columns>
 *   <Col span={4} md={6} sm={12}>
 *     Responsive content
 *   </Col>
 * </Columns>
 * ```
 */
export function Col({
  span = 12,
  md,
  sm,
  children,
  className,
}: ColProps): JSX.Element {
  // Build inline styles for grid-column span
  // We use CSS custom properties that can be overridden by media queries
  const style = {
    "--col-span": span,
    "--col-span-md": md ?? span,
    "--col-span-sm": sm ?? md ?? span,
  } as React.CSSProperties;

  const classNames = ["grid-col", className].filter(Boolean).join(" ");

  return (
    <div
      className={classNames}
      style={style}
      data-span={span}
      data-md={md}
      data-sm={sm}
    >
      {children}
    </div>
  );
}

export default Col;
