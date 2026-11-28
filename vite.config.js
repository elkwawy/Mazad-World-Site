import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from "path";

// Build guard (same rule as the dashboard): a production build
// without VITE_API_URL used to silently point every request at a
// hard-coded domain — fail the production build loudly instead.
// Dev keeps the localhost default so `npm run dev` still works
// with no .env file.
if (process.env.NODE_ENV === 'production' && !process.env.VITE_API_URL) {
  throw new Error(
    'Missing VITE_API_URL: set it before building for production, e.g. ' +
    'VITE_API_URL=https://api.example.com/api npm run build ' +
    'or add VITE_API_URL to a .env file (see .env.example).'
  );
}

export default defineConfig({
  plugins: [react()],
  base: "/",
  resolve: {
    extensions: [".js", ".jsx"],
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
})
