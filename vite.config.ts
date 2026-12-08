import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// dev: served at /gus_nj/ (e.g. http://localhost:5173/gus_nj/)
// build: base './' + hash routing → works on GitHub Pages under any repo name
export default defineConfig(({ command }) => ({
  base: command === 'serve' ? '/gus_nj/' : './',
  plugins: [react()],
}))
