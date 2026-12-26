import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // three.js scenes mutate scene objects every frame inside useFrame, which is how
  // React Three Fiber is meant to be used; the React Compiler immutability rule
  // can't model that, so it is off for these files only.
  {
    files: ["src/components/three/**"],
    rules: { "react-hooks/immutability": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vendored React Bits components (kept as upstream ships them).
    "src/components/reactbits/**",
  ]),
]);

export default eslintConfig;
