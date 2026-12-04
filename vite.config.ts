import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/** 커스텀 도메인 eunji.jobability.co.kr 루트에 놓인다 — base 는 '/' (전역 §4). */
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE ?? '/',   // 학생 리포(github.io/<리포>/) 판: VITE_BASE=/eunji/ npm run build
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true
  },
  server: {
    host: true,
    port: 5193
  }
})
