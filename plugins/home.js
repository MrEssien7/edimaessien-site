// Puts the front page together from src/home: its parts, its styles and its script go into one HTML file,
// so the page is whole on the first request. The résumé and the 404 page borrow the signature.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {PAGES} from '../src/home/pages.mjs';

const HOME = path.resolve(import.meta.dirname, '..', 'src', 'home');
const PARTS = ['hero', 'projects', 'trio', 'services', 'how', 'work', 'life', 'end', 'sheet'];
const CSS = ['base', 'projects', 'cards', 'how', 'life', 'sheet', 'ex'];
// Plain scripts that share one scope, so the order matters: base.js first, sheet.js last.
const JS = ['base', 'hero', 'tend', 'land', 'drip', 'virteam', 'water', 'projects', 'cards', 'film', 'how', 'life', 'exhibits', 'made', 'enliven', 'sheet'];
// A project's own page needs only its own film and the workings.
const SOLO_CSS = ['base', 'projects', 'cards', 'life', 'sheet', 'ex', 'solo'];
const SOLO_JS = ['base', 'tend', 'land', 'drip', 'virteam', 'water', 'projects', 'exhibits', 'made', 'enliven', 'solo'];
const SITE = 'https://edimaessien.dev';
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

// made.js is a browser script, but it only builds strings, so it can write the pages here as well.
const made = () => vm.runInNewContext(`${read('made.js')}\n;({MADE, ORDER, slug, pageFor})`);
const attr = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

function soloHead(id){
  const {MADE, slug} = made(), p = PAGES[id], url = `${SITE}/${slug(id)}/`, image = `${SITE}/img/og-${slug(id)}.jpg`, me = {'@id': `${SITE}/#edima`};
  const data = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'WebPage', '@id': `${url}#page`, url, name: p.title, description: p.about, inLanguage: 'en-CA', isPartOf: {'@id': `${SITE}/#site`}, author: me, mainEntity: {'@id': `${url}#project`}},
    {'@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: 'Edima Essien', item: `${SITE}/`}, {'@type': 'ListItem', position: 2, name: MADE[id].name, item: url}]},
    {'@type': p.type, '@id': `${url}#project`, name: MADE[id].name, description: p.about, url, image, creator: me, ...p.extra},
    {'@type': 'Person', ...me, name: 'Edima Essien', url: `${SITE}/`, sameAs: ['https://www.linkedin.com/in/edima-essien-27a938329', 'https://github.com/MrEssien7']},
  ]};
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${p.title}</title>
<meta name="description" content="${attr(p.about)}">
<meta name="author" content="Edima Essien">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#ffffff">
<meta name="color-scheme" content="light">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="Edima Essien">
<meta property="og:locale" content="en_CA">
<meta property="og:title" content="${attr(p.title)}">
<meta property="og:description" content="${attr(p.about)}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${attr(`${MADE[id].name}, by Edima Essien`)}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(data)}</script>
<link rel="preload" as="font" type="font/woff2" href="/fonts/schibsted.woff2" crossorigin>
<style>${SOLO_CSS.map(f => read(`${f}.css`)).join('\n')}</style>`;
}
// The front page's header and footer, pointing back to the front page.
function soloBody(id){
  const {pageFor} = made(), page = read('page.html'), end = read('end.html');
  const home = h => h.replace(/href="#(start|projects|services|how|work|life|contact)"/g, (_, a) => a === 'start' ? 'href="/"' : `href="/#${a}"`);
  const top = page.slice(page.indexOf('<header'), page.indexOf('<main')).replace('data-on="light"', `class="clear" data-on="${id === 'drip' || id === 'land' ? 'dark' : 'light'}"`).replace('back to the start', 'home');
  const cut = (a, b) => end.slice(end.indexOf(a), end.indexOf(b));
  return `<a class="skip" href="#sh-h">Skip to the project</a>
${home(top)}
<main id="page" data-id="${id}">${pageFor(id, PAGES[id])}</main>
<footer class="end night">
  ${home(cut('<div class="call">', '<svg class="sign"')).replace(/ data-open="[^"]*"/g, '')}
  ${cut('<svg class="sign"', '<p class="small">')}
  <p class="small"><span>© 2026 Edima Essien</span><span>Windsor, Ontario</span><span>Designed and built for you</span></p>
</footer>
<script>${SOLO_JS.map(f => read(`${f}.js`)).join('\n')}</script>`;
}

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
        .replace(/<!-- @signature -->/g, signature)
        .replace(/<!-- @project:head (\w+) -->/, (_, id) => soloHead(id))
        .replace(/<!-- @project:body (\w+) -->/, (_, id) => soloBody(id)),
    },
    configureServer(server){
      server.watcher.add(HOME);
      server.watcher.on('change', f => { if (f.startsWith(HOME)) server.ws.send({type: 'full-reload'}); });
    },
  };
}
