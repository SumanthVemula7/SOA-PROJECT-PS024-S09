import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The dev server runs on http://localhost:3000 and forwards every /api call to
// the API gateway on :8080. Because the browser only ever talks to :3000, there
// are no CORS issues and the X-Instance-Port header stays readable.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: true,
    proxy: {
      "/api": { target: "http://localhost:8080", changeOrigin: true }
    }
  },
  preview: {
    port: 3000,
    proxy: {
      "/api": { target: "http://localhost:8080", changeOrigin: true }
    }
  }
});
