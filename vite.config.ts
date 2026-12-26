import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/* The body face is only discovered once the stylesheet has been parsed. Preloading it from the
   HTML starts that download at once; the file name is hashed, so it is read from the bundle. */
const preloadBodyFont = (): Plugin => ({
  name: 'preload-body-font',
  transformIndexHtml(_html, ctx) {
    const font = Object.keys(ctx.bundle ?? {}).find((file) => /schibsted-grotesk-latin-wght-normal.*\.woff2$/.test(file))
    if (!font) return
    return [
      {
        tag: 'link',
        attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${font}`, crossorigin: true },
        injectTo: 'head',
      },
    ]
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), preloadBodyFont()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
