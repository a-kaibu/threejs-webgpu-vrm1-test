import { defineConfig } from "vite-plus";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8989",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
      // VRMs made by the henshin dashboard (tools/img2vrm.html, "カメラで動かす" -> /live?vrm=...)
      "/henshin": {
        target: process.env.HENSHIN_DASH ?? "http://163.221.174.199:8765",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/henshin/, ""),
      },
    },
  },
  fmt: {},
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
  },
});
