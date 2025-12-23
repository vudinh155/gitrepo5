# Grid Columns DSL - Examples

This file demonstrates various uses of the grid columns DSL.

## Basic Two-Column Layout

:::columns
:::col{span=6}

### Left Column

This is the left column content. It spans 6 out of 12 columns.

- Bullet point 1
- Bullet point 2
- Bullet point 3

:::
:::col{span=6}

### Right Column

This is the right column content. It also spans 6 columns.

```js
const example = "code block";
console.log(example);
```

:::
:::

## Responsive Layout

:::columns
:::col{span=4 md=6 sm=12}

### Card 1

On desktop: 4 columns
On tablet: 6 columns
On mobile: 12 columns (full width)

:::
:::col{span=4 md=6 sm=12}

### Card 2

Same responsive behavior.

:::
:::col{span=4 md=12 sm=12}

### Card 3

This one goes full width on tablet and mobile.

:::
:::

## Custom Grid (16 columns)

:::columns{cols=16 gap=24}
:::col{span=4}

### Quarter

4/16 = 25% width

:::
:::col{span=8}

### Half

8/16 = 50% width

:::
:::col{span=4}

### Quarter

4/16 = 25% width

:::
:::

## Three-Column Layout

:::columns{gap=32}
:::col{span=4}

### Feature 1

Description of feature one.

:::
:::col{span=4}

### Feature 2

Description of feature two.

:::
:::col{span=4}

### Feature 3

Description of feature three.

:::
:::

## Asymmetric Layout

:::columns
:::col{span=3}

### Sidebar

Narrow sidebar content.

:::
:::col{span=9}

### Main Content

This is the main content area. It takes up 9 columns (75% of the grid).

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.

:::
:::

## Auto-Wrap Example

When column spans exceed the grid, they wrap automatically:

:::columns{cols=12}
:::col{span=8}

### First Row

This takes 8 columns.

:::
:::col{span=8}

### Second Row (Wrapped)

This also requests 8 columns, but since 8+8=16 > 12, it wraps to the next row.

:::
:::

## Nested Content

:::columns
:::col{span=6}

### Rich Content

> Blockquotes work inside columns.

| Table | Column |
|-------|--------|
| A     | 1      |
| B     | 2      |

:::
:::col{span=6}

### Code Example

```typescript
interface GridConfig {
  cols: number;
  gap: number;
}

const config: GridConfig = {
  cols: 12,
  gap: 16,
};
```

:::
:::
