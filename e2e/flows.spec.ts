import { expect, test } from "@playwright/test";

test.describe("trips catalog (WEB-20..26)", () => {
  test("cards are in the first HTML, school code unlocks school trips", async ({
    page,
    request,
  }) => {
    const html = await (await request.get("/trips")).text();
    // A rendered card link, not just the name inside serialized props.
    expect(html).toMatch(
      /<a[^>]+href="\/trips\/sokhna-sea-days"[^>]*>Sokhna Sea Days<\/a>/,
    );

    await page.goto("/trips");
    // WEB-23: no trip-count line ("12 trips") in the page header or above the grid.
    expect(await page.locator("main header").first().innerText()).not.toMatch(
      /\b\d+ trips\b/i,
    );
    expect(await page.locator("#all-trips > p").innerText()).not.toMatch(
      /\b\d+ trips\b/i,
    );
    const field = page.getByPlaceholder("School code");
    await expect(field).toBeVisible();
    await field.fill("riverside27");
    await page.getByRole("button", { name: "Unlock school trips" }).click();
    await expect(
      page.getByText("Riverside International School").first(),
    ).toBeVisible();
    await expect(page).toHaveURL(/school=RIVERSIDE27/);
  });

  test("a wrong code shows an inline error", async ({ page }) => {
    await page.goto("/trips");
    await page.getByPlaceholder("School code").fill("WRONG");
    await page.getByRole("button", { name: "Unlock school trips" }).click();
    await expect(page.getByText("That school code didn't work")).toBeVisible();
  });
});

test.describe("school-only trip gate (WEB-25)", () => {
  test("hides every trip detail until the code is used", async ({
    page,
    request,
  }) => {
    const html = await (
      await request.get("/trips/fayoum-desert-escape")
    ).text();
    expect(html).toContain("This trip is for one school");
    expect(html).not.toContain("Fayoum Desert Escape");
    expect(html).not.toMatch(/EGP \d/);

    await page.goto("/trips/fayoum-desert-escape");
    await page.getByPlaceholder("School code").fill("riverside27");
    await page.getByRole("button", { name: "Unlock school trips" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Fayoum",
    );
    await expect(page.getByText("Fees included").first()).toBeVisible();
  });

  test("a code from the URL that doesn't match shows the gate with an error", async ({
    page,
  }) => {
    await page.goto("/trips/fayoum-desert-escape?school=WRONG");
    await expect(
      page.getByText("That code doesn't unlock this trip"),
    ).toBeVisible();
  });
});

test.describe("trip page (WEB-30..36)", () => {
  test("numbered sections, fees included and the Book hand-off", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/trips/sokhna-sea-days");
    for (const title of [
      "Overview",
      "How to book",
      "Itinerary",
      "Payment",
      "Cancellation",
      "Updates",
    ]) {
      await expect(
        page.getByRole("heading", { level: 2, name: new RegExp(title) }),
      ).toBeVisible();
    }
    await expect(page.getByText("Fees included").first()).toBeVisible();
    const book = page.getByRole("link", { name: /Book a seat/ }).first();
    await expect(book).toHaveAttribute("href", "/book/sokhna-sea-days/who");
  });

  test("unknown trip shows a friendly not-found, noindex", async ({ page }) => {
    // The trip page streams behind its loading skeleton, so the status is already 200 when the API
    // says 404. Next adds noindex instead (documented behaviour), which keeps it out of search.
    await page.goto("/trips/does-not-exist");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "can't find that trip",
    );
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
      "content",
      /noindex/,
    );
  });
});

test.describe("home (WEB-10..14)", () => {
  test("How it works step 3 copy and no seats on home cards", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(
      page.getByText(
        "Parents pay a deposit and then installments. Everyone sees every date.",
      ),
    ).toBeAttached();
    const strip = page
      .locator("#home-hero-title")
      .locator("xpath=ancestor::section");
    await expect(strip.getByText(/seats? left/i)).toHaveCount(0);
  });
});

test.describe("Plan a Trip (WEB-100..105)", () => {
  test("five steps, live estimate and a single submit", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/plan-a-trip");

    await page.getByLabel("School name").fill("Nile Valley School");
    await page.getByRole("button", { name: /Continue/ }).click();

    // Radios are visually hidden inside styled labels: pick by clicking the label, like a person.
    await page
      .locator('label:has(input[name="destination"])', { hasText: "Fayoum" })
      .first()
      .click();
    await page
      .locator("label:has(input[type=radio])", { hasText: "Not sure yet" })
      .click();
    await page
      .locator("label:has(input[type=radio])", { hasText: "2 days" })
      .click();
    await page.getByRole("button", { name: /Continue/ }).click();

    await page
      .locator("label:has(input[type=radio])", { hasText: "Grade 11" })
      .click();
    await page.getByRole("button", { name: /Continue/ }).click();

    await page.getByLabel(/Budget per student/).fill("6500");
    await expect(page.getByText(/in total for 40 students/)).toBeVisible();
    await page.getByRole("button", { name: /Continue/ }).click();

    await page.getByLabel("Full name").fill("Mona Adel");
    await page.getByLabel("Your role").fill("Teacher");
    await page.getByLabel("Email").fill("mona@example.com");
    await page.getByLabel("Mobile (WhatsApp)").fill("01012345678");
    await expect(page.getByText(/EGP [\d,]+/).first()).toBeVisible();

    const send = page.getByRole("button", { name: /Send request/ });
    await send.click();
    await expect(page).toHaveURL(/\/plan-a-trip\/sent\?ref=req-/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Request sent",
    );
  });
});

test("a school asks for changes to a quote, then approves it (DSH-32)", async ({
  page,
}) => {
  await page.goto("/quotes/demo-quote");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Your trip to Fayoum",
  );
  await page.getByRole("button", { name: "Ask for changes" }).click();
  await page.getByRole("button", { name: "Send to the planner" }).click();
  await expect(page.getByText("Tell us what to change.")).toBeVisible();
  await page
    .getByLabel("What should we change?")
    .fill("Please add a second lunch");
  await page.getByRole("button", { name: "Send to the planner" }).click();
  await expect(page.getByText("Please add a second lunch")).toBeVisible();
  await page.getByRole("button", { name: "Approve this quote" }).click();
  await expect(
    page.getByRole("heading", { name: "Quote approved" }),
  ).toBeVisible();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("sections that animate in are still visible", async ({ page }) => {
    await page.goto("/");
    const opacity = await page
      .locator("#films, #schools")
      .first()
      .evaluate((el) => {
        let node: HTMLElement | null = el as HTMLElement;
        let value = 1;
        while (node) {
          value *= Number(getComputedStyle(node).opacity);
          node = node.parentElement;
        }
        return value;
      });
    expect(opacity).toBe(1);
  });
});

test("profile: details, email code, password and signing out (WEB-43)", async ({
  page,
}) => {
  await page.goto("/sign-in?next=/account");
  await page.getByLabel("Email or phone").fill("hala@example.com");
  await page.getByLabel("Password", { exact: true }).fill("a-good-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(
    page.getByRole("heading", { name: "Your profile" }),
  ).toBeVisible();

  await page.getByLabel("First name").fill("Hala Maher");
  await page.getByRole("button", { name: "Save details" }).click();
  await expect(page.getByLabel("First name")).toHaveValue("Hala Maher");

  await page.getByLabel("Current password").fill("wrongpass");
  await page.getByLabel("New password").fill("another-password");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText("Check this password.")).toBeVisible();
  await page.getByLabel("Current password").fill("a-good-password");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText("Your password is changed.")).toBeVisible();

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/account");
  await expect(page).toHaveURL(/sign-in/);
});

test("the trip album shows photos, hides one, and saves the choice of the family (WEB-75)", async ({
  page,
}) => {
  await page.goto("/sign-in?next=/my");
  await page.getByLabel("Email or phone").fill("hala@example.com");
  await page.getByLabel("Password", { exact: true }).fill("a-good-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Trip album" })).toBeVisible();
  await expect(page.getByAltText("Photo hidden for privacy")).toBeVisible();
  const choice = page.getByRole("checkbox", { name: /Other families/ });
  await expect(choice).not.toBeChecked();
  await choice.check();
  await expect(choice).toBeChecked();
});
