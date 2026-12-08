import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    button: "src/button.tsx",
    "text-field": "src/text-field.tsx",
    label: "src/label.tsx",
    badge: "src/badge.tsx",
    checkbox: "src/checkbox.tsx",
    radio: "src/radio.tsx",
    switch: "src/switch.tsx",
    avatar: "src/avatar.tsx",
  },
  format: ["esm"],
  dts: false,
  clean: true,
  treeshake: true,
  splitting: false,
  external: [
    "react",
    "react-dom",
    "react/jsx-runtime",
    "react-aria-components",
    "react-aria-components/Button",
    "react-aria-components/Group",
    "react-aria-components/TextField",
    "react-aria-components/Label",
    "react-aria-components/Text",
    "react-aria-components/Switch",
    "tailwind-variants",
    "tailwind-variants/lite",
  ],
});
