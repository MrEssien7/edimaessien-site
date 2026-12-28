import {$, reduce, visible} from '../../lib/env.js';

/* ---------- Tend: a small copy of the app's week. Each plant stands on the day its soil is next checked ---------- */
// The dates are real, counted from the visitor's today. Nothing on the card ever says a plant is thirsty: Tend can't know that.
const DUE = [{day: 0, plant: 'anthurium'}, {day: 2, plant: 'snake'}, {day: 4, plant: 'cactus'}];
const HOLD = 3200;

export function initTend(){
  const card = $('#tendCard'), strip = $('#tStrip');
  if (!card) return;
  const imgs = [...card.querySelectorAll('.t-stage img')], label = {day: $('#tDay'), date: $('#tDate'), num: $('#tNum')};
  const today = new Date(), at = n => new Date(today.getFullYear(), today.getMonth(), today.getDate() + n);
  const say = (d, o) => d.toLocaleDateString('en-CA', o).replace('.', '');

  strip.innerHTML = '<i class="t-mark"></i>' + Array.from({length: 14}, (_, n) => {
    const d = at(n), due = DUE.find(p => p.day === n);
    return `<span data-n="${n}"><em>${d.getDate() === 1 ? say(d, {month: 'short'}) : say(d, {weekday: 'short'})}</em><b>${d.getDate()}</b>${due ? `<img src="/media/tend/${due.plant}-t.webp" alt="" loading="lazy" fetchpriority="low" decoding="async">` : ''}</span>`;
  }).join('');
  const days = [...strip.querySelectorAll('span')], mark = strip.querySelector('.t-mark');

  let i = -1, timer = 0;
  function show(next){
    const from = i < 0 ? DUE[next].day : DUE[i].day, to = DUE[next].day, d = at(to);
    // The marker stretches to the new day, front edge first, then lets go of the old one.
    mark.classList.toggle('back', to < from);
    mark.style.setProperty('--a', to); mark.style.setProperty('--b', to);
    days.forEach((el, n) => el.classList.toggle('on', n === to));
    imgs.forEach((el, n) => el.classList.toggle('on', n === next));
    label.day.textContent = say(d, {weekday: 'long'});
    label.date.textContent = (to === 0 ? 'Today, ' : '') + say(d, {month: 'long', day: 'numeric'});
    label.num.dataset.n = d.getDate(); // pale on purpose: decoration, drawn by CSS. The line above says the same date
    i = next;
  }
  show(0);
  if (reduce) return;
  visible(card, v => { clearInterval(timer); if (v) timer = setInterval(() => show((i + 1) % DUE.length), HOLD); });
}
