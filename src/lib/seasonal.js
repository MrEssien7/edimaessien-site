// Seasonal falling particles on the home and 404 pages (not the résumé): leaves in fall, snow in winter, blossoms in spring.
// They fall inside the coloured panels only (see PANELS), behind the words. They used to fall over the whole page, where
// snow landed on the text and read as typos, and turned grey on the paper.
// Leaves and blossoms come from the falling-leaves library, snow from snow.js. Either is a separate chunk loaded after the page's load event, like GoatCounter, so it never touches first paint;
// the animation itself starts a few seconds later, once the page is idle (see the end of run()).
// The footer toggle (#seasonToggle, home page only) remembers the choice for every page; it is hidden when the
// season is disabled or the visitor asks for reduced motion. ?season=fall|winter|spring|summer previews a season.
import '../styles/seasonal.css';
import {reduce, visible} from './env.js';

// The panels it falls in, and how deep. In the hero it passes in front of the porcelain E (z-index 1) and behind the
// copy (2). In the others it sits under everything but the panel's own colour. The skills panel is all text and cards
// on a phone, so there it stays out (main.css isolates that panel from the same width up).
const PANELS = [['.hero', 1], ['.cta', -1]];
if (matchMedia('(min-width: 981px)').matches) PANELS.push(['.dark-panel', -1]);

// Tune here. Colors starting with -- are read from the palette tokens in tokens.css. Anything left out
// (speed, wind, sway, rotationSpeed) uses the library's defaults. count is per panel. Snow is tuned in snow.js.
export const SEASONS = {
  fall:   {enabled: true,  label: 'Leaves',   shapes: ['maple', 'oak'], colors: ['--ecru', '--amber'], count: 8, size: [12, 22], opacity: 0.85},
  winter: {enabled: true,  label: 'Snow',     colors: []},
  spring: {enabled: true,  label: 'Blossoms', shapes: ['oval'], colors: ['--flag', '--flag-deep'], size: [8, 14], count: 12},
  summer: {enabled: false, label: 'Summer',   shapes: ['oval'], colors: ['--sea'], size: [6, 10], count: 10},
};

// Fall Sep 22 to Dec 20, Winter Dec 21 to Mar 19, Spring Mar 20 to Jun 20, Summer Jun 21 to Sep 21.
export function seasonFor(date){
  const md = (date.getMonth() + 1) * 100 + date.getDate();
  if (md >= 922 && md <= 1220) return 'fall';
  if (md >= 1221 || md <= 319) return 'winter';
  if (md >= 320 && md <= 620) return 'spring';
  return 'summer';
}

const KEY = 'seasonal-effect';
const read = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch(e){ return true; } };
const save = on => { try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch(e){} };

const forced = new URLSearchParams(location.search).get('season');
const season = forced in SEASONS ? forced : seasonFor(new Date());
const preset = SEASONS[season];

if (preset.enabled && !reduce){
  const run = () => {
    const root = getComputedStyle(document.documentElement);
    const {enabled, label, colors, ...options} = preset;
    const resolved = colors.map(c => c.startsWith('--') ? root.getPropertyValue(c).trim() : c);
    const html = document.documentElement;
    html.classList.add(`fx-${season}`);
    const toggle = document.getElementById('seasonToggle');
    let on = read();
    let layers = null;

    // Only the panels on screen move, and nothing moves in a hidden tab. A panel off screen drops its canvas from the
    // page altogether: a hidden one costs a phone's graphics chip nothing.
    const sync = () => layers?.then(all => all.forEach(l => {
      l.fx.canvas.style.display = l.seen ? '' : 'none';
      on && l.seen && !document.hidden ? l.fx.start() : l.fx.stop();
    }));
    const build = async () => {
      const make = season === 'winter'
        ? await import('./snow.js').then(({Snow}) => at => new Snow(at))
        : await import('falling-leaves').then(({FallingLeaves}) => at => new FallingLeaves({...options, ...at, colors: resolved, respectReducedMotion: true, autoStart: false}));
      return PANELS.map(([sel, zIndex]) => [document.querySelector(sel), zIndex]).filter(([el]) => el).map(([container, zIndex]) => {
        const layer = {fx: make({container, zIndex}), seen: false};
        visible(container, v => { layer.seen = v; sync(); });
        return layer;
      });
    };
    // The canvases are created on first use, so a visitor who switched it off never downloads anything.
    const show = () => { layers ||= build(); html.classList.remove('fx-off'); sync(); };
    // stop() freezes the pieces in place, so the canvases are also hidden.
    const hide = () => { html.classList.add('fx-off'); sync(); };

    document.addEventListener('visibilitychange', sync);

    if (toggle){
      // The GoatCounter event names the action the click performs (e.g. leaves-off), set before the click
      // so it is right whichever click handler, count.js's or this one, runs first.
      const render = () => {
        toggle.textContent = `${label}: ${on ? 'on' : 'off'}`;
        toggle.setAttribute('aria-pressed', String(on));
        toggle.dataset.goatcounterClick = `${label.toLowerCase()}-${on ? 'off' : 'on'}`;
        toggle.dataset.goatcounterTitle = `${label}: turned ${on ? 'off' : 'on'}`;
      };
      toggle.addEventListener('click', () => { on = !on; save(on); on ? show() : hide(); render(); });
      render();
      toggle.hidden = false;
    }
    // Started at the load event, the animation ran alongside the live hero's setup (also after load) and made
    // its long tasks longer: mobile Lighthouse TBT went from ~260 ms to ~850 ms. So it waits for the page to settle.
    if (on){ (window.requestIdleCallback || (f => setTimeout(f, 200)))(() => setTimeout(() => on && show(), 3000), {timeout: 2500}); }
    else html.classList.add('fx-off');
  };
  if (document.readyState === 'complete') run();
  else addEventListener('load', run, {once: true});
}
