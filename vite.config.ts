import { defineConfig, Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * 将打包产物内联为单文件 index.html（移除 type="module" 与 crossorigin），
 * 彻底解决 macOS WKWebView 在 file:// 协议下加载 ES Module 的 CORS 白屏问题。
 */
function inlineSingleFilePlugin(): Plugin {
  return {
    name: 'inline-single-file',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const htmlAsset = bundle['index.html']
      if (!htmlAsset || htmlAsset.type !== 'asset') return
      let html = String(htmlAsset.source)

      for (const [fileName, chunk] of Object.entries(bundle)) {
        if (chunk.type === 'asset' && fileName.endsWith('.css')) {
          const cssTagRe = new RegExp(`<link[^>]*href=["']\\.?/?${fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*>`, 'i')
          if (cssTagRe.test(html)) {
            html = html.replace(cssTagRe, () => `<style>\n${String(chunk.source)}\n</style>`)
            delete bundle[fileName]
          }
        } else if (chunk.type === 'chunk' && chunk.isEntry) {
          const jsTagRe = new RegExp(`<script[^>]*src=["']\\.?/?${fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*></script>`, 'i')
          if (jsTagRe.test(html)) {
            const safeCode = chunk.code.replace(/<\/script>/gi, '<\\/script>')
            html = html.replace(jsTagRe, () => `<script>\n${safeCode}\n</script>`)
            delete bundle[fileName]
          }
        }
      }

      // 兜底把任何 <script type="module" 放到 body 末尾确保 #root 已挂载
      const inlineScriptMatch = html.match(/<script>[\s\S]*?<\/script>/i)
      if (inlineScriptMatch) {
        html = html.replace(inlineScriptMatch[0], '')
        html = html.replace('</body>', `${inlineScriptMatch[0]}\n  </body>`)
      }

      htmlAsset.source = html
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), inlineSingleFilePlugin()],
  base: './',
  build: {
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true,
      },
    },
  },
})
