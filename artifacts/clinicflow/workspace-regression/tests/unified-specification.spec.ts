import { test, expect, type Page } from "@playwright/test";
import { appWideFixture } from "./app-wide-fixture";

async function mount(page: Page) {
  const state = await appWideFixture(page, "superAdmin");
  await page.route("**/api/appointments/calendar?*", route => route.fulfill({ json: { days: [], total: 0 } }));
  // Verification-only mock (task448): CompactUiFixture's AddressFields request public geography/pincode, which the app-wide fixture does not model.
  await page.route("**/api/public/geography**", route => route.fulfill({ json: { items: [], total: 0, page: 1, pageSize: 20 } }));
  await page.route("**/api/public/pincode/**", route => route.fulfill({ json: { items: [], available: false } }));
  await page.goto("/?mode=compact-ui&unified=1");
  await expect(page.getByTestId("unified-primary")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  return state;
}

test("both button owners use exact shared dimensions, type and solid states", async ({ page }) => {
  await mount(page);
  const primary = page.getByTestId("unified-primary");
  await expect(primary).toHaveCSS("height", "40px");
  await expect(primary).toHaveCSS("font-size", "14px");
  await expect(primary).toHaveCSS("font-weight", "600");
  await expect(primary).toHaveCSS("border-radius", "8px");
  await expect(primary).toHaveCSS("background-color", "rgb(37, 99, 235)");
  await expect(primary).toHaveCSS("background-image", "none");
  await primary.hover();
  await expect(primary).toHaveCSS("background-color", "rgb(29, 78, 216)");
  await page.mouse.down();
  await expect(primary).toHaveCSS("background-color", "rgb(30, 64, 175)");
  await page.mouse.up();
  await primary.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(primary).toHaveCSS("outline-width", "2px");
  const danger = page.getByTestId("unified-danger");
  await expect(danger).toHaveCSS("background-color", "rgb(220, 38, 38)");
  await expect(danger).toHaveCSS("color", "rgb(255, 255, 255)");
  await danger.hover();
  await expect(danger).toHaveCSS("background-color", "rgb(185, 28, 28)");
  await page.mouse.down();
  await expect(danger).toHaveCSS("background-color", "rgb(153, 27, 27)");
  await page.mouse.up();
  const secondary = page.getByTestId("unified-secondary");
  await expect(secondary).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(secondary).toHaveCSS("color", "rgb(15, 23, 42)");
});

for (const width of [320, 767, 768, 1023, 1024, 1279, 1280, 1440]) {
  test(`combined states and actual OTP fit at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 720 });
    const state = await mount(page);
    const otp = page.getByTestId("unified-otp");
    await otp.scrollIntoViewIfNeeded();
    await otp.evaluate(el => {
      const clipboardData = new DataTransfer();
      clipboardData.setData("text", "0 01-234 extra");
      el.dispatchEvent(new ClipboardEvent("paste", { bubbles: true, clipboardData }));
    });
    await expect(otp).toHaveValue("001234");
    await expect(otp).toHaveAttribute("maxlength", "6");
    expect(await otp.evaluate(el => el.getBoundingClientRect().right <= innerWidth)).toBe(true);
    const selected = page.getByTestId("unified-states").getByRole("switch", { name: "Selected disabled switch", exact: true });
    await expect(selected).toBeDisabled();
    await expect(selected).toBeChecked();
    expect((await selected.boundingBox())!.width).toBe(36);
    expect((await selected.boundingBox())!.height).toBe(20);
    await expect(selected.locator("span")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 16, 0)");
    const today = page.getByTestId("button-calendar-day-2026-11-24");
    await today.scrollIntoViewIfNeeded();
    await expect(today).toHaveAttribute("aria-pressed", "true");
    await expect(today).toHaveClass(/is-today/);
    await expect(today).toHaveCSS("background-color", "rgb(37, 99, 235)");
    await expect(today).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(today).toHaveCSS("box-shadow", "rgb(255, 255, 255) 0px 0px 0px 2px inset, rgb(37, 99, 235) 0px 0px 0px 2px");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    expect(state.missing).toEqual([]);
    expect(state.writes).toEqual([]);
    await page.screenshot({ path: info.outputPath(`combined-states-${width}.png`) });
  });
}

for (const width of [320, 768, 1280]) {
  test(`dialogs retain exact geometry, independent scrolling and keyboard recovery at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 400 });
    await mount(page);
    const open = page.getByRole("button", { name: "Open default specimen", exact: true });
    await open.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    expect((await dialog.boundingBox())!.width).toBe(Math.min(560, width - 32));
    expect((await dialog.boundingBox())!.height).toBeLessThanOrEqual(352);
    await expect(dialog).toHaveCSS("border-radius", "12px");
    await expect(dialog.locator(".app-dialog-body")).toHaveCSS("padding-left", "20px");
    await expect(dialog.locator(".app-dialog-body")).toHaveCSS("overflow-y", "auto");
    await dialog.getByRole("textbox").first().focus();
    await page.keyboard.press("Tab");
    expect(await dialog.evaluate(el => el.contains(document.activeElement))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(open).toBeFocused();
    const openWide = page.getByRole("button", { name: "Open wide specimen", exact: true });
    await openWide.click();
    expect((await page.getByRole("dialog").boundingBox())!.width).toBe(Math.min(800, width - 48));
    await page.keyboard.press("Escape");
    await expect(openWide).toBeFocused();
    const openDrawer = page.getByRole("button", { name: "Open drawer", exact: true });
    await openDrawer.click();
    // Chromium can retain sub-pixel transform rounding (~0.00006px) after the
    // drawer entrance animation; keep a sub-hundredth-pixel geometry tolerance.
    expect((await page.getByRole("dialog").boundingBox())!.width).toBeCloseTo(width < 640 ? Math.min(width, 420) : 480, 2);
    await page.keyboard.press("Escape");
    await expect(openDrawer).toBeFocused();
  });
}
