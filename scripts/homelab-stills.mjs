// Retakes the stills of the 3D homelab after a change to lib/homelab-scene.ts:
//
//   npm run build && npm start &
//   node scripts/homelab-stills.mjs        # BASE_URL=http://localhost:3000
//
// assets/homelab-closed-{light,dark}.webp stand in for the model until it
// loads (components/homelab-explorer.module.css); assets/homelab-open.png is
// the picture on the share card. The scene fits its subject to the smaller side
// of the stage, so a still scaled to that side lines up with the live model.
import { writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});

async function open(colorScheme, width, height, mask = "none") {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 1000 },
    deviceScaleFactor: 2,
    colorScheme,
    reducedMotion: "reduce",
  });
  await page.goto(`${BASE_URL}/projects/homelab`);
  // Only the model: no page behind it, no labels, only the fade asked for.
  await page.addStyleTag({
    content: `html, body { background: none !important; }
      header, #chat-toggle, #scroll-to-top { display: none !important; }
      [data-stage] { width: ${width}px !important; height: ${height}px !important; }
      [data-stage] > span { display: none !important; }
      [data-stage] canvas { -webkit-mask: ${mask} !important; mask: ${mask} !important; }`,
  });
  await page.mouse.move(5, 5); // the model loads on the first sign of a visitor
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
  const { page, shoot } = await open(scheme, 720, 480);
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
  await writeFile(`assets/homelab-closed-${scheme}.webp`, webp, "base64");
}

const { page, shoot } = await open(
  "dark",
  500,
  375,
  // The mug runs off the top; fade it instead of cutting it.
  "linear-gradient(transparent, currentColor 20%)"
);
for (const [room, action] of [
  ["Movies", "Press play"],
  ["Spare desktop", "Wake it up"],
  ["Smart home", "Turn the lamp on"],
  ["Workshop", "Draw the map"],
]) {
  await page.getByRole("button", { name: room, exact: true }).click();
  await page.getByRole("button", { name: action }).click();
}
await page.getByRole("button", { name: "See all rooms" }).click();
await writeFile("assets/homelab-open.png", await shoot());
await browser.close();
