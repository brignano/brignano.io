// Uses the home page in WebKit, the engine Safari runs on, at iPhone size: taps
// every road on the map, plays every project card, scrolls to the mountain and
// taps both people on it. Checks that the pictures draw, move, and stop when
// asked, even before they load, and that a tap never restarts the snowboarder's
// run (ADR-0019, ADR-0020). Also that winter's snow falls, settles and
// moves under a finger, and the snowman throws (ADR-0016, ADR-0022). And that
// the homelab opens a room from a tap, even before its model loads (ADR-0023). Run against a production server:
//
//   npm run build && npm start &
//   node scripts/safari-check.mjs          # BASE_URL=http://localhost:3000
//
// ENGINE=chromium runs it where WebKit isn't installed. It is Safari's engine,
// not an iPhone: the toolbar still needs a look on a real one. Screenshots land
// in fold-screenshots/ with the others.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import playwright from "playwright";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const OUT_DIR = "fold-screenshots";
const DECK = ".hero-map";
const MAP = `${DECK} canvas`;
const MOUNTAIN = "section[aria-labelledby=off-the-clock]";

await mkdir(OUT_DIR, { recursive: true });
const browser = await playwright[process.env.ENGINE ?? "webkit"].launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});

// Holds still for most of a second, in the end. A slow machine draws few frames,
// so an opening that plays even when paused can take it many seconds.
async function holdsStill(page, look) {
  for (let same = 0, last = await look(), end = Date.now() + 20_000; Date.now() < end; ) {
    await page.waitForTimeout(400);
    const now = await look();
    same = now === last ? same + 1 : 0;
    if (same === 2) return true;
    last = now;
  }
  return false;
}

async function check(device, colorScheme, reducedMotion) {
  const name = `${device.replace(/\W+/g, "-")}-${colorScheme}`.toLowerCase();
  const context = await browser.newContext({ ...playwright.devices[device], colorScheme, reducedMotion });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));

  // A picture as a number: changes whenever the picture does. 0 is blank.
  const picture = (sel) =>
    page.locator(sel).evaluate((canvas) => {
      const { data } = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
      let sum = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i]) sum = (sum * 31 + i + data[i]) | 0;
      return sum;
    });
  const moves = async (sel) => {
    const before = await picture(sel);
    await page.waitForTimeout(400);
    return before !== (await picture(sel));
  };

  await page.goto(BASE_URL, { waitUntil: "load" });
  await page.waitForTimeout(3500);
  await page.screenshot({ path: `${OUT_DIR}/safari-${name}-home.png` });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "the page scrolls sideways");
  assert.notEqual(await picture(MAP), 0, "the map is blank");

  const still = reducedMotion === "reduce";
  assert.equal(await moves(MAP), !still, still ? "the map moves under reduced motion" : "the map doesn't move");

  // Every road answers, and the page never shifts under the finger.
  const height = () => page.locator(DECK).evaluate((e) => e.offsetHeight);
  const before = await height();
  for (const sign of await page.locator("[data-road]").all()) {
    await sign.tap();
    assert.equal(await sign.getAttribute("aria-pressed"), "true");
    assert.match(await page.locator(`${DECK} a`).first().getAttribute("href"), /#road-/);
    assert.equal(await height(), before, "tapping a road moves the page");
  }

  // Every card turns, plays to its end, and stays the same size.
  const cards = [
    ["Driftwood", ["Website, down", "Undo last update"], "And everyone's back in."],
    ["Guidebook", ["Invite", /Sam Lee/, "Send"], "Sam's in."],
    ["Breakeven", ["Stand"], "Better to hit."],
    ["HostStats", ["August 25 to 26, empty"], "Two nights, about $453."],
    ["Card", ["Run it"], "Nice to meet you."],
    ["Traffic", [], "Tap the road you get stuck on."],
  ];
  const deck = page.locator(DECK);
  for (const [title, taps, end] of cards) {
    await page.getByRole("button", { name: `Next project: ${title}` }).tap();
    await deck.getByRole("heading", { name: title, exact: true }).waitFor();
    await page.waitForTimeout(500);
    for (const label of taps) await deck.getByRole("button", { name: label, exact: true }).tap();
    await deck.getByText(end, { exact: true }).waitFor();
    assert.equal(await height(), before, `the ${title} card is a different size`);
    assert.match(await deck.locator("a").first().getAttribute("href"), /^https:/);
  }

  await page.locator(MOUNTAIN).evaluate((e) => scrollTo(0, scrollY + e.getBoundingClientRect().top - 100));
  await page.waitForTimeout(5000);
  await page.screenshot({ path: `${OUT_DIR}/safari-${name}-mountain.png` });
  assert.notEqual(await picture(`${MOUNTAIN} canvas`), 0, "the mountain is blank");
  assert.equal(await moves(`${MOUNTAIN} canvas`), !still, still ? "the mountain moves under reduced motion" : "the mountain doesn't move");
  if (!still) {
    await page.locator(`${MOUNTAIN} button[aria-label*=motion]`).tap();
    assert.ok(await holdsStill(page, () => picture(`${MOUNTAIN} canvas`)), "the mountain moves after a pause");
  }
  assert.deepEqual(errors, []);
  await context.close();
  console.log(`ok ${device}, ${colorScheme}, motion: ${reducedMotion}`);
}

// On a slow phone the signs work before the cars arrive. A tap made then counts.
async function checkEarlyTaps() {
  const context = await browser.newContext({ ...playwright.devices["iPhone 15"], reducedMotion: "no-preference" });
  const page = await context.newPage();
  let release;
  const wait = new Promise((resolve) => (release = resolve));
  let held = 0;
  await page.route("**/_next/static/chunks/*.js", async (route) => {
    const response = await route.fetch();
    // The list of colours only the drawing code has (lib/picture.ts).
    if (/["']ink-soft["'],["']slate["']/.test(await response.text())) {
      held++;
      await wait;
    }
    await route.fulfill({ response });
  });
  await page.goto(BASE_URL);
  const sign = page.locator("[data-road]").first();
  await sign.tap();
  await page.waitForFunction(() => document.querySelector("[data-road]")?.getAttribute("aria-pressed") === "true");
  await page.locator(`${DECK} button[aria-label*=motion]`).tap();
  assert.ok(held, "the drawing code wasn't held back, so this checks nothing");
  release();
  await page.waitForTimeout(3500);
  // How strongly the map is drawn, how much it changes, and with no road picked.
  const look = () =>
    page.locator(MAP).evaluate((canvas) => {
      const { data } = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
      let sum = 0;
      for (let i = 3; i < data.length; i += 4) sum += data[i];
      return sum;
    });
  assert.ok(await holdsStill(page, look), "a pause before the cars load is forgotten");
  const dimmed = await look();
  await sign.tap();
  await page.waitForTimeout(200);
  assert.ok(dimmed < (await look()) * 0.7, "a road picked before the cars load is forgotten");
  await context.close();
  console.log("ok taps before the cars load");
}

// Cars packed too close run into one line whose edges shake. Steps the page's
// clock so a slow machine sees the same frames, and counts the road pixels that
// jump one way and straight back on the next frame.
async function checkSteady() {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2, reducedMotion: "no-preference" });
  const page = await context.newPage();
  await page.clock.install();
  await page.goto(BASE_URL, { waitUntil: "load" });
  await page.waitForTimeout(3500);
  await page.clock.pauseAt(Date.now() + 60_000);
  await page.evaluate(() => (window.frames_ = []));
  for (let i = 0; i < 16; i++) {
    await page.clock.runFor(17);
    await page.locator(MAP).evaluate((canvas) => {
      const { data } = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
      window.frames_.push(Uint8Array.from({ length: data.length / 4 }, (_, k) => data[k * 4 + 3]));
    });
  }
  const { moved, shaking } = await page.evaluate(() => {
    const frames = window.frames_;
    let [road, back, moved] = [0, 0, 0];
    for (let f = 1; f < frames.length - 1; f++)
      for (let k = 0; k < frames[f].length; k++) {
        if (frames[f][k] > 20) road++;
        const [out, home] = [frames[f][k] - frames[f - 1][k], frames[f + 1][k] - frames[f][k]];
        if (Math.abs(out) > 30) moved++;
        if (Math.abs(out) > 30 && Math.abs(home) > 30 && out > 0 !== home > 0) back++;
      }
    return { moved, shaking: (100 * back) / road };
  });
  assert.ok(moved, "the cars didn't move, so this checks nothing");
  assert.ok(shaking < 0.7, `the roads shake: ${shaking.toFixed(2)}% of their pixels flicker each frame`);
  await context.close();
  console.log(`ok roads hold still (${shaking.toFixed(2)}% flicker)`);
}

// Tapping the snowboarder once sent them back to the top. Steps the page's clock
// and watches the track in the snow: a restart wipes it, riding on adds to it,
// and a jump leaves a gap.
async function checkMountainTaps() {
  const context = await browser.newContext({ ...playwright.devices["iPhone 15"], reducedMotion: "no-preference" });
  const page = await context.newPage();
  await page.clock.install();
  await page.goto(BASE_URL, { waitUntil: "load" });
  await page.waitForTimeout(1000);
  const toMountain = () =>
    page.locator(MOUNTAIN).evaluate((e) => {
      scrollTo({ top: scrollY + e.getBoundingClientRect().top - 100, behavior: "instant" });
      return Math.round(e.getBoundingClientRect().top);
    });
  await toMountain();
  const [jumper, climber] = ["Make the snowboarder jump", "Make the climber slip"].map((name) => page.getByRole("button", { name }));
  // Drawn, and moving, before the clock stops.
  const ink = () =>
    page.locator(`${MOUNTAIN} canvas`).evaluate((canvas) => {
      const { data } = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
      return data.reduce((sum, a, i) => (i % 4 === 3 ? sum + a : sum), 0);
    });
  for (let tries = 0, last = 0, now = 0; !(last && now !== last); tries++) {
    assert.ok(tries < 30, `the mountain never started: ink ${now}, ${await toMountain()}px from the top`);
    await page.waitForTimeout(300);
    [last, now] = [now, await ink()];
  }
  await page.waitForTimeout(1500);
  await page.clock.pauseAt(Date.now() + 60_000);
  const steps = async (ms) => {
    for (let t = 0; t < ms; t += 40) await page.clock.runFor(40);
  };
  // What is drawn and stays put (not snow or people), as two frames agree on it.
  const settled = async (as) => {
    const look = (name) =>
      page.locator(`${MOUNTAIN} canvas`).evaluate((canvas, name) => {
        const { data } = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
        window[name] = Uint8Array.from({ length: data.length / 4 }, (_, k) => data[k * 4 + 3]);
      }, name);
    await look("one_");
    await steps(240);
    await look("two_");
    await page.evaluate((as) => (window[as] = window.one_.map((a, k) => +(a > 60 && window.two_[k] > 60))), as);
  };
  const change = async (button) => {
    await settled("before_");
    await button?.evaluate((e) => e.click());
    await steps(600);
    await settled("after_");
    return page.locator(`${MOUNTAIN} canvas`).evaluate((canvas) => {
      const edge = canvas.parentElement.querySelector("button[aria-label*=slip]").offsetWidth * (canvas.width / canvas.clientWidth);
      const out = { wiped: 0, laid: 0, fell: 0 };
      // Where the climber was and is now: the middle of what went and what came.
      const went = { n: 0, y: 0 };
      const came = { n: 0, y: 0 };
      window.after_.forEach((a, k) => {
        const b = window.before_[k];
        if (k % canvas.width < edge) {
          if (a === b) return;
          const side = b > a ? went : came;
          side.n++;
          side.y += Math.floor(k / canvas.width);
        } else if (b > a) out.wiped++;
        else if (a > b) out.laid++;
      });
      const scale = canvas.height / canvas.clientHeight;
      out.fell = Math.round((came.y / came.n - went.y / went.n) / scale) || 0;
      return out;
    });
  };
  await steps(2000);
  const riding = await change();
  const jump = await change(jumper);
  const slip = await change(climber);
  const seen = JSON.stringify({ riding, jump, slip });
  assert.ok(riding.laid, `the snowboarder didn't move, so this checks nothing: ${seen}`);
  assert.ok(jump.wiped < riding.laid / 2 && slip.wiped < riding.laid * 3, `a tap restarted the run: ${seen}`);
  assert.ok(jump.laid < riding.laid * 0.6, `tapping the snowboarder doesn't make them jump: ${seen}`);
  // Left alone they climb about 10px in this time; a slip drops them about 35px.
  assert.ok(riding.fell < 0 && slip.fell > 15, `tapping the climber doesn't make them slip: ${seen}`);
  await context.close();
  console.log("ok taps on the mountain");
}

// Snow at iPhone size (ADR-0016, ADR-0022): it falls, it builds up on the first button,
// a swipe along that button rolls it up, and the snowman throws when tapped.
async function checkSnow() {
  const context = await browser.newContext({ ...playwright.devices["iPhone 15"], colorScheme: "light" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  // The snowman throws when tapped, not by himself.
  await page.addInitScript(() => sessionStorage.setItem("snowman-threw", "1"));
  await page.goto(`${BASE_URL}/?holiday=winter`, { waitUntil: "load" });
  await page.waitForSelector(".snow-sky", { state: "attached" });
  const flakes = () =>
    page.locator(".snow-sky").evaluate((canvas) => {
      const { data } = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
      let drawn = 0;
      let where = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i]) { drawn++; where = (where * 31 + i) | 0; }
      return { drawn, where };
    });
  const start = Date.now();
  let before = await flakes();
  while (before.drawn <= 100 && Date.now() - start < 20_000) {
    await page.waitForTimeout(250);
    before = await flakes();
  }
  assert.ok(before.drawn > 100, `no snow is falling on a phone: ${before.drawn} pixels, errors: ${errors}`);
  const took = Date.now() - start;
  let after = before;
  while (after.where === before.where && Date.now() - start < 20_000) {
    await page.waitForTimeout(250);
    after = await flakes();
  }
  assert.notEqual(before.where, after.where, "the snow hangs still on a phone");
  const moved = Date.now() - start;
  // For the log: frames in two seconds, with the snow and with it turned off. CI has no
  // graphics chip, so a full screen of snow costs far more there than on a phone.
  const frames = () =>
    page.evaluate(async () => {
      const from = performance.now();
      let n = 0;
      while (performance.now() - from < 2000) {
        await new Promise(requestAnimationFrame);
        n++;
      }
      return n;
    });
  await page.waitForTimeout(3000);
  const snowing = await frames();
  await page.getByRole("button", { name: "Turn off the snow" }).tap();
  await page.locator(".snow-sky").waitFor({ state: "detached" });
  const bare = await frames();
  await page.getByRole("button", { name: "Turn on the snow" }).tap();
  await page.locator(".snow-sky").waitFor({ state: "attached" });

  // Settled snow is one outline per ledge: the photo, then the buttons.
  await page.waitForFunction(() => document.querySelectorAll(".snow-crest")[1]?.getTotalLength() > 60, null, { timeout: 30_000 });
  await page.waitForTimeout(6000);
  // Snow along most of the first button before anyone swipes it.
  await page.waitForFunction(
    () => {
      const a = document.querySelector(".hero-actions a").getBoundingClientRect();
      return [...document.querySelectorAll(".snow-pile .snow-crest")].some((pile) => {
        const r = pile.getBoundingClientRect();
        return Math.abs(r.bottom - a.top) < 14 && r.left >= a.left - 2 && r.right <= a.right + 2 && r.width > a.width / 2;
      });
    },
    null,
    { timeout: 20_000 }
  );
  await page.screenshot({ path: `${OUT_DIR}/safari-iphone-15-snow.png` });
  const balls = await page.locator(".hero-actions a").first().evaluate(async (a) => {
    const count = () => document.querySelectorAll(".snow-ball").length;
    const before = count();
    let most = before;
    const r = a.getBoundingClientRect();
    const touch = (type, x) =>
      window.dispatchEvent(new PointerEvent(type, { pointerId: 9, pointerType: "touch", clientX: x, clientY: r.top - 4, bubbles: true }));
    touch("pointerdown", r.left + 4);
    for (let x = r.left + 4; x < r.right - 10; x += 6) {
      await new Promise(requestAnimationFrame);
      touch("pointermove", x);
      most = Math.max(most, count());
    }
    touch("pointerup", r.right - 10);
    return { before, most };
  });
  assert.equal(balls.before, 0, "a snowball was there before anyone touched the snow");
  assert.ok(balls.most > 0, "a swipe along the snow doesn't roll it into a ball");
  // One tap on the snowman, one snowball that leaves its mark.
  assert.equal(await page.locator(".snow-shot, .snow-splat").count(), 0, "the snowman threw before he was tapped");
  await page.evaluate(() => {
    window.__shots = 0;
    new MutationObserver((list) => {
      for (const m of list) for (const n of m.addedNodes) if (n.className === "snow-shot") window.__shots++;
    }).observe(document.querySelector(".snow"), { childList: true });
  });
  await page.getByRole("button", { name: "Throw a snowball" }).tap();
  await page.waitForFunction(() => window.__shots === 1, null, { timeout: 5000 });
  await page.waitForFunction(() => !document.querySelector(".snow-shot"), null, { timeout: 5000 });
  assert.deepEqual(errors, []);
  await context.close();
  console.log(`snow, iPhone 15: ok (drawn after ${took} ms, moving after ${moved} ms, ${snowing} frames in 2 s and ${bare} without it, settles, a swipe rolls it up, and the snowman throws)`);
}

// The homelab on a slow phone: a tap on the picture opens that room when the
// model arrives, wherever the page has scrolled to, unless the visitor has moved on.
async function checkHomelabEarlyTaps() {
  for (const then of ["scroll", "Watch it grow", "Workshop"]) {
    const context = await browser.newContext({ ...playwright.devices["iPhone 15"] });
    const page = await context.newPage();
    // Everything the page asks for after it has loaded is the model.
    let loaded = false;
    let arrive;
    const held = new Promise((done) => (arrive = done));
    await page.route("**/_next/static/chunks/*.js", async (route) => {
      if (loaded) await held;
      await route.continue();
    });
    await page.goto(`${BASE_URL}/projects/homelab`, { waitUntil: "load" });
    await page.waitForTimeout(1500);
    loaded = true;
    const stage = await page.locator("[data-stage]").boundingBox();
    const side = Math.min(stage.width, stage.height);
    // Photos, or for the story the spare desktop, which its first chapter has.
    const [dx, dy] = then === "Watch it grow" ? [0.02, -0.16] : [-0.12, 0.06];
    await page.touchscreen.tap(stage.x + stage.width / 2 + side * dx, stage.y + stage.height / 2 + side * dy);
    if (then === "scroll") await page.evaluate(() => scrollBy(0, 60));
    else await page.getByRole("button", { name: then, exact: true }).tap();
    await page.waitForTimeout(300);
    assert.equal(await page.locator("[data-stage] canvas").count(), 0, "the model wasn't held back");
    arrive();
    await page.locator("[data-stage] canvas").waitFor();
    await page.waitForTimeout(1500);
    const title = { scroll: "Photos", "Watch it grow": "It starts as an empty box", Workshop: "Workshop" }[then];
    assert.equal(await page.locator("main h2").first().textContent(), title, `after an early tap, then ${then}`);
    await context.close();
  }
  console.log("homelab, early taps: ok (kept through a scroll, dropped when the visitor moves on)");
}

// The homelab page: a tap on the picture before the model is here still opens
// that room, a name opens its room, and the story plays to the end and back.
async function checkHomelab() {
  const context = await browser.newContext({ ...playwright.devices["iPhone 15"] });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(`${BASE_URL}/projects/homelab`, { waitUntil: "load" });
  await page.waitForTimeout(1500);
  const press = (name) => page.getByRole("button", { name, exact: true }).tap();
  const reads = (title) => page.locator("main h2", { hasText: title }).waitFor({ timeout: 30_000 });
  const stage = await page.locator("[data-stage]").boundingBox();
  const side = Math.min(stage.width, stage.height);
  await page.touchscreen.tap(stage.x + stage.width / 2 - side * 0.12, stage.y + stage.height / 2 + side * 0.06);
  await reads("Photos");
  await page.locator("[data-stage] canvas").waitFor();
  await press("Whole box");
  await page.waitForTimeout(3000);
  await page.screenshot({ path: `${OUT_DIR}/safari-iphone-15-homelab.png` });
  // Nothing lies over a name.
  const covered = await page.$$eval("[data-stage] button[data-on]", (names) =>
    names.filter((n) => {
      const b = n.getBoundingClientRect();
      const top = document.elementFromPoint(b.left + 4, b.top + b.height / 2);
      return !top?.closest("[data-name]");
    }).map((n) => n.textContent)
  );
  assert.deepEqual(covered, [], "a room's name is covered");
  await press("Movies");
  await reads("Movies");
  await page.waitForTimeout(3000);
  await page.screenshot({ path: `${OUT_DIR}/safari-iphone-15-homelab-room.png` });
  await press("Whole box");
  await press("Watch it grow");
  await reads("It starts as an empty box");
  for (let i = 0; i < 5; i++) await press("Next");
  await press("Power on");
  for (let i = 0; i < 2; i++) await press("Next");
  await press("Today");
  await reads("six jobs");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "the page scrolls sideways");
  assert.deepEqual(errors, []);
  await context.close();
  console.log("homelab, iPhone 15: ok (an early tap opens a room, names open theirs, the story plays through)");
}

const checks = [
  checkHomelabEarlyTaps,
  checkHomelab,
  checkSnow,
  checkMountainTaps,
  checkSteady,
  checkEarlyTaps,
  () => check("iPhone 15", "light", "no-preference"),
  () => check("iPhone SE (3rd gen)", "dark", "no-preference"),
  () => check("iPhone 15", "dark", "reduce"),
];
// All of them, even after one fails: each run in CI takes minutes.
for (const run of checks)
  await run().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
await browser.close();
