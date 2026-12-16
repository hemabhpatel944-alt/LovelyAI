import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

// Include lazy chunks as well as the entry point so a saved session can be the
// first page opened offline. Keep the worker out of the development server.
const offline: Plugin = {
  name: 'lovelyai-offline',
  apply: 'build',
  enforce: 'post',
  generateBundle(_, bundle) {
    const assets = [...Object.keys(bundle), 'lumi.svg', 'study.svg'].map((name) => '/' + name)
    const worker = readFileSync('src/offline-worker.js', 'utf8')
    const version = createHash('sha256')
      .update(JSON.stringify(assets))
      .update(worker)
      .update(readFileSync('public/lumi.svg'))
      .update(readFileSync('public/study.svg'))
      .digest('hex')
      .slice(0, 16)
    this.emitFile({
      type: 'asset',
      fileName: 'sw.js',
      source:
        'const assets = ' +
        JSON.stringify(assets) +
        '\nconst cacheName = "lovelyai-shell-' +
        version +
        '"\n' +
        worker,
    })
  },
}

export default defineConfig({ plugins: [react(), tailwind(), offline] })
