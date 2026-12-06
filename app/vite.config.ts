import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  // Packs live in ../packs, outside the app folder.
  server: { fs: { allow: ['..'] } },
  test: { environment: 'node' },
});
