---
"@goodlam/react": minor
---

TextField and Textarea render the Label primitive for their label: new `labelDescription` (gray line under the label, linked with aria-describedby) and `isLabelHidden` on TextField (Textarea already had it). The label title is now medium weight (label.title.*). Label gets `descriptionId` for fields that have their own helper text. Size: TextField 19.0 → 19.4 kB, Textarea 20.0 → 20.2 kB (limit 21 kB, reported).
