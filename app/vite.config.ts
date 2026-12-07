import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const base =
  (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.VITE_BASE_PATH ||
  "/";

export default defineConfig({
  base,
  plugins: [react()],
});
