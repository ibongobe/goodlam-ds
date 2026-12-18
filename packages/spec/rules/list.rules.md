# List rules for agents

> Placement and motion rules for List. Styles live in `packages/spec/examples/component-styles/list.styles.json` and the component tokens.

## When to use

- A menu-like or settings list of rows.
- A scrollable list that fades at the top, the bottom, or both.
- A selectable list with a bulk action bar.

## When not to use

- A single menu inside a field: use Select or Multiselect.
- Page layout regions: those are not part of this set.

## Allowed

- Build rows on ListItem anatomy so icons, checkboxes, and type match the menu row.
- Paint scroll fades with list.fade.color (index-1) so the fade matches the surface in light and dark.
- Use a 1px index-4 hairline for divided lists. Use a borderless 24 or 20 radius surface for inset lists.
- Match the empty state to Popover: an 8px dashed inset, a heading, a caption.

## Forbidden — STRICT (checked by MCP `check_violations`)

### `list-fade-surface` — STRICT · accepted

Scroll fades use list.fade.color, which aliases the index-1 surface, for fade top, bottom, or both. Do not paint the fade with a raw white or black gradient.

A white fade disappears in dark mode and a black fade disappears in light mode. The surface token tracks the theme.

### `list-tokens-only` — STRICT · accepted

Use only list tokens and the motion presets. Do not set raw colors, radii, or durations.

A shared motion scale keeps every control on the same clock. A local duration or a bounce easing makes one component feel like a different kit, and it ignores reduced motion.

## Recommendations

### `list-motion` — RECOMMENDATION · accepted

List rows reuse ListItem hover and press ({motion.duration.fast}, {motion.easing.standard}). Scroll fades are static masks painted with the surface token, not an animation. The bulk bar fades with {motion.duration.fast} and {motion.easing.standard}. prefers-reduced-motion collapses motion.duration.* to 0ms, and spatial transforms are dropped so only an instant opacity change remains. Do not override the transition with a custom duration, a bounce easing, or an ad-hoc keyframe.

A shared motion scale keeps every control on the same clock. A local duration or a bounce easing makes one component feel like a different kit, and it ignores reduced motion.

## Anti-patterns

- A custom duration, bounce easing, or keyframe on this component.

## Agent instructions

Must:
- List rows reuse ListItem hover and press ({motion.duration.fast}, {motion.easing.standard}). Scroll fades are static masks painted with the surface token, not an animation. The bulk bar fades with {motion.duration.fast} and {motion.easing.standard}. prefers-reduced-motion collapses motion.duration.* to 0ms, and spatial transforms are dropped so only an instant opacity change remains. Do not override the transition with a custom duration, a bounce easing, or an ad-hoc keyframe.

Must not:
- Invent a duration, easing, color, or radius.

Stop and ask when:
- The screen needs a variant that is not in components.json.
