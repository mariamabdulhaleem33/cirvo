import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

export default defineConfig({
  devtools: {
    apply: "serve",
  },
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": new URL("./src", import.meta.url).pathname,
    },
  },
  server: {
    proxy: {
      "/api": {
        target: "https://web-production-80f2e45c.up.railway.app",
        changeOrigin: true,
        secure: true,
        cookieDomainRewrite: "localhost",
        cookiePathRewrite: "/",
      },
      "/sanctum": {
        target: "https://web-production-80f2e45c.up.railway.app",
        changeOrigin: true,
        secure: true,
        cookieDomainRewrite: "localhost",
        cookiePathRewrite: "/",
      },
    },
  },
})