// Focus check: after something is used with a mouse, pressing a shortcut (or
// any other key) must not light it up with the focus ring, and using the
// keyboard to move around must still show one. See components/quiet-focus.tsx.
// Run against a production server:
//
//   npm run build && npm start &
//   npm run check:focus                    # BASE_URL=http://localhost:3000
import { chromium } from "playwright";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const OPEN = 'footer button:has-text("Keyboard shortcuts")';
const CLOSE = '[aria-label="Close keyboard shortcuts"]';

const failures = [];
let checks = 0;
function check(name, ok, got) {
  checks += 1;
  if (!ok) failures.push(`${name}: got ${JSON.stringify(got)}`);
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const viewport = { width: 1280, height: 800 };
const context = await browser.newContext({ viewport, reducedMotion: "reduce" });
// With smooth scrolling on, for keys pressed while the page is still moving.
const moving = await browser.newContext({ viewport, reducedMotion: "no-preference" });

// What has focus, and whether a visitor can see that it does.
const focus = (page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    const style = getComputedStyle(el);
    // Tailwind's `ring-2` is a box shadow with a 2px spread and a real colour.
    const shadow = /(?<!rgba\(0, 0, 0, 0\)) 0px 0px 0px 2px/.test(style.boxShadow);
    return {
      tag: el.tagName,
      text: (el.getAttribute("aria-label") ?? el.textContent).trim().slice(0, 40),
      ring: el !== document.body && (style.outlineStyle !== "none" || shadow),
    };
  });

async function press(page, keys) {
  for (const key of keys.split(" ")) await page.keyboard.press(key);
  await page.waitForTimeout(100);
}

async function visit(path, run, from = context) {
  const page = await from.newPage();
  await page.goto(BASE_URL + path, { waitUntil: "domcontentloaded" });
  // The page is ready once React answers: the panel opens when asked to.
  await page.waitForFunction(() => {
    window.dispatchEvent(new Event("brignano:open-shortcuts"));
    const panel = document.querySelector("dialog[open]");
    panel?.close();
    return panel !== null;
  });
  await run(page);
  await page.close();
}

const closers = {
  "clicking away": (page) => page.mouse.click(20, 400),
  "the close button": (page) => page.click(CLOSE),
  Escape: (page) => page.keyboard.press("Escape"),
};

await Promise.all(
  Object.entries(closers).map(([how, close]) =>
    visit("/", async (page) => {
      for (const keys of ["x", "t", "j", "Shift+G", "g g", "g z", "ArrowDown", "? Escape"]) {
        await page.click(OPEN);
        await press(page, "x");
        let now = await focus(page);
        check(`"x" with the panel open`, !now.ring, now);
        await close(page);
        await press(page, keys);
        now = await focus(page);
        check(`"${keys}" after ${how}`, !now.ring, now);
      }
      // k is the one that moves: it highlights the section it went to.
      await page.click(OPEN);
      await close(page);
      await press(page, "k");
      const now = await focus(page);
      check(`"k" after ${how}`, now.tag === "H2" && now.ring, now);
    })
  )
);

// Any other clicked button or link stays quiet too.
await visit("/", async (page) => {
  await page.click('header a[href="/projects"]');
  await page.waitForURL("**/projects");
  await press(page, "t");
  const now = await focus(page);
  check('"t" after clicking a menu link', !now.ring, now);
});

// Keyboard use always shows where focus is.
await visit("/", async (page) => {
  await page.click(OPEN);
  await page.keyboard.press("Escape");
  await press(page, "Shift+Tab");
  let now = await focus(page);
  check("Shift+Tab after a click", now.ring, now);
  await press(page, "Tab");
  now = await focus(page);
  check("Tab back to the clicked button", now.ring && now.tag === "BUTTON", now);
  await press(page, "Enter");
  await press(page, "Escape");
  now = await focus(page);
  check("panel opened and closed by keyboard", now.ring && now.tag === "BUTTON", now);
});

// j and k visit every section once, in order, and k ends on the page title.
await Promise.all(
  ["/", "/projects", "/resume", "/coding", "/notes/building-my-homelab"].map((path) =>
    visit(path, async (page) => {
      const expected = await page.$$eval("main h2", (els) =>
        els
          .filter((h) => h.getBoundingClientRect().width > 1 && h.getBoundingClientRect().height > 1)
          .map((h) => h.textContent.trim().slice(0, 40))
      );
      const walk = async (key, times) => {
        const seen = [];
        for (let i = 0; i < times; i += 1) {
          await press(page, key);
          seen.push((await focus(page)).text);
        }
        return seen;
      };
      const down = await walk("j", expected.length);
      check(`j through ${path}`, down.join("|") === expected.join("|"), { down, expected });
      const up = await walk("k", expected.length - 1);
      const back = expected.slice(0, -1).reverse();
      check(`k through ${path}`, up.join("|") === back.join("|"), { up, back });
      await press(page, "k");
      let now = await focus(page);
      check(`k above the first section of ${path}`, now.tag === "H1" && now.ring, now);
      await press(page, "g g");
      now = await focus(page);
      check(`g g lets go of the highlight on ${path}`, !now.ring, now);
    })
  )
);

// Pressed fast, or held down, j and k still step one section at a time, in
// order, even though the page has not caught up. Scrolling by hand in between
// starts again from where the page is.
await Promise.all(
  ["/", "/resume", "/notes/building-my-homelab"].flatMap((path) =>
    [35, 120].map((gap) =>
      visit(
        path,
        async (page) => {
          const seen = await page.evaluate(async (gap) => {
            const headings = [...document.querySelectorAll("main h2")].filter(
              (h) => h.getBoundingClientRect().width > 1 && h.getBoundingClientRect().height > 1
            );
            const steps = { j: [], k: [], count: headings.length };
            for (const key of ["j", "k"]) {
              for (let i = 0; i < headings.length; i += 1) {
                window.dispatchEvent(new KeyboardEvent("keydown", { key, cancelable: true }));
                steps[key].push(headings.indexOf(document.activeElement));
                await new Promise((done) => setTimeout(done, gap));
              }
            }
            return steps;
          }, gap);
          const down = Array.from({ length: seen.count }, (_, i) => i);
          // The last k lands on the title, which is not in the list: -1.
          const up = down.map((i) => seen.count - 2 - i);
          check(`j every ${gap}ms on ${path}`, `${seen.j}` === `${down}`, seen.j);
          check(`k every ${gap}ms on ${path}`, `${seen.k}` === `${up}`, seen.k);
        },
        moving
      )
    )
  )
);

// j straight after g g goes to the first section, though the page is still on
// its way up from the bottom.
await visit(
  "/resume",
  async (page) => {
    await press(page, "Shift+G");
    await page.waitForTimeout(1200);
    for (const key of ["g", "g", "j"]) await page.keyboard.press(key);
    const now = await focus(page);
    const first = await page.$$eval("main h2", (els) =>
      els.find((h) => h.getBoundingClientRect().width > 1).textContent.trim().slice(0, 40)
    );
    check("j straight after g g", now.text === first, { now, first });
  },
  moving
);

await visit("/resume", async (page) => {
  await press(page, "j j j");
  await page.mouse.move(640, 400);
  await page.mouse.wheel(0, -20000);
  await page.waitForFunction(() => window.scrollY === 0);
  const first = await page.$$eval("main h2", (els) =>
    els
      .find((h) => h.getBoundingClientRect().width > 1 && h.getBoundingClientRect().top > 100)
      .textContent.trim()
      .slice(0, 40)
  );
  await press(page, "j");
  const now = await focus(page);
  check("j after scrolling back up by hand", now.text === first, { now, first });
});

// The contribution graph is one tab stop: it opens on the latest day, arrows
// move between days, Esc closes, and the browser keeps Alt and Cmd arrows.
await visit("/coding", async (page) => {
  const graph = page.locator('[role="group"][aria-label*="arrow keys"]:visible');
  if ((await graph.count()) === 0) {
    console.log("Skipped the contribution graph: GitHub's data didn't load.");
    return;
  }
  const shown = async () =>
    (await graph.locator(".tooltip").count()) ? graph.locator(".tooltip").textContent() : null;
  const days = await graph
    .locator("[data-tip]")
    .evaluateAll((els) => els.map((el) => el.dataset.tip));
  for (let i = 0; i < 80; i += 1) {
    await page.keyboard.press("Tab");
    if (await graph.evaluate((el) => el === document.activeElement)) break;
  }
  await page.waitForTimeout(100);
  const now = await focus(page);
  check("Tab to the contribution graph", now.ring, now);
  check("the graph opens on the latest day", (await shown()) === days.at(-1), await shown());
  await press(page, "ArrowLeft");
  check("ArrowLeft goes back a week", (await shown()) === days.at(-8), await shown());
  const kept = await graph.evaluate((el) =>
    ["altKey", "metaKey", "ctrlKey"].filter((mod) =>
      el.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "ArrowLeft",
          [mod]: true,
          bubbles: true,
          cancelable: true,
        })
      )
    )
  );
  check("browser shortcuts still work in the graph", kept.length === 3, kept);
  check("and leave the day alone", (await shown()) === days.at(-8), await shown());
  await press(page, "Escape");
  check("Esc closes the day", (await shown()) === null, await shown());

  // Moving the mouse across days swaps the text without blinking off between.
  await graph.scrollIntoViewIfNeeded();
  const from = await graph.locator("[data-tip]").nth(150).boundingBox();
  const x = from.x + from.width / 2;
  const y = from.y + from.height / 2;
  for (const [way, dx, dy] of [["across", 1, 0], ["down", 0, 1]]) {
    let blinks = 0;
    // Down starts at the top of the column: the first day is a Sunday.
    const top = await graph.locator("[data-tip]").nth(147).boundingBox();
    const startY = dy ? top.y + 2 : y;
    // Half steps: whole pixels can jump over the thin strip where it blinked.
    for (let i = 0; i < 80; i += 0.5) {
      await page.mouse.move(x + dx * i, startY + dy * i);
      if ((await shown()) === null) blinks += 1;
    }
    check(`the day stays open moving ${way} the graph`, blinks === 0, blinks);
  }
});

// On a phone, a tapped day closes on a second tap, a tap on its tooltip, or a
// scroll; tapping another day moves to it.
const phone = await browser.newContext({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  reducedMotion: "reduce",
});
await visit(
  "/coding",
  async (page) => {
    const graph = page.locator('[role="group"][aria-label*="arrow keys"]:visible');
    if ((await graph.count()) === 0) return;
    await graph.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(300);
    const tip = graph.locator(".tooltip");
    const tap = async (target) => {
      const box = await target.boundingBox();
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      await page.waitForTimeout(100);
      return (await tip.count()) ? tip.textContent() : null;
    };
    const days = graph.locator("[data-tip]");
    // The second sits lower, clear of the first one's tooltip.
    const [one, two] = [days.nth(60), days.nth(111)];
    const label = (day) => day.getAttribute("data-tip");
    let now = await tap(one);
    check("a tap opens a day", now === (await label(one)), now);
    now = await tap(one);
    check("a second tap closes it", now === null, now);
    await tap(one);
    now = await tap(two);
    check("a tap on another day moves to it", now === (await label(two)), now);
    now = await tap(tip);
    check("a tap on the tooltip closes it", now === null, now);
    await tap(one);
    await page.evaluate(() => window.scrollBy(0, 40));
    await page.waitForTimeout(100);
    check("scrolling closes it", (await tip.count()) === 0, await tip.count());

    // A finger, moved in small steps the way a real one slides.
    const cdp = await phone.newCDPSession(page);
    const slide = async (target, dx, dy) => {
      const box = await target.boundingBox();
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      const send = (type, touchPoints) =>
        cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
      await send("touchStart", [{ x, y }]);
      for (let i = 1; i <= 15; i += 1) {
        await send("touchMove", [{ x: x + (dx * i) / 15, y: y + (dy * i) / 15 }]);
      }
      await page.waitForTimeout(100);
      await send("touchEnd", []);
      await page.waitForTimeout(100);
      return (await tip.count()) ? tip.textContent() : null;
    };
    // Three rows up over seven weeks takes the finger under the tooltip.
    const slid = days.nth(66);
    const start = await slid.boundingBox();
    const step = (await days.nth(73).boundingBox()).x - start.x;
    now = await slide(slid, step * 7, -step * 3);
    check("a slide keeps up under the tooltip", now === (await label(days.nth(112))), now);
    // Far enough to reach the next day, but still a tap.
    await page.keyboard.press("Escape");
    await tap(one);
    now = await slide(one, 8, 0);
    check("a wobbly tap still closes it", now === null, now);
    await tap(one);
    now = await slide(tip, 4, 4);
    check("so does a wobbly tap on the tooltip", now === null, now);
  },
  phone
);

await browser.close();

if (failures.length) {
  console.error(`${failures.length} of ${checks} focus checks failed:`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log(`${checks} focus checks passed.`);
