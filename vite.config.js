import {defineConfig} from 'vite';
import home from './plugins/home.js';
import resume from './plugins/resume.js';

export default defineConfig({
  plugins: [resume(), home()],
  build: {
    // Pages: the site, the printable résumé (served at /resume/) and the 404 page Netlify serves for missing paths.
    rollupOptions: {input: {main: 'index.html', resume: 'resume/index.html', notfound: '404.html'}},
  },
});
