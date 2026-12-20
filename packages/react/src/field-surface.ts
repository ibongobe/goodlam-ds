import type { MouseEvent, PointerEvent } from "react";

/**
 * Elements inside a field that must keep their own press behavior.
 * The control itself is included so a press on the text still places the caret.
 */
const INTERACTIVE =
  'a, button, input, select, textarea, [contenteditable="true"], [role="button"], [role="checkbox"], [role="link"], [role="radio"], [role="separator"], [role="switch"], [role="tab"]';

function isInteractiveChild(
  target: EventTarget | null,
  surface: EventTarget | null,
): boolean {
  if (!(target instanceof Element) || !(surface instanceof Element))
    return false;
  let node: Element | null = target;
  while (node && node !== surface) {
    if (node.matches(INTERACTIVE)) return true;
    node = node.parentElement;
  }
  return false;
}

/**
 * A press on the visual field (padding, edge, or a decorative icon) focuses
 * the control. preventDefault stops the browser from leaving focus on the
 * wrapper. Presses on the control or on an interactive child are left alone.
 */
export function focusControlOnSurfacePointerDown(
  event: PointerEvent<HTMLElement> | MouseEvent<HTMLElement>,
  control: HTMLElement | null,
  disabled = false,
): void {
  if (disabled || control == null) return;
  if (isInteractiveChild(event.target, event.currentTarget)) return;
  event.preventDefault();
  control.focus();
}
