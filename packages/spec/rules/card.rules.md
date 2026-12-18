# Card rules for agents

> Placement and motion rules for Card. Styles live in `packages/spec/examples/component-styles/card.styles.json` and the component tokens.

## When to use

- A group of related content on a page: a stat, a plan, a story.
- A set of cards in a grid, a bento, a horizontal strip, a slider, a featured story with a side list, or a compact row.

## When not to use

- A clickable list row: use List.
- A modal or a menu: use Popover.

## Allowed

- Put an index-1 card on an index-0 canvas and use card.shadow. Do not add a 1px border.
- Use radius 24 (card.radius.standard) for standard, bento, and hero cards, and radius 20 (card.radius.compact) for compact rows and side cards.
- Fade a horizontal strip with card.fade.color and let the next card peek.

## Forbidden — STRICT (checked by MCP `check_violations`)

### `card-no-stroke` — STRICT · accepted

Cards do not use a 1px outline. Separate the card from the canvas with the index-1 fill and card.shadow, in light and in dark.

A hairline border on a card looks like a form control and breaks the surface scale. Fill contrast plus a soft shadow reads in both themes.

### `card-radius` — STRICT · accepted

Standard, bento, and hero cards use card.radius.standard (24). Compact rows and side cards use card.radius.compact (20).

Two radii keep large stories generous and dense rows quieter, without a third radius invented per screen.

## Recommendations

### `card-motion` — RECOMMENDATION · accepted

Card surfaces do not fade in. The slider moves by one page with {motion.duration.base} and {motion.easing.emphasized}. The scroll strip does not animate on its own; the edge fade is a static gradient. prefers-reduced-motion collapses motion.duration.* to 0ms, and spatial transforms are dropped so only an instant opacity change remains. Do not override the transition with a custom duration, a bounce easing, or an ad-hoc keyframe.

A shared motion scale keeps every control on the same clock. A local duration or a bounce easing makes one component feel like a different kit, and it ignores reduced motion.

## Anti-patterns

- A custom duration, bounce easing, or keyframe on this component.

## Agent instructions

Must:
- Card surfaces do not fade in. The slider moves by one page with {motion.duration.base} and {motion.easing.emphasized}. The scroll strip does not animate on its own; the edge fade is a static gradient. prefers-reduced-motion collapses motion.duration.* to 0ms, and spatial transforms are dropped so only an instant opacity change remains. Do not override the transition with a custom duration, a bounce easing, or an ad-hoc keyframe.

Must not:
- Invent a duration, easing, color, or radius.

Stop and ask when:
- The screen needs a variant that is not in components.json.
