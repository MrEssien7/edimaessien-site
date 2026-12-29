// Puts the front page together from src/home: its parts, its styles and its script go into one HTML file,
// so the page is whole on the first request. The résumé and the 404 page borrow the signature.
import fs from 'node:fs';
import path from 'node:path';

const HOME = path.resolve(import.meta.dirname, '..', 'src', 'home');
const PARTS = ['hero', 'projects', 'trio', 'services', 'how', 'work', 'life', 'end', 'sheet'];
const CSS = ['base', 'projects', 'cards', 'how', 'life', 'sheet', 'ex'];
// Plain scripts that share one scope, so the order matters: base.js first, sheet.js last.
const JS = ['base', 'hero', 'tend', 'land', 'drip', 'virteam', 'water', 'projects', 'cards', 'film', 'how', 'life', 'exhibits', 'sheet'];
const read = f => fs.readFileSync(path.join(HOME, f), 'utf8').trim();

function body(){
  let html = read('page.html');
  for (const p of PARTS){
    const slot = `<!--${p.toUpperCase()}-->`;
    if (!html.includes(slot)) throw new Error(`page.html has no ${slot}`);
    html = html.replace(slot, () => read(`${p}.html`));
  }
  return html;
}
// The signature's strokes, from the front page's own drawing.
const ink = () => /<g id="ink"[^>]*>([\s\S]*?)<\/g>/.exec(read('page.html'))[1].trim();
const signature = () => `<svg viewBox="56 18 460 180" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">${ink()}</svg>`;

export default function home(){
  return {
    name: 'home',
    transformIndexHtml: {
      // After Vite's own work on the page: what goes in here is final, and Vite leaves it alone.
      order: 'post',
      handler: html => html
        .replace('<!-- @home:css -->', () => `<style>${CSS.map(f => read(`${f}.css`)).join('\n')}</style>`)
        .replace('<!-- @home:body -->', body)
        .replace('<!-- @home:js -->', () => `<script>${JS.map(f => read(`${f}.js`)).join('\n')}</script>`)
        .replace(/<!-- @signature -->/g, signature),
    },
    configureServer(server){
      server.watcher.add(HOME);
      server.watcher.on('change', f => { if (f.startsWith(HOME)) server.ws.send({type: 'full-reload'}); });
    },
  };
}
