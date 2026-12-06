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

      const entryScripts: string[] = []

      for (const [fileName, chunk] of Object.entries(bundle)) {
        if (chunk.type === 'asset' && fileName.endsWith('.css')) {
          const cssTagRe = new RegExp(`<link[^>]*href=["']\\.?/?${fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*>`, 'i')
          if (cssTagRe.test(html)) {
            const safeCss = String(chunk.source).replace(/<\/style>/gi, '<\\/style>')
            html = html.replace(cssTagRe, () => `<style>\n${safeCss}\n</style>`)
            delete bundle[fileName]
          }
        } else if (chunk.type === 'chunk' && chunk.isEntry) {
          const jsTagRe = new RegExp(`<script[^>]*src=["']\\.?/?${fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*></script>`, 'i')
          if (jsTagRe.test(html)) {
            html = html.replace(jsTagRe, () => '')
            entryScripts.push(chunk.code.replace(/<\/script>/gi, '<\\/script>'))
            delete bundle[fileName]
          }
        }
      }

      if (entryScripts.length > 0) {
        const scriptBlock = entryScripts.map((c) => `<script>\n${c}\n</script>`).join('\n')
        const bodyCloseIdx = html.lastIndexOf('</body>')
        if (bodyCloseIdx !== -1) {
          html = html.slice(0, bodyCloseIdx) + scriptBlock + '\n  ' + html.slice(bodyCloseIdx)
        } else {
          html += scriptBlock
        }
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
