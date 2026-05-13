import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

export default defineConfig(({ mode }) => {
  const target = process.env.BUILD_TARGET;

  // Content script build — IIFE bundle with CSS inlined
  if (target === "content") {
    return {
      plugins: [react()],
      define: {
        "process.env.NODE_ENV": JSON.stringify(mode),
      },
      build: {
        outDir: "dist",
        emptyOutDir: false,
        cssCodeSplit: false,
        lib: {
          entry: resolve(__dirname, "src/content/index.tsx"),
          name: "SpeechyAIContent",
          formats: ["iife"],
          fileName: () => "content.js",
        },
        rollupOptions: {
          output: {
            assetFileNames: "content.[ext]",
          },
        },
      },
      resolve: {
        alias: {
          "@": resolve(__dirname, "src"),
        },
      },
    };
  }

  // Default: Popup build (standard Vite SPA)
  return {
    plugins: [react()],
    build: {
      outDir: "dist",
      emptyOutDir: true,
    },
    resolve: {
      alias: {
        "@": resolve(__dirname, "src"),
      },
    },
  };
});
