import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const backendProxy = {
  "/backend-api": {
    target: "http://127.0.0.1:5000",
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/backend-api/, "/api"),
    configure: (proxy) => proxy.on("error", (error) => console.error("Backend proxy connection failed:", error.message)),
  },
};
const apiProxy = {
  "/api": {
    target: "http://127.0.0.1:5000",
    changeOrigin: true,
    configure: (proxy) => proxy.on("error", (error) => console.error("Backend API connection failed:", error.message)),
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173, strictPort: true, proxy: { ...backendProxy, ...apiProxy } },
  preview: { proxy: { ...backendProxy, ...apiProxy } },
});
