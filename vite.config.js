import { defineConfig, loadEnv } from 'vite'
import { viteStaticCopy } from 'vite-plugin-static-copy'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  return {
    base: env.VITE_BASE || '/',
    build: {
      outDir: 'BOUTIN_Alexis_TP_DevFront1',
    },
    plugins: [
      viteStaticCopy({
        targets: [
          { src: 'js', dest: '.' },
          { src: 'main.js', dest: '.' },
          { src: 'data', dest: '.' },
          { src: 'css/images/**', dest: '' },
          { src: 'css/leaflet.routing.icons.png', dest: 'css' },
          { src: 'css/routing-icon.png', dest: 'css' },
        ]
      })
    ],
  }
})