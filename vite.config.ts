import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

const notices = [
  'react',
  'react-dom',
  'scheduler',
  'lucide-react',
  '@fontsource/ibm-plex-sans-thai',
  '@fontsource-variable/plus-jakarta-sans',
]
  .map((name) => name + '\n' + readFileSync('node_modules/' + name + '/LICENSE', 'utf8'))
  .join('\n\n')

export default defineConfig({
  plugins: [
    react(),
    viteSingleFile(),
    {
      name: 'embedded-licenses',
      transformIndexHtml: {
        order: 'post',
        handler: (html) =>
          html.replace('</body>', '<!--\n' + notices.replaceAll('-->', '-- >') + '\n-->\n</body>'),
      },
    },
  ],
  build: { target: 'es2022' },
})
