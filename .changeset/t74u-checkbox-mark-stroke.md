---
"@goodlam/tokens": patch
"@goodlam/spec": patch
"@goodlam/react": patch
---

Evgeny's answers to the icon questions (t74u). Checkbox: the custom animated check / minus marks stay (not Tabler). Their stroke now matches Figma: 2 px at every size (11 / 13 / 15), for both the check and the minus (new token `checkbox.mark.stroke-width` → `border-width.2`). The mark svg (viewBox 16) is sized by `checkbox.size.N.mark`, so the code converts the token to viewBox units (3.2 / 2.667 / 2.286); the draw animation (stroke-dashoffset) is unchanged. Before: 1.56 / 1.875 / 2.19 px. Icons: the stroke scaling with size (1.5 at 24, 1.125 at 18, 1 at 16) is accepted. The Textarea resize grip stays custom, the spinners stay the CSS ring, the larger TextField clear x stays, and the popover body is not lazy-loaded (all accepted, recorded in the rules).
