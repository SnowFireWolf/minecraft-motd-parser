import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["cjs", "esm"],
  sourcemap: true,
  clean: true,
  // type declarations are emitted separately by `tsc` into types/ (build:declarations)
  dts: false,
  minify: true,
  // keep the published file names: dist/index.js (CJS) and dist/index.mjs (ESM).
  // tsdown defaults to index.cjs, which would break "main" in package.json
  fixedExtension: false,
  // src/index.ts has named + default exports; keep that shape and silence MIXED_EXPORTS
  outputOptions: { exports: "named" },
});
