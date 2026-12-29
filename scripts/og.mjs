// The picture a shared link shows (public/og.png, 1200x630): the front page's own first screen, without anything to press.
// Run after a build when that screen changes: npm run build && npm run og
import path from 'node:path';
import {chromium} from 'playwright';
import {serveDist} from './serve-dist.mjs';

const OUT = path.resolve(import.meta.dirname, '..', 'public', 'og.png');
const {server, origin} = serveDist();
const browser = await chromium.launch();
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
} finally {
  await browser.close();
  server.close();
}
