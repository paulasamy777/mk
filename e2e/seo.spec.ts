import { createHmac } from "node:crypto";
import { expect, test } from "@playwright/test";
import { E2E_REVALIDATE_SECRET } from "../playwright.config";
import { PRIVATE_ROUTES } from "./routes";

test.describe("SEO (WEB-04)", () => {
  for (const route of PRIVATE_ROUTES) {
    test(`${route} is noindex`, async ({ page }) => {
      await page.goto(route);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    });
  }

  test("public pages have a title, description, canonical and Open Graph image", async ({ page }) => {
    for (const route of ["/", "/trips", "/trips/sokhna-sea-days", "/plan-a-trip", "/contact", "/faq"]) {
      await page.goto(route);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{20,}/);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      const og = await page.locator('meta[property="og:image"]').first().getAttribute("content");
      expect(og, route).toBeTruthy();
    }
  });

  test("trip page has Event JSON-LD with the face price", async ({ page }) => {
    await page.goto("/trips/sokhna-sea-days");
    const json = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent()) ?? "{}");
    expect(json["@type"]).toBe("TouristTrip");
    expect(json.offers).toMatchObject({ "@type": "Offer", price: "6400.00", priceCurrency: "EGP" });
    expect(json.subjectOf["@type"]).toBe("Event");
  });

  test("robots.txt blocks private routes and sitemap lists only public trips", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    for (const path of ["/sign-in", "/book/", "/booking/", "/pay/", "/my", "/account", "/sign/"]) {
      expect(robots).toContain(`Disallow: ${path}`);
    }
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/trips/sokhna-sea-days");
    expect(sitemap).not.toContain("/trips/fayoum-desert-escape");
  });

  test("trip Open Graph image renders", async ({ request }) => {
    const page = await request.get("/trips/sokhna-sea-days");
    const html = await page.text();
    const url = /property="og:image" content="([^"]+)"/.exec(html)?.[1];
    expect(url).toBeTruthy();
    const image = await request.get(new URL(url!).pathname + new URL(url!).search);
    expect(image.status()).toBe(200);
    expect(image.headers()["content-type"]).toContain("image/png");
  });
});

test.describe("on-demand revalidation (WEB-05)", () => {
  const sign = (timestamp: string, body: string) =>
    `sha256=${createHmac("sha256", E2E_REVALIDATE_SECRET).update(`${timestamp}.${body}`).digest("hex")}`;

  test("accepts a fresh signed call", async ({ request }) => {
    const body = JSON.stringify({ tags: ["site", "trips", "trip:sokhna-sea-days"] });
    const timestamp = String(Math.floor(Date.now() / 1000));
    const response = await request.post("/api/revalidate", {
      data: body,
      headers: { "content-type": "application/json", "x-tripit-timestamp": timestamp, "x-tripit-signature": sign(timestamp, body) },
    });
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ revalidated: ["site", "trips", "trip:sokhna-sea-days"] });
  });

  test("rejects a replayed call older than 5 minutes", async ({ request }) => {
    const body = JSON.stringify({ tags: ["trips"] });
    const timestamp = String(Math.floor(Date.now() / 1000) - 301);
    const response = await request.post("/api/revalidate", {
      data: body,
      headers: { "content-type": "application/json", "x-tripit-timestamp": timestamp, "x-tripit-signature": sign(timestamp, body) },
    });
    expect(response.status()).toBe(401);
  });

  test("rejects a bad signature and unknown tags", async ({ request }) => {
    const timestamp = String(Math.floor(Date.now() / 1000));
    const bad = await request.post("/api/revalidate", {
      data: '{"tags":["trips"]}',
      headers: { "content-type": "application/json", "x-tripit-timestamp": timestamp, "x-tripit-signature": "sha256=00" },
    });
    expect(bad.status()).toBe(401);
    const body = JSON.stringify({ tags: ["everything"] });
    const unknown = await request.post("/api/revalidate", {
      data: body,
      headers: { "content-type": "application/json", "x-tripit-timestamp": timestamp, "x-tripit-signature": sign(timestamp, body) },
    });
    expect(unknown.status()).toBe(400);
  });
});
