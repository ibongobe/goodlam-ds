# Motion rules for agents

> Placement and motion rules for Motion. Styles live in `packages/spec/examples/component-styles/motion.styles.json` and the component tokens.

## When to use

- Enter, exit, and state changes in product UI: fade, scale-fade, slide, collapse, press, popover, tooltip, tabs indicator.

## When not to use

- A one-off marketing animation that is not in the preset list: stop and ask.
- Changing a component's built-in transition from outside.

## Allowed

- Import Motion or MotionProvider from @goodlam/react/motion.
- Pass a preset name. Do not pass a duration or an easing.
- Wrap a subtree in MotionProvider when the product offers its own reduce-motion setting. The operating system setting is honored even without the provider.

## Forbidden — STRICT (checked by MCP `check_violations`)

### `motion-presets-only` — STRICT · accepted

Motion exposes only the named presets fade, scale-fade, slide-up, slide-down, collapse, press, popover, tooltip, and tabs-indicator. Each preset reads motion.duration.*, motion.easing.*, motion.distance.*, and motion.scale.*. The public props do not accept a duration string or an easing string. prefers-reduced-motion collapses motion.duration.* to 0ms, and spatial transforms are dropped so only an instant opacity change remains. Do not override the transition with a custom duration, a bounce easing, or an ad-hoc keyframe.

A shared motion scale keeps every control on the same clock. A local duration or a bounce easing makes one component feel like a different kit, and it ignores reduced motion.

## Anti-patterns

- A custom duration, bounce easing, or keyframe on this component.

## Agent instructions

Must:
- Motion exposes only the named presets fade, scale-fade, slide-up, slide-down, collapse, press, popover, tooltip, and tabs-indicator. Each preset reads motion.duration.*, motion.easing.*, motion.distance.*, and motion.scale.*. The public props do not accept a duration string or an easing string. prefers-reduced-motion collapses motion.duration.* to 0ms, and spatial transforms are dropped so only an instant opacity change remains. Do not override the transition with a custom duration, a bounce easing, or an ad-hoc keyframe.

Must not:
- Invent a duration, easing, color, or radius.

Stop and ask when:
- The screen needs a variant that is not in components.json.
