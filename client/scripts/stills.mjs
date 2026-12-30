/**
 * Photographs every 3D scene in both themes for visitors without WebGL. Run it after changing a model:
 *   npm run dev, then: npm i --no-save puppeteer-core && node scripts/stills.mjs <light|dark> [home|tech|slug,slug] [url]
 * CHROME can point to another browser than the default Windows install.
 */
import { mkdirSync } from "node:fs";
import puppeteer from "puppeteer-core";

const [,, theme = "light", part = "home", url = "http://localhost:5173"] = process.argv;
const out = "public/images/scenes"; mkdirSync(out, { recursive: true });
const browser = await puppeteer.launch({ executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--enable-gpu", "--ignore-gpu-blocklist", "--hide-scrollbars"], defaultViewport: { width: 1360, height: 820 } });
const page = await browser.newPage();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await page.evaluateOnNewDocument((t) => localStorage.setItem("theme", t), theme);
const open = async (path) => { await page.goto(url + path + "?stills", { waitUntil: "load" }); await page.waitForFunction(() => document.documentElement.dataset.gl === "on", { timeout: 30000 }); await page.waitForSelector("[data-stage]"); await page.addStyleTag({ content: "#root *, #root *::before, #root *::after { visibility: hidden !important } #root canvas { visibility: visible !important }" }); };
const shoot = async (scene) => {
  await page.evaluate((s) => { const r = document.querySelector(`[data-stage="${s}"]`).getBoundingClientRect(); scrollTo({ top: r.top + scrollY - Math.max(0, (innerHeight - r.height) / 2), behavior: "instant" }); }, scene);
  await wait(scene === "architecture" ? 8000 : 2600);
  const clip = await page.evaluate((s) => { const r = document.querySelector(`[data-stage="${s}"]`).getBoundingClientRect(), y = Math.max(0, r.top); return { x: r.left, y: y + scrollY, width: r.width, height: Math.min(innerHeight, r.bottom) - y }; }, scene);
  await page.screenshot({ path: `${out}/${scene.replace(":", "-")}-${theme}.webp`, type: "webp", quality: 82, clip, captureBeyondViewport: false });
};
if (part === "home") {
  await open("/");
  for (const s of ["hero", "about", "architecture", "agents", "contact"]) await shoot(s);
  await page.evaluate(() => document.querySelectorAll("#process li")[8].scrollIntoView({ block: "center" })); await wait(300); await shoot("process");
} else if (part === "tech") {
  await open("/");
  for (let i = 0; i < 6; i++) { await page.evaluate((i) => document.querySelectorAll('[aria-label="Skill categories"] button')[i].click(), i); await wait(300); await shoot(await page.evaluate(() => document.querySelector("#skills [data-stage]").dataset.stage)); }
} else for (const s of part.split(",")) { await open(`/work/${s}`); await shoot(`project:${s}`); }
await browser.close();
