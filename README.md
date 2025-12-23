# Grid Columns DSL for Docusaurus

A grid-based column layout DSL for Docusaurus using Markdown Directives.

## Features

- **Semantic layout** - Uses `:::columns` and `:::col` directives
- **CSS Grid-based** - True grid layout, not row-based
- **Responsive** - Built-in tablet (`md`) and mobile (`sm`) breakpoints
- **Validated** - Automatic validation and value clamping
- **Minimal** - Just the essentials, no bloat

## Installation

```bash
npm install @docusaurus/remark-grid-columns
```

## Setup

### 1. Configure the remark plugin

In `docusaurus.config.js`:

```js
const remarkGridColumns = require('@docusaurus/remark-grid-columns').remarkGridColumns;

module.exports = {
  presets: [
    [
      '@docusaurus/preset-classic',
      {
        docs: {
          remarkPlugins: [remarkGridColumns],
        },
        blog: {
          remarkPlugins: [remarkGridColumns],
        },
      },
    ],
  ],
};
```

### 2. Import the CSS

In `src/css/custom.css`:

```css
@import '@docusaurus/remark-grid-columns/dist/css/grid-columns.css';
```

### 3. Register the components

In `src/theme/MDXComponents.js`:

```js
import MDXComponents from '@theme-original/MDXComponents';
import { Columns, Col } from '@docusaurus/remark-grid-columns';

export default {
  ...MDXComponents,
  Columns,
  Col,
};
```

## Syntax

### Basic Usage

```md
:::columns
:::col{span=6}
Left column content
:::
:::col{span=6}
Right column content
:::
:::
```

### With Custom Grid

```md
:::columns{cols=12 gap=24}
:::col{span=4}
One third
:::
:::col{span=8}
Two thirds
:::
:::
```

### Responsive Breakpoints

```md
:::columns
:::col{span=4 md=6 sm=12}
Responsive content
:::
:::col{span=8 md=6 sm=12}
More content
:::
:::
```

## Attributes

### `:::columns`

| Attribute | Type   | Default | Description                    |
|-----------|--------|---------|--------------------------------|
| `cols`    | number | 12      | Total number of grid columns   |
| `gap`     | number | 16      | Gap between columns (px)       |

### `:::col`

| Attribute | Type   | Default | Description                            |
|-----------|--------|---------|----------------------------------------|
| `span`    | number | 12      | Columns to span on desktop             |
| `md`      | number | span    | Columns to span on tablet (≤996px)     |
| `sm`      | number | md/span | Columns to span on mobile (≤768px)     |

## Rules

1. `:::col` must be a direct child of `:::columns`
2. Columns auto-wrap when cumulative span exceeds `cols`
3. Unknown attributes are ignored with warnings
4. Invalid values are clamped to valid ranges

## Validation

The plugin validates all inputs:

- `span` must be a positive integer ≤ `cols`
- `md`/`sm` must be positive integers if specified
- Invalid values use defaults and emit warnings
- `span` values exceeding `cols` are clamped

## Examples

### Two-Column Layout

```md
:::columns
:::col{span=6}
## Left Side
Content for the left column.
:::
:::col{span=6}
## Right Side
Content for the right column.
:::
:::
```

### Three-Column Layout

```md
:::columns{gap=32}
:::col{span=4}
First
:::
:::col{span=4}
Second
:::
:::col{span=4}
Third
:::
:::
```

### Responsive Card Layout

```md
:::columns
:::col{span=3 md=6 sm=12}
Card 1
:::
:::col{span=3 md=6 sm=12}
Card 2
:::
:::col{span=3 md=6 sm=12}
Card 3
:::
:::col{span=3 md=6 sm=12}
Card 4
:::
:::
```

### Auto-Wrapping

When spans exceed the column count, items wrap to the next row:

```md
:::columns{cols=12}
:::col{span=8}
This takes 8 columns
:::
:::col{span=8}
This wraps to the next row
:::
:::
```

## API

### remarkGridColumns

The remark plugin that transforms directives.

```ts
import { remarkGridColumns } from '@docusaurus/remark-grid-columns';

// Use in unified pipeline
unified()
  .use(remarkParse)
  .use(remarkDirective)
  .use(remarkGridColumns)
  .process(markdown);
```

### Components

```tsx
import { Columns, Col } from '@docusaurus/remark-grid-columns';

<Columns cols={12} gap={16}>
  <Col span={6}>Left</Col>
  <Col span={6}>Right</Col>
</Columns>
```

### Validation Utilities

```ts
import {
  validateColumnsAttrs,
  validateColAttrs,
  DEFAULTS,
} from '@docusaurus/remark-grid-columns';

const { result, warnings } = validateColAttrs({
  span: 20,
  parentCols: 12,
});
// result.span === 12 (clamped)
// warnings includes clamping message
```

## Development

```bash
# Install dependencies
npm install

# Run tests
npm test

# Build
npm run build
```

## License

MIT
