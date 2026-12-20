import { expect, test } from "@playwright/test";
import { PUBLIC_ROUTES, WIDTHS } from "./routes";

/**
 * UX-11: document.scrollWidth === innerWidth on every page at every width.
 * UX-10: every input, select and textarea is at least 16px (no iOS zoom on focus).
 */
for (const width of WIDTHS) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: 900 } });

    for (const route of PUBLIC_ROUTES) {
      test(`no horizontal overflow and 16px inputs on ${route}`, async ({ page }) => {
        await page.goto(route);
        await page.waitForLoadState("networkidle");
        // Scroll through the page so whileInView entrances run and lazy content renders.
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
            window.scrollTo(0, y);
            await new Promise((resolve) => setTimeout(resolve, 30));
          }
          window.scrollTo(0, 0);
        });

        const overflow = await page.evaluate(() => {
          const width = document.documentElement.clientWidth;
          const offenders = Array.from(document.querySelectorAll<HTMLElement>("body *"))
            .filter((el) => {
              const rect = el.getBoundingClientRect();
              return rect.width > 0 && rect.right > width + 1 && getComputedStyle(el).position !== "fixed";
            })
            .slice(0, 5)
            .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)}`);
          return { scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth, offenders };
        });
        expect(overflow.scrollWidth, `overflowing: ${overflow.offenders.join(", ")}`).toBeLessThanOrEqual(
          overflow.innerWidth,
        );

        const smallInputs = await page.evaluate(() =>
          Array.from(document.querySelectorAll<HTMLElement>("input:not([type=checkbox]):not([type=radio]), select, textarea"))
            .filter((el) => el.getClientRects().length > 0 && parseFloat(getComputedStyle(el).fontSize) < 16)
            .map((el) => el.getAttribute("name") ?? el.id),
        );
        expect(smallInputs).toEqual([]);
      });
    }
  });
}
