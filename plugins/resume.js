// Renders the résumé page from content/resume.json at build time. scripts/resume-pdf.mjs prints the same page
// to resume.pdf, so the two always match.
import fs from 'node:fs';
import path from 'node:path';

const RESUME = path.resolve(import.meta.dirname, '..', 'content', 'resume.json');
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);

function renderResume(){
  const r = read(RESUME);
  // event: [name, title] makes the link a GoatCounter click event (see src/lib/analytics.js).
  const track = ([name, title]) => ` data-goatcounter-click="${esc(name)}" data-goatcounter-title="${esc(title)}"`;
  const link = (label, href, event) => href ? `<a href="${esc(href)}"${event ? track(event) : ''}>${esc(label)}</a>` : esc(label);
  const entry = e => `<div class="r-entry">
      <div class="r-top"><span><span class="r-role">${esc(e.role)}</span>${e.org ? ` <span class="r-org">· ${esc(e.org)}</span>` : ''}</span>${e.dates ? `<span class="r-dates">${esc(e.dates)}</span>` : e.href ? `<a class="r-link" href="${esc(e.href)}">${esc(e.link)}</a>` : ''}</div>
      ${e.lines?.length ? `<ul>${e.lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}
    </div>`;
  return `<nav class="r-bar" aria-label="Résumé"><a class="r-back" href="/" aria-label="Edima Essien, back to the site"><!-- @signature --></a><a class="r-pdf" href="/resume.pdf" download="Edima-Essien-Resume.pdf"${track(['resume-pdf', 'Résumé PDF'])}>Download PDF</a></nav>
<main class="sheet-r">
  <header class="r-head">
    <h1 class="r-name">${esc(r.name)}</h1>
    <p class="r-headline">${esc(r.headline)}</p>
    <ul class="r-contact">${r.contact.map(c => `<li>${link(c.label, c.href, c.event)}</li>`).join('')}</ul>
  </header>
  ${r.sections.map(s => `<section class="r-sec" aria-label="${esc(s.title)}"><h2>${esc(s.title)}</h2>${s.entries.map(entry).join('')}</section>`).join('\n  ')}
  <section class="r-sec" aria-label="Skills"><h2>Skills</h2><dl class="r-skills">${r.skills.map(k => `<dt>${esc(k.label)}</dt><dd>${esc(k.items)}</dd>`).join('')}</dl></section>
</main>`;
}

export default function resume(){
  return {
    name: 'resume',
    transformIndexHtml: {order: 'pre', handler: html => html.replace('<!-- @resume -->', renderResume)},
    configureServer(server){
      server.watcher.add(RESUME);
      server.watcher.on('change', f => { if (f === RESUME) server.ws.send({type: 'full-reload'}); });
    },
  };
}
