import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const COPYRIGHT_BANNER =
  '/*! DoPrint Designer | Copyright © 2025-2026 eonsee | https://doprint.top | Apache-2.0 | doprint-designer-f9900b51 */'

// React build of the component library. Unlike the Vue builds, the Vue 3
// runtime is bundled here so React projects do not need Vue; `react` stays
// external. Consumers import `doprint-designer/react` and
// `doprint-designer/react/style.css`.
export default defineConfig({
  plugins: [vue()],
  define: {
    // Library builds get no `process.env.NODE_ENV` replacement from Vite, and
    // the bundled Vue runtime reads it. Pin it so the Vue part is always the
    // production build and never depends on the consumer's bundler.
    'process.env.NODE_ENV': JSON.stringify('production'),
    __VUE_OPTIONS_API__: 'true',
    __VUE_PROD_DEVTOOLS__: 'false',
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false',
  },
  build: {
    outDir: 'dist-lib/react',
    emptyOutDir: true,
    // The website's public/ assets are not part of the component library.
    copyPublicDir: false,
    lib: {
      entry: fileURLToPath(new URL('./src/react/lib.ts', import.meta.url)),
      name: 'DoPrintDesignerReact',
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'index.mjs' : 'index.cjs'),
    },
    rollupOptions: {
      external: ['react', 'fabric', 'qrcode', 'jsbarcode', 'pdf-lib'],
      output: {
        globals: { react: 'React' },
        // Next.js App Router: the entry is a Client Component.
        banner: `'use client';\n${COPYRIGHT_BANNER}`,
      },
    },
  },
})
