import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, transformWithEsbuild, type Plugin } from "vite";

const here = fileURLToPath(new URL(".", import.meta.url));

/** Vite keeps whitespace in ES-format library builds; this bundle is final, so minify fully. */
const minifyBundle = (): Plugin => ({
  name: "keyframe-lights:minify-bundle",
  apply: "build",
  renderChunk: {
    order: "post",
    async handler(code, chunk) {
      const out = await transformWithEsbuild(code, chunk.fileName, {
        minify: true,
        format: "esm",
        target: "es2021",
        legalComments: "none",
      });
      return { code: out.code, map: null };
    },
  },
});

// `npm run dev` serves dev/index.html (mock backend) at http://localhost:5173/dev/
// `npm run build` writes two self-contained ES modules (Lit bundled) into the integration: the panel and the card.
// `vite build --mode card` writes the Lovelace card as its own small bundle.
export default defineConfig(({ mode }) => {
  const card = mode === "card";
  return {
    server: { port: 5173, strictPort: false, open: false },
    plugins: [minifyBundle()],
    build: {
      outDir: resolve(here, "../custom_components/keyframe_lights/frontend"),
      emptyOutDir: false,
      target: "es2021",
      sourcemap: false,
      lib: {
        entry: resolve(here, card ? "src/card/index.ts" : "src/keyframe-lights-panel.ts"),
        formats: ["es"] as ["es"],
        fileName: () => (card ? "keyframe-lights-card.js" : "keyframe-lights-panel.js"),
      },
      rollupOptions: {
        output: { inlineDynamicImports: true },
      },
    },
  };
});
