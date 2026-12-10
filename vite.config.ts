import { defineConfig } from 'vite';
import { existsSync } from 'node:fs';

export default defineConfig({
  // Deployed at https://pokhrelapar.github.io/ (a user site), so the base is the domain root.
  base: '/',
  define: {
    // The nav "CV" button only appears when public/assets/pdf/cv.pdf exists.
    __HAS_CV__: JSON.stringify(existsSync('public/assets/pdf/cv.pdf')),
  },
});
