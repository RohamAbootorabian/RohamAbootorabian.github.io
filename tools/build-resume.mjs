/* Prints resume/index.html to assets/Roham-Abootorabian-Resume.pdf.
 *
 * The resume used to be exported by hand from a builder, which is why its
 * figures drifted away from the ones on the site. Running this is now the
 * whole update step.
 *
 *   node tools/build-resume.mjs
 */
import { chromium } from "playwright-core";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { statSync } from "node:fs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = "file://" + join(root, "resume", "index.html");
const out = join(root, "assets", "Roham-Abootorabian-Resume.pdf");

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
await page.goto(src, { waitUntil: "load" });
// Both faces are font-display: block, so this resolves only once the real
// Vazirmatn and Archivo files have arrived. Printing before it does gives a
// PDF set in the fallback face.
await page.evaluate(() => document.fonts.ready);

await page.pdf({
  path: out,
  format: "A4",
  printBackground: true,
  // The @page rule in the stylesheet owns the margins.
  margin: { top: "0", right: "0", bottom: "0", left: "0" },
  preferCSSPageSize: true,
});

const pages = await page.evaluate(() => {
  // Rough page count from content height against A4 minus margins.
  const mm = 3.7795;
  return Math.ceil(document.querySelector(".sheet").scrollHeight / ((297 - 25) * mm));
});

await browser.close();
console.log(`wrote ${out}`);
console.log(`${(statSync(out).size / 1024).toFixed(0)} KB, about ${pages} page(s)`);
