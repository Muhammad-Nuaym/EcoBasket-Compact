/*
  Vite build and dev server configuration for the React frontend.

  | Package / Module     | Purpose |
  | @vitejs/plugin-react | Compiles JSX and enables fast live reloads during development. |
  | vite (defineConfig)  | Provides structured Vite configuration with editor hints. |
*/
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
})
