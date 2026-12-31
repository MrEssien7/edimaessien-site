import {defineConfig} from 'vite';
import home from './plugins/home.js';
import resume from './plugins/resume.js';

export default defineConfig({
  plugins: [resume(), home()],
  build: {
    // Pages: the site, the printable résumé (served at /resume/) and the 404 page Netlify serves for missing paths.
    rollupOptions: {input: {main: 'index.html', resume: 'resume/index.html', notfound: '404.html',
      // One page per project, written by plugins/home.js.
      tend: 'tend/index.html', land: 'land/index.html', drip: 'drip/index.html', virteam: 'virteam/index.html', water: 'water-quality/index.html'}},
  },
});
