import { defineConfig } from 'vite';
import { existsSync, readdirSync } from 'node:fs';

const fleetImages = existsSync('public/assets/fleet')
  ? readdirSync('public/assets/fleet').filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f))
  : [];

export default defineConfig({
  // Deployed at https://pokhrelapar.github.io/ (a user site), so the base is the domain root.
  base: '/',
  define: {
    // The nav "CV" button only appears when public/assets/pdf/cv.pdf exists.
    __HAS_CV__: JSON.stringify(existsSync('public/assets/pdf/cv.pdf')),
    __FLEET_IMAGES__: JSON.stringify(fleetImages),
  },
});
