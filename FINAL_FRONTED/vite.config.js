import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Las pantallas de HU-3 importan "react-router-dom"; se apunta a "react-router" para que
    // todo el proyecto use una sola copia del router (si no, los Link/useNavigate no verían el router).
    alias: { "react-router-dom": "react-router" },
  },
});
