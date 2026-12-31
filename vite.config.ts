import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { cpSync, createReadStream, existsSync, mkdirSync, statSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(fileURLToPath(import.meta.url))

const MIME: Record<string, string> = {
  '.json': 'application/json',
  '.mp3': 'audio/mpeg',
  '.ttf': 'font/ttf',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
}

function rootStatic(): Plugin {
  const copy = (outDir: string) => {
    for (const dir of ['data', 'audio', 'fonts']) {
      const from = resolve(root, dir)
      const to = resolve(outDir, dir)
      if (!existsSync(from)) continue
      mkdirSync(outDir, { recursive: true })
      cpSync(from, to, { recursive: true })
    }
  }
  return {
    name: 'root-static-data-audio',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = decodeURIComponent((req.url || '').split('?')[0])
        if (!/^\/(data|audio|fonts)\//.test(url)) return next()
        const file = join(root, url)
        try {
          const st = statSync(file)
          if (!st.isFile()) return next()
          res.setHeader('Content-Type', MIME[extname(file)] || 'application/octet-stream')
          createReadStream(file).pipe(res)
        } catch {
          next()
        }
      })
    },
    closeBundle() {
      copy(resolve(root, 'dist'))
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), rootStatic()],
  publicDir: 'public',
  server: { port: 5173, fs: { allow: ['.'] } },
  preview: { port: 4173 },
  build: { outDir: 'dist', assetsDir: 'assets', sourcemap: false },
})
