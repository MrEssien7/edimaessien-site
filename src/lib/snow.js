// Snow for one panel: round, soft flakes drawn on a canvas that sits behind the panel's words. The falling-leaves
// library flips every piece over as it falls, which is right for a leaf but squashes a flake into a sliver that reads
// as a stray comma or accent. White flakes behind white words would still read as punctuation, so they also fade out
// near any text. Same start() and stop() as the library, so seasonal.js can use either.
const rand = (a, b) => a + Math.random() * (b - a);

export class Snow {
  constructor({container, zIndex = 0}){
    this.box = container;
    const cv = this.canvas = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.dataset.fallingLeaves = '';
    Object.assign(cv.style, {position: 'absolute', inset: '0', width: '100%', height: '100%', zIndex: String(zIndex)});
    this.ctx = cv.getContext('2d');
    // One soft dot, drawn once and scaled for every flake.
    const dot = this.dot = document.createElement('canvas'); dot.width = dot.height = 32;
    const d = dot.getContext('2d'), g = d.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    d.fillStyle = g; d.fillRect(0, 0, 32, 32);
    this.flakes = [];
    container.append(cv);
    this.fit(); new ResizeObserver(() => this.fit()).observe(container);
  }
  fit(){
    const w = this.w = this.box.clientWidth, h = this.h = this.box.clientHeight, k = Math.min(2, devicePixelRatio || 1);
    this.canvas.width = Math.round(w * k); this.canvas.height = Math.round(h * k); this.ctx.setTransform(k, 0, 0, k, 0, 0);
    const n = Math.round(Math.min(70, Math.max(20, w * h / 20000)));
    while (this.flakes.length < n) this.flakes.push(this.flake(true));
    this.flakes.length = n;
  }
  // Every line of text in the panel, plus the signature, as boxes in the canvas's own pixels.
  words(){
    const p = this.box.getBoundingClientRect(), k = p.width / this.w || 1, range = document.createRange(), out = [];
    const add = b => { if (b.width && b.height) out.push([(b.left - p.left) / k, (b.top - p.top) / k, (b.right - p.left) / k, (b.bottom - p.top) / k]); };
    const walk = document.createTreeWalker(this.box, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) if (walk.currentNode.nodeValue.trim()){ range.selectNodeContents(walk.currentNode); [...range.getClientRects()].forEach(add); }
    this.box.querySelectorAll('.sig, .marquee').forEach(el => add(el.getBoundingClientRect()));
    this.boxes = out;
  }
  // 0 on or right beside a word, 1 from about 40px away.
  clear(x, y){
    let near = 1e9;
    for (const [l, t, r, b] of this.boxes){ const dx = Math.max(l - x, 0, x - r), dy = Math.max(t - y, 0, y - b), d = dx * dx + dy * dy; if (d < near) near = d; }
    return Math.min(1, Math.max(0, (Math.sqrt(near) - 10) / 30));
  }
  // near: 0 is far away (small, slow, faint), 1 is close.
  flake(anywhere){
    const near = Math.random() ** 1.8;
    return {x: rand(0, this.w), y: anywhere ? rand(0, this.h) : -8, r: 1.3 + near * 2.9, v: 16 + near * 34, a: .4 + near * .5, sway: rand(4, 14), beat: rand(.4, .9), t: rand(0, 7)};
  }
  start(){ if (this.on) return; this.on = true; this.last = 0; this.id = requestAnimationFrame(t => this.tick(t)); }
  stop(){ this.on = false; cancelAnimationFrame(this.id); }
  tick(now){
    if (!this.on) return;
    const dt = this.last ? Math.min((now - this.last) / 1000, .05) : 0, {ctx, w, h} = this;
    this.last = now;
    if (!this.read || now - this.read > 1000){ this.read = now; this.words(); } // headings slide in and scale as you scroll
    ctx.clearRect(0, 0, w, h);
    this.flakes.forEach((f, i) => {
      f.y += f.v * dt; f.t += dt;
      if (f.y > h + 8) f = this.flakes[i] = this.flake(false);
      const x = f.x + Math.sin(f.t * f.beat) * f.sway, a = f.a * this.clear(x, f.y);
      if (a < .02) return;
      ctx.globalAlpha = a;
      ctx.drawImage(this.dot, x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    });
    this.id = requestAnimationFrame(t => this.tick(t));
  }
}
