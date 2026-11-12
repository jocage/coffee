import { expect, test } from "@playwright/test";

test("brew setup scales targets, restores paused settings and passes actual values to journal", async ({
  page
}) => {
  await page.goto("/brew/recipe_morning_v60");
  await page.locator("#brew-dose").fill("17");
  await page.locator("#brew-water").fill("340");
  await page.locator("#brew-temperature").fill("92");
  await page.getByRole("button", { name: "Begin", exact: true }).click();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Resume", exact: true })).toBeVisible();
  await expect(page.getByText("17 g", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Skip step", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Pour 1", exact: true })).toBeVisible();
  await expect(page.locator(".brew-water strong")).toHaveText("113 g");
  await page.getByRole("link", { name: "Finish & log brew" }).click();
  await expect(page.getByLabel("Dose (g)", { exact: true })).toHaveValue("17");
  await expect(page.getByLabel("Water in / total water (g)")).toHaveValue("340");
  await expect(page.getByLabel("Temp (C)")).toHaveValue("92");
});

test("responsive navigation reaches equipment and keyboard dismisses the More sheet", async ({
  page
}) => {
  await page.setViewportSize({ width: 375, height: 844 });
  await page.goto("/home");
  const more = page.getByRole("button", { name: "More destinations" });
  await more.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(more).toBeFocused();
  await more.click();
  await page.getByRole("dialog").getByRole("link", { name: "Equipment", exact: true }).click();
  await expect(page).toHaveURL(/\/gear$/);
  await expect(page.getByRole("heading", { name: "Equipment", exact: true })).toBeVisible();
});

test("reduced motion keeps the catalog visible without page or reveal animation", async ({
  page
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/recipes");
  // Desktop renders recipe cards, phones render compact recipe rows.
  await expect(page.locator(":is(.recipe-card, .st-recipe):visible").first()).toBeVisible();
  const motion = await page.locator(".page-transition").evaluate((element) => ({
    animation: getComputedStyle(element).animationName,
    horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth
  }));
  expect(motion.animation).toBe("none");
  expect(motion.horizontalOverflow).toBe(false);
});
