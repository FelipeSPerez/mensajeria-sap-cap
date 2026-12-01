import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  // Lee frontend_react/.env sin exigir prefijo VITE_ (solo se usa en la config, no llega al navegador).
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget = env.API_PROXY_TARGET || "http://localhost:3020";
  const socketTarget = env.SOCKET_PROXY_TARGET || "http://localhost:3001";
  const secure = (target) => target.startsWith("https://");

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      proxy: {
        "/api": {
          target: apiTarget,
          changeOrigin: true,
          secure: secure(apiTarget),
        },
        "/socket.io": {
          target: socketTarget,
          ws: true,
          changeOrigin: true,
          secure: secure(socketTarget),
        },
      },
    },
  };
});
