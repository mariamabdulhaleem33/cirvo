import { defineConfig, loadEnv } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

const DEFAULT_API_TARGET = "https://api-production-02c752e5.up.railway.app"
const DEFAULT_WORLD_TARGET = "wss://world-production-3639b651.up.railway.app"

const DEFAULT_WORLD_ORIGIN = "https://web-production-80f2e45c.up.railway.app"

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "")
  const apiTarget = env.API_PROXY_TARGET || DEFAULT_API_TARGET
  const worldTarget = env.WORLD_PROXY_TARGET || DEFAULT_WORLD_TARGET

  const worldOrigin = new URL(env.WORLD_PROXY_ORIGIN || DEFAULT_WORLD_ORIGIN).origin

  return {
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
      host: "0.0.0.0",

      allowedHosts: true,
      proxy: {
        "/api": {
          target: apiTarget,
          changeOrigin: true,
          secure: true,
          cookieDomainRewrite: "localhost",
          cookiePathRewrite: "/",
        },
        "/sanctum": {
          target: apiTarget,
          changeOrigin: true,
          secure: true,
          cookieDomainRewrite: "localhost",
          cookiePathRewrite: "/",
        },

        "/world": {
          target: worldTarget,
          ws: true,
          changeOrigin: true,
          secure: true,
          headers: {
            Origin: worldOrigin,
          },
          rewrite: (path) => {
            const suffix = path.replace(/^\/world/, "")
            if (!suffix || suffix === "/") return "/"
            return suffix.startsWith("/") ? suffix : `/${suffix}`
          },
        },
      },
    },
  }
})
