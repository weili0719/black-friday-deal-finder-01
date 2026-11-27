// Capture the FridayFinds screenshots with Playwright Chromium.
// Serves app/ on 127.0.0.1:8137, waits for window.__shotReady, then saves
// JPEGs (kept small enough for the 256 KiB screenshot cap).
import { chromium } from "playwright";

const shots = [
  ["http://127.0.0.1:8137/#/", "../screenshots/1-board.jpg", { width: 1280, height: 900 }],
  ["http://127.0.0.1:8137/#/deal/airpods-pro-3", "../screenshots/2-deal.jpg", { width: 1280, height: 900 }],
  ["http://127.0.0.1:8137/#/?cat=Audio&minoff=40", "../screenshots/3-filtered.jpg", { width: 1280, height: 900 }],
  ["http://127.0.0.1:8137/#/deal/tcl-65-fire-tv-bestbuy", "../screenshots/4-phone.jpg", { width: 390, height: 844 }],
];

const browser = await chromium.launch();
for (const [url, out, viewport] of shots) {
  const page = await browser.newPage({ viewport });
  page.on("pageerror", (e) => console.log("PAGEERROR", String(e).slice(0, 300)));
  page.on("console", (m) => { if (m.type() === "error") console.log("CONSOLE-ERROR", m.text().slice(0, 300)); });
  page.on("requestfailed", (r) => console.log("REQFAIL", r.url().slice(0, 200)));
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 10000 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: out, type: "jpeg", quality: 80 });
  const count = await page.evaluate(() => document.querySelectorAll("#board .card").length || document.querySelectorAll(".detail").length);
  console.log(out, "cards/detail:", count, "title:", (await page.title()).slice(0, 60));
  await page.close();
}
await browser.close();
console.log("done");
