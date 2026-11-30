import { defineConfig } from "tsup";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    button: "src/button.tsx",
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
    "tailwind-variants",
    "tailwind-variants/lite",
  ],
});
