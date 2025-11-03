import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { Button } from "@ui5/webcomponents-react";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ]
})