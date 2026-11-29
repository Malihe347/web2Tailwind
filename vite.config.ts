import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// The booking API runs as its own compose service; the dev server proxies it so
// the browser talks to a single origin (no CORS, no separate API host).
const apiProxyTarget = process.env.API_PROXY_TARGET ?? "http://127.0.0.1:4000"

const proxy = {
  "/api": {
    target: apiProxyTarget,
    changeOrigin: true,
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: { proxy },
  preview: { proxy },
})
