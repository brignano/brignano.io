// Retakes the stills of the 3D homelab after a change to lib/homelab-scene.ts or
// to what is in the box today:
//
//   npm run build && npm start &
//   node scripts/homelab-stills.mjs        # BASE_URL=http://localhost:3000
//
// assets/homelab-{light,dark}.webp, the box today, stand in for the model until
// it loads (components/homelab-timeline.module.css), and lib/homelab-names.json
// says where the names go until then. homelab-today.png is the picture on the
// share card. The scene fits its subject to the smaller side of the stage, so a
// still scaled to that side lines up with the live model.
import { writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});

async function open(colorScheme, width, height) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 1000 },
    deviceScaleFactor: 2,
    colorScheme,
    reducedMotion: "reduce",
  });
  await page.goto(`${BASE_URL}/projects/homelab`);
  // Only the model: no page behind it, no labels, no fade.
  await page.addStyleTag({
    content: `html, body { background: none !important; }
      header, #chat-toggle, #scroll-to-top { display: none !important; }
      [data-stage] { width: ${width}px !important; height: ${height}px !important; }
      [data-stage] > :is(span, button) { visibility: hidden !important; }
      [data-stage] canvas { -webkit-mask: none !important; mask: none !important; }`,
  });
  // The model loads on the first sign of a visitor, once the page listens.
  await page.waitForLoadState("networkidle");
  await page.mouse.move(5, 5);
  await page.mouse.move(9, 9);
  await page.locator("[data-stage] canvas").waitFor();
  const shoot = async () => {
    // The enlarged stage overlaps the words beside it; keep them out.
    await page.addStyleTag({
      content: `body * { visibility: hidden; }
        [data-stage], [data-stage] canvas { visibility: visible; }`,
    });
    await page.waitForTimeout(800);
    return page.locator("[data-stage]").screenshot({ omitBackground: true });
  };
  return { page, shoot };
}

for (const scheme of ["light", "dark"]) {
  const { page, shoot } = await open(scheme, 960, 480);
  const png = (await shoot()).toString("base64");
  const webp = await page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    c.getContext("2d").drawImage(img, 0, 0);
    return c.toDataURL("image/webp", 0.85).split(",")[1];
  }, `data:image/png;base64,${png}`);
  await writeFile(`assets/homelab-${scheme}.webp`, webp, "base64");
}

// Where each name sits from the middle of the stage, in its smaller side.
{
  const { page } = await open("light", 960, 480);
  await page.waitForTimeout(800);
  const names = await page.$$eval("[data-stage] [data-on]", (tags) =>
    Object.fromEntries(
      tags.map((tag) => {
        const { e, f } = new DOMMatrix(tag.style.transform.split(" translate(-50%")[0]);
        return [
          tag.dataset.name,
          { "--x": +((e - 480) / 480).toFixed(3), "--y": +((f - 240) / 480).toFixed(3) },
        ];
      })
    )
  );
  await writeFile("lib/homelab-names.json", `${JSON.stringify(names, null, 2)}\n`);
}

// The box today, for the share card.
const { shoot } = await open("dark", 500, 375);
await writeFile("assets/homelab-today.png", await shoot());
await browser.close();
