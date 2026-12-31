// The picture a shared link shows (public/og.png, 1200x630): the front page's own first screen, without anything to press.
// Run after a build when that screen changes: npm run build && npm run og
import path from 'node:path';
import {chromium} from 'playwright';
import {serveDist} from './serve-dist.mjs';

const OUT = path.resolve(import.meta.dirname, '..', 'public', 'og.png');
const {server, origin} = serveDist();
const browser = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
try {
  const page = await browser.newPage({viewport: {width: 1200, height: 630}, deviceScaleFactor: 1, reducedMotion: 'reduce'});
  await page.goto(origin + '/', {waitUntil: 'networkidle'});
  await page.addStyleTag({content: `#top nav,#top .btn,#top .burger,.now,.two,.melt{display:none!important}
    #top .sig{transform:scale(1.35);transform-origin:0 0}
    .say h1{font-size:39px!important;line-height:1.1!important}.me{margin-left:44px}.say h1 span{animation:none!important}
    .who p{font-size:0!important;line-height:0!important}
    .who p::before{content:"Edima Essien";display:block;font-size:30px;line-height:1.2;font-weight:500;letter-spacing:-.03em}
    .who p::after{content:"Commerce and Computer Science, University of Windsor";display:block;margin-top:6px;font-size:20px;line-height:1.35;color:#5b5f65}`});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(800);
  await page.screenshot({path: OUT, clip: {x: 0, y: 0, width: 1200, height: 630}});
  console.log('og.png written');
  // One for each project page: its own film, held still, with its name.
  const LAND = '© OpenStreetMap contributors. Contains information licensed under the Open Government Licence - Canada.';
  for (const [slug, name, note] of [['tend', 'Tend'], ['land', 'Land', LAND], ['drip', 'Drip'], ['virteam', 'VirTeam'], ['water-quality', 'Water quality']]) {
    const p = await browser.newPage({viewport: {width: 1200, height: 630}, deviceScaleFactor: 1, reducedMotion: 'reduce'});
    await p.goto(`${origin}/${slug}/`, {waitUntil: 'networkidle'});
    await p.addStyleTag({content: `#top,.heads,.lw,.leaf,.end{display:none!important}.top{position:fixed!important;inset:24px 24px 24px 424px;height:582px!important;border-radius:40px}
      .cap{position:fixed;left:56px;bottom:56px;width:350px;color:#111;font-weight:500;letter-spacing:-.04em;font-size:76px;line-height:1}
      .cap small{display:block;font-size:28px;letter-spacing:-.025em;margin-top:16px;color:#5b5f65}.cap i{position:fixed;right:48px;bottom:44px;width:470px;text-align:right;color:#fff;font:400 14px/1.35 Schibsted;letter-spacing:0;text-shadow:0 1px 6px rgba(0,0,0,.6)}`});
    await p.evaluate(([name, note]) => { document.body.insertAdjacentHTML('beforeend', `<div class="cap">${name}<small>by Edima Essien</small>${note ? `<i>${note}</i>` : ''}</div>`); }, [name, note]);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(4500);
    await p.screenshot({path: path.resolve(OUT, '..', 'img', `og-${slug}.jpg`), type: 'jpeg', quality: 88});
    await p.close();
  }
  console.log('project pictures written');
} finally {
  await browser.close();
  server.close();
}
