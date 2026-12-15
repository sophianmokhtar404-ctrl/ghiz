import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base نسبي عشان الموقع يشتغل على github.io/<repo>/ أو أي مسار فرعي.
export default defineConfig({
    base: './',
    plugins: [react()],
    build: {
        outDir: '../dist',
        emptyOutDir: true,
    },
});
