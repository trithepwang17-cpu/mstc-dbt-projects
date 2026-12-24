import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // ตอนพัฒนา: หน้าเว็บรันที่ Vite ส่วน /api ส่งต่อไปยังเซิร์ฟเวอร์ (npm run dev:api)
  server: { proxy: { '/api': { target: 'http://localhost:8787', changeOrigin: false } } },
});
