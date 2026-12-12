// Import the official React plugin for Vite (enables JSX compilation and Fast Refresh during development).
import react from '@vitejs/plugin-react'
// Import defineConfig helper for IDE autocompletion and type-safe Vite configuration.
import { defineConfig } from 'vite'

// Export Vite configuration; https://vite.dev/config/
export default defineConfig({
  // Register React plugin so Vite can transform .jsx files into standard browser JavaScript.
  plugins: [react()],
})
