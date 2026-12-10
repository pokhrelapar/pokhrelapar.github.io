import { defineConfig } from 'vite';
import { existsSync } from 'node:fs';

export default defineConfig({
  // Relative base works for a user site (pokhrelapar.github.io) and for project sites.
  base: './',
  define: {
    // The nav "CV" button only appears when public/assets/pdf/cv.pdf exists.
    __HAS_CV__: JSON.stringify(existsSync('public/assets/pdf/cv.pdf')),
  },
});
