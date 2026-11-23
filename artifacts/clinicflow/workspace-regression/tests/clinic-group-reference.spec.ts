import { test, expect, chromium, type Page, type Route } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

// Add Clinic Group reference (task 444 part A). Fictional, fully intercepted
// contracts only: no request reaches a running API; the one POST is fulfilled locally.
const OUT = resolve("generated-artifacts/clinic-group-reference");
mkdirSync(OUT, { recursive: true });
const PHASE = process.env.CLINIC_REF_PHASE || "after";
const shot = (page: Page, name: string) => page.screenshot({ path: `${OUT}/${PHASE}-${name}.png` });

const admins = [
  { id: "adm-1", fullName: "Fictional Owner Avani Rao", role: "clinicAdmin", status: "active", email: "avani@example.invalid" },
  { id: "adm-2", fullName: "Fictional Owner Kabir Shetty With An Intentionally Long Display Name", role: "clinicAdmin", status: "active", email: "kabir@example.invalid" },
];
const listing = (items: unknown[]) => ({ items, total: items.length, page: 1, pageSize: 20 });

async function fixture(page: Page, opts: { users?: "ok" | "slow" | "fail"; post?: "ok" | "fail"; role?: string } = {}) {
  const role = opts.role || "superAdmin";
  await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//, r => r.abort());
  const state = { posts: [] as any[], unexpectedWrites: [] as string[] };
  await page.route("**/api/**", async (route: Route) => {
    const req = route.request(), url = new URL(req.url()), p = url.pathname, m = req.method();
    if (p === "/api/clinics" && m === "POST") {
      state.posts.push(req.postDataJSON());
      if (opts.post === "fail") return route.fulfill({ status: 422, json: { message: "Fictional validation failure: slug already used" } });
      await new Promise(r => setTimeout(r, 600));
      return route.fulfill({ json: { id: "new-clinic", ...req.postDataJSON() } });
    }
    if (m !== "GET") { state.unexpectedWrites.push(`${m} ${p}`); return route.abort(); }
    let json: unknown = listing([]);
    if (p === "/api/auth/csrf") json = { csrfToken: "fixture" };
    else if (p === "/api/auth/status") json = { authenticated: true, role };
    else if (p === "/api/me") json = { user: { id: "fixture-admin", role, fullName: "Fictional Role User" }, doctorId: role === "doctor" ? "doc-1" : null };
    else if (p === "/api/settings") json = { timezone: "Asia/Kolkata" };
    else if (p === "/api/public/registration-options") json = {
      categories: [{ id: "cat-1", name: "Fictional Hospital" }],
      specialities: [
        { id: "speciality-1", name: "Fictional Comprehensive Cardiovascular Medicine" },
        { id: "speciality-2", name: "Fictional Orthopaedics and Rehabilitation" },
      ],
    };
    else if (p === "/api/public/website-config") json = { publicOrigin: "https://clinic.example.invalid" };
    else if (p === "/api/geography" || p === "/api/public/geography") json = { items: [] };
    else if (p === "/api/clinics") json = listing([{ id: "clinic-1", name: "Fictional Harbour Clinic Group", code: "CF-1", city: "Pune", phone: "+919876543210", status: "active", adminId: "adm-1" }]);
    else if (p === "/api/users") {
      if (opts.users === "fail") return route.fulfill({ status: 503, json: { message: "Fictional lookup outage" } });
      if (opts.users === "slow") await new Promise(r => setTimeout(r, 4000));
      const s = (url.searchParams.get("search") || "").toLowerCase();
      json = listing(admins.filter(a => !s || a.fullName.toLowerCase().includes(s)));
    }
    await route.fulfill({ json });
  });
  return state;
}

/** Country code readable on one line; clear and open targets do not overlap; real tap opens the list. */
async function phoneUsable(page: Page, scope: ReturnType<Page["locator"]>) {
  const phone = scope.locator(".phone-input").first();
  await phone.scrollIntoViewIfNeeded();
  const control = phone.locator(".searchable-select-control").first();
  const cb = (await control.boundingBox())!;
  expect(cb.height).toBeLessThanOrEqual(48);
  const value = control.locator("span[id$='-value']").first();
  const vb = (await value.boundingBox())!;
  expect(vb.height).toBeLessThan(28);
  const clear = control.locator("button.searchable-select-clear");
  if (await clear.count()) {
    const xb = (await clear.boundingBox())!;
    expect(vb.x + vb.width).toBeLessThanOrEqual(xb.x + 1);
  }
  const national = phone.locator("input").last();
  expect((await national.boundingBox())!.width).toBeGreaterThanOrEqual(120);
  // Footer remains topmost at its own centre (no control layer paints over it).
  const save = page.getByTestId("button-save");
  const sb = (await save.boundingBox())!;
  expect(await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest("[data-testid=button-save]"), [sb.x + sb.width / 2, sb.y + sb.height / 2])).toBe(true);
  await page.mouse.click(vb.x + 4, vb.y + vb.height / 2);
  await expect(page.getByRole("listbox").or(page.locator(".dq-popover[data-state=open]")).first()).toBeVisible();
  await page.keyboard.press("Escape");
}

async function openAdd(page: Page) {
  await page.goto("/?mode=resource&resource=clinics", { waitUntil: "domcontentloaded" });
  await page.getByTestId("button-add-clinics").click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Add Clinic Group");
  return dialog;
}

test("baseline/after: Add Clinic Group modal at reference size", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 683 });
  await fixture(page);
  const dialog = await openAdd(page);
  await page.waitForTimeout(400);
  await shot(page, "desktop-1024x683");
  await page.setViewportSize({ width: 1440, height: 900 });
  await shot(page, "desktop-1440x900");
  await dialog.locator(".app-dialog-body").evaluate(e => e.scrollTo(0, e.scrollHeight));
  await shot(page, "desktop-1440x900-scrolled");
  // Field inventory: every existing clinic field remains reachable.
  for (const id of ["input-name", "input-slug", "input-email", "input-description", "input-referralCode"])
    await expect(dialog.getByTestId(id)).toHaveCount(1);
});

test.describe("reference presentation", () => {
  test.skip(PHASE === "before" && !process.env.FORCE, "after-only assertions");

  test("five sections in reference order with truthful ownership wording", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await fixture(page);
    const dialog = await openAdd(page);
    const sections = await dialog.locator(".editor-group:not([hidden]) .editor-section").allInnerTexts();
    expect(sections.map(s => s.trim())).toEqual(["Clinic Details", "Classification", "Address", "Assignment and Scope", "Status"]);
    await expect(dialog.locator("[data-editor-kind=clinic]")).toHaveCount(1);
    await expect(dialog).not.toContainText("Which clinics and locations this applies to");
    const assign = await dialog.locator("section[data-editor-group=assignment-and-scope]").boundingBox();
    const status = await dialog.locator("section[data-editor-group=status]").boundingBox();
    expect(Math.abs(assign!.y - status!.y)).toBeLessThan(2); // side by side
    const phone = (await dialog.locator("[data-field-width=phone]").boundingBox())!, email = (await dialog.locator("[data-field-width=email]").boundingBox())!;
    expect(Math.abs(phone.y - email.y)).toBeLessThan(2); // paired, as in the reference
    const area = (await dialog.locator("[data-field-width=area]").boundingBox())!, ref = (await dialog.locator("[data-field-width=referralCode]").boundingBox())!;
    expect(Math.abs(area.y - ref.y)).toBeLessThan(2);
    await expect(dialog.locator("section[data-editor-group=address]").getByTestId("input-referralCode")).toHaveCount(1);
    await expect(dialog.locator("section[data-editor-group=clinic-details]").getByTestId("input-description")).toHaveCount(1);
    const cat = (await dialog.locator("[data-testid=clinic-metadata-fields]>.searchable-select-field").boundingBox())!;
    const spec = (await dialog.locator("[data-testid=clinic-metadata-fields]>.searchable-multi-select-field").boundingBox())!;
    expect(Math.abs(cat.y - spec.y)).toBeLessThan(2);
    expect(spec.x).toBeGreaterThan(cat.x + cat.width);
    expect(status!.x).toBeGreaterThan(assign!.x + assign!.width - 1);
    // Footer at the bottom right, Cancel then primary.
    const actions = dialog.locator(".form-actions button");
    await expect(actions.last()).toHaveText(/Add Clinic Group/);
    const box = await dialog.boundingBox();
    expect(box!.width).toBeLessThanOrEqual(900);
    expect(box!.width).toBeGreaterThanOrEqual(760);
    // Pale-blue section strip uses the existing primary token, not a second theme.
    const head = dialog.locator(".editor-group-head").first();
    expect(await head.evaluate(e => getComputedStyle(e).backgroundColor)).toBe("rgb(227, 237, 252)");
    expect(await dialog.locator(".editor-group").first().evaluate(e => getComputedStyle(e).borderTopColor)).toBe("rgb(207, 219, 237)");
    expect(await dialog.getByTestId("input-name").evaluate(e => getComputedStyle(e).borderTopLeftRadius)).toBe("9px");
    expect(await dialog.evaluate(e => getComputedStyle(e).borderTopLeftRadius)).toBe("12px");
    expect(await dialog.getByTestId("button-save").evaluate(e => getComputedStyle(e).backgroundColor)).toBe("rgb(21, 87, 189)");
    expect(await dialog.evaluate(e => getComputedStyle(e).getPropertyValue("--dq-blue-strong").trim())).toBe("#10499F");
    await dialog.getByTestId("input-name").focus();
    expect(await dialog.getByTestId("input-name").evaluate(e => getComputedStyle(e).getPropertyValue("--ring").trim())).toBe("215.38 70.91% 56.86%");
    await expect.poll(() => dialog.getByTestId("input-name").evaluate(e => getComputedStyle(e).outlineColor)).toBe("rgb(67, 131, 223)");
    expect(await dialog.locator(".editor-group-head .editor-section").first().evaluate(e => getComputedStyle(e).color)).toBe("rgb(20, 41, 75)");
  });

  for (const [name, w, h] of [["laptop-short-1366x640", 1366, 640], ["tablet-768x1024", 768, 1024], ["mobile-390x844", 390, 844]] as const)
    test(`responsive ${name}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await fixture(page);
      const dialog = await openAdd(page);
      await page.waitForTimeout(300);
      await shot(page, name);
      const box = (await dialog.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(-1);
      expect(box.x + box.width).toBeLessThanOrEqual(w + 1);
      expect(box.y + box.height).toBeLessThanOrEqual(h + 1);
      const submit = dialog.getByRole("button", { name: /Add Clinic Group/ });
      await submit.scrollIntoViewIfNeeded();
      const sb = (await submit.boundingBox())!;
      expect(sb.y + sb.height).toBeLessThanOrEqual(h + 1);
      if (w < 768) {
        expect(sb.height).toBeGreaterThanOrEqual(44); // max-width:767px touch family
        expect((await dialog.getByRole("button", { name: /^Cancel/ }).boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const a = await dialog.locator("section[data-editor-group=assignment-and-scope]").boundingBox();
        const s = await dialog.locator("section[data-editor-group=status]").boundingBox();
        expect(s!.y).toBeGreaterThan(a!.y + a!.height - 1); // stacked
        await phoneUsable(page, dialog);
      }
      // No child wider than the dialog.
      const overflow = await dialog.evaluate(d => { const r = d.getBoundingClientRect(); return [...d.querySelectorAll("input,button,.editor-group")].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.right > r.right + 1 || b.left < r.left - 1); }).length; });
      expect(overflow).toBe(0);
    });

  test.describe("native zoom", () => {
  test("native Chromium 200% tab zoom (chrome.tabs.setZoom), 1366x768 window", async () => {
    // Same mechanism as qr-validation.spec: a real tab zoom, not deviceScaleFactor or CSS zoom.
    const extension = resolve("generated-artifacts/clinic-group-reference/zoom-extension");
    mkdirSync(extension, { recursive: true });
    writeFileSync(`${extension}/manifest.json`, JSON.stringify({ manifest_version: 3, name: "zoom evidence", version: "1.0", permissions: ["tabs"], background: { service_worker: "worker.js" } }));
    writeFileSync(`${extension}/worker.js`, "chrome.runtime.onInstalled.addListener(()=>{});");
    test.skip(!process.env.CLINIC_NATIVE_ZOOM, "run via workspace-regression/clinic-group-zoom.config.ts");
    const context = await chromium.launchPersistentContext("", { executablePath: "/repl/tools/bin/chromium", headless: true, viewport: null, baseURL: "http://127.0.0.1:43720",
      ignoreDefaultArgs: ["--disable-extensions"], args: ["--no-sandbox", "--window-size=1366,768", `--disable-extensions-except=${extension}`, `--load-extension=${extension}`] });
    try {
      const worker = context.serviceWorkers()[0] || await context.waitForEvent("serviceworker");
      const page = context.pages()[0] || await context.newPage();
      await fixture(page);
      const dialog = await openAdd(page);
      const ratio = await page.evaluate(() => devicePixelRatio);
      const zoom = await worker.evaluate(async () => { const c = (globalThis as any).chrome; const tabs = await c.tabs.query({}); const tab = tabs.find((t: any) => t.url?.startsWith("http://127.0.0.1:43720")); await c.tabs.setZoom(tab.id, 2); return c.tabs.getZoom(tab.id); });
      expect(zoom).toBe(2);
      await expect.poll(() => page.evaluate(() => devicePixelRatio)).toBe(ratio * 2);
      const size = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }));
      await expect.poll(async () => (await dialog.boundingBox())!.width).toBeLessThanOrEqual(size.width);
      await expect.poll(async () => (await dialog.boundingBox())!.height).toBeLessThanOrEqual(size.height);
      const cdp = await context.newCDPSession(page);
      const capture = async (suffix: string) => {
        const image = await cdp.send("Page.captureScreenshot", { format: "png", fromSurface: false });
        writeFileSync(`${OUT}/${PHASE}-native-zoom200-1366x768${suffix}.png`, Buffer.from(image.data, "base64"));
      };
      await capture("");
      const submit = dialog.getByTestId("button-save");
      await expect(submit).toBeInViewport();
      await dialog.getByTestId("input-description").scrollIntoViewIfNeeded();
      const sb = (await submit.boundingBox())!, inp = (await dialog.getByTestId("input-description").boundingBox())!;
      expect(inp.y + inp.height <= sb.y + 1).toBeTruthy();
      const header = (await dialog.locator(".app-dialog-header").boundingBox())!;
      expect(inp.y).toBeGreaterThanOrEqual(header.y + header.height - 1);
      await capture("-focused");
      writeFileSync(`${OUT}/native-zoom-geometry.json`, JSON.stringify({zoom, ratioBefore:ratio, ratioAfter:await page.evaluate(()=>devicePixelRatio),viewport:size,header,description:inp,save:sb},null,2));
      test.info().annotations.push({ type: "native-zoom-viewport", description: JSON.stringify(size) });
    } finally { await context.close(); }
  });
  });

  test("owner dropdown: loading, search, results, empty, keyboard select, Escape and focus return", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 683 });
    await fixture(page);
    const dialog = await openAdd(page);
    const trigger = dialog.locator("#input-adminId");
    await trigger.scrollIntoViewIfNeeded();
    await trigger.focus();
    await page.keyboard.press("Enter");
    const list = page.getByRole("listbox");
    await expect(list).toBeVisible();
    await expect(page.getByRole("option", { name: /Avani Rao/ })).toBeVisible();
    await shot(page, "dropdown-open");
    const pop = page.locator(".dq-popover[data-state=open]");
    await expect(pop).toHaveAttribute("data-ui-variant", "clinic-reference");
    const tokens = await pop.evaluate(e => { const c = getComputedStyle(e); return { blue: c.getPropertyValue("--dq-blue").trim(), border: c.borderTopColor, radius: c.getPropertyValue("--radius-control").trim() }; });
    expect(tokens).toEqual({ blue: "#1557BD", border: "rgb(207, 219, 237)", radius: "9px" });
    const opt = page.getByRole("option").first();
    await opt.hover();
    const st = await pop.evaluate(e => { const c = getComputedStyle(e); return ["--dq-blue-strong", "--ring", "--surface-hover", "--ink", "--soft"].map(k => c.getPropertyValue(k).trim()); });
    expect(st).toEqual(["#10499F", "215.38 70.91% 56.86%", "#E7F0FF", "#14294B", "#536783"]);
    const optBg = await opt.evaluate(e => getComputedStyle(e).backgroundColor);
    test.info().annotations.push({ type: "hovered-option-bg", description: optBg });
    const lb = (await list.boundingBox())!;
    expect(lb.y + lb.height).toBeLessThanOrEqual(683 + 1);
    await page.keyboard.type("zzzz-none");
    await expect(page.getByText(/No /i).first()).toBeVisible();
    await shot(page, "dropdown-empty");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeVisible(); // Escape closes the menu, not the modal
    await expect(trigger).toBeFocused(); // focus returned to the trigger
    await page.keyboard.press("Enter");
    // Closing without choosing preserves the current search. Clear it explicitly,
    // then wait for the remote result before testing keyboard selection.
    await pop.getByRole("combobox").fill("");
    await expect(page.getByRole("option", {name:/Avani Rao/})).toBeVisible();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(dialog.locator("section[data-editor-group=assignment-and-scope]")).toContainText(/Fictional Owner/);
    await shot(page, "dropdown-selected");
  });

  test("owner dropdown load failure offers retry", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 683 });
    await fixture(page, { users: "fail" });
    const dialog = await openAdd(page);
    await dialog.locator("#input-adminId").scrollIntoViewIfNeeded();
    await dialog.locator("#input-adminId").focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText(/unable|retry|try again/i).first()).toBeVisible();
    await shot(page, "dropdown-error");
  });

  test("owner loading resolves and a long saved selection stays readable", async ({ page }) => {
    await fixture(page, {users:"slow"});
    const dialog = await openAdd(page);
    const trigger = dialog.locator("#input-adminId");
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();
    await expect(page.getByText(/^(Loading|Searching)…$/)).toBeVisible();
    await shot(page,"dropdown-loading");
    await page.getByRole("option",{name:/Kabir Shetty/}).click();
    await expect(trigger).toHaveAttribute("aria-label",/Kabir Shetty/);
    const value = dialog.locator('section[data-editor-group=assignment-and-scope] span[id$="-value"]');
    await expect(value).toContainText("Intentionally Long Display Name");
    await shot(page,"dropdown-long-selected");
  });

  test("classification long chips grow and remain removable on a phone", async ({ page }) => {
    await page.setViewportSize({width:390,height:844});
    await fixture(page);
    const dialog = await openAdd(page);
    const metadata = dialog.getByTestId("clinic-metadata-fields");
    const picker = metadata.getByRole("button",{name:"Specialities (optional)",exact:true});
    await picker.scrollIntoViewIfNeeded();
    await picker.click();
    await page.getByRole("option",{name:"Fictional Comprehensive Cardiovascular Medicine",exact:true}).click();
    await page.getByRole("option",{name:"Fictional Orthopaedics and Rehabilitation",exact:true}).click();
    await page.keyboard.press("Escape");
    const control = metadata.locator(".searchable-multi-select-control");
    await control.scrollIntoViewIfNeeded();
    await expect(metadata.locator(".searchable-select-chip")).toHaveCount(2);
    const bounds = await control.evaluate(e => {
      const outer=e.getBoundingClientRect();
      return [...e.querySelectorAll(".searchable-select-chip")].every(chip=>{
        const r=chip.getBoundingClientRect();
        return r.left>=outer.left&&r.right<=outer.right&&r.top>=outer.top&&r.bottom<=outer.bottom;
      });
    });
    expect(bounds).toBe(true);
    await shot(page,"mobile-long-chips");
    await metadata.getByRole("button",{name:"Remove Fictional Orthopaedics and Rehabilitation",exact:true}).click();
    await expect(metadata.locator(".searchable-select-chip")).toHaveCount(1);
    await expect(dialog.getByTestId("button-save")).toBeInViewport();
  });

  test("invalid submit, dirty discard, busy and success with real payload", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 683 });
    const state = await fixture(page);
    const dialog = await openAdd(page);
    const save = dialog.getByTestId("button-save");
    await save.click();
    await expect(dialog.locator("[aria-invalid=true]").first()).toBeVisible();
    expect(state.posts).toHaveLength(0);
    await shot(page, "invalid");
    await dialog.getByTestId("input-name").fill("Fictional Lakeside Clinic Group With A Deliberately Long Display Name");
    await dialog.getByTestId("button-dialog-close").click();
    await expect(page.getByTestId("discard-confirm")).toBeVisible();
    await shot(page, "dirty-discard");
    await page.getByTestId("button-keep-editing").click();
    await dialog.getByTestId("input-description").fill("Fictional description retained in Clinic Details.");
    await dialog.locator("#input-address").fill("12 Fictional Lane");
    await save.click();
    await expect(page.getByRole("dialog")).toHaveAttribute("aria-busy", "true");
    await expect(save).toBeDisabled();
    await shot(page, "busy");
    await expect(page.getByRole("dialog")).toHaveCount(0, { timeout: 8000 });
    expect(state.posts).toHaveLength(1);
    expect(state.posts[0]).toMatchObject({ name: "Fictional Lakeside Clinic Group With A Deliberately Long Display Name", description: "Fictional description retained in Clinic Details.", address: "12 Fictional Lane" });
    expect(state.posts[0].status ?? "active").toBe("active"); // default Active is omitted by the existing empty-field contract
    expect(state.unexpectedWrites).toEqual([]);
    await shot(page, "success");
  });

  test("server error keeps the dialog, values and shows the existing error notice", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 683 });
    const state = await fixture(page, { post: "fail" });
    const dialog = await openAdd(page);
    await dialog.getByTestId("input-name").fill("Fictional Error Clinic");
    await dialog.locator("#input-address").fill("1 Fictional Road");
    await dialog.getByTestId("button-save").click();
    await expect(dialog.getByTestId("status-error")).toBeVisible();
    expect(state.posts).toHaveLength(1);
    await expect(dialog.getByTestId("input-name")).toHaveValue("Fictional Error Clinic");
    await expect(dialog.getByTestId("status-error")).toHaveAttribute("role", /alert|status/);
    await shot(page, "server-error");
  });
});

// Shared consumers of the same Editor/AppDialog/section owners: must be unchanged.
for (const [resource, w, h] of [["branches", 1366, 768], ["patients", 1366, 768], ["users", 390, 844]] as const)
  test(`shared consumer ${resource} ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await fixture(page);
    await page.goto(`/?mode=resource&resource=${resource}`, { waitUntil: "domcontentloaded" });
    await page.getByTestId(`button-add-${resource}`).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await page.waitForTimeout(400);
    await shot(page, `consumer-${resource}-${w}x${h}`);
    if (resource === "users") await phoneUsable(page, dialog);
    await expect(dialog.locator("[data-editor-kind=clinic]")).toHaveCount(0);
    // Root tokens untouched outside the clinic dialog.
    expect(await dialog.evaluate(e => getComputedStyle(e).getPropertyValue("--dq-blue").trim().toLowerCase())).toBe("#1552b0");
    const strip = await dialog.locator(".editor-group-head").first().evaluate(e => getComputedStyle(e).backgroundColor).catch(() => "none");
    test.info().annotations.push({ type: "section-head-bg", description: strip });
  });

// Create stays Super Admin only (ResourcePage config); fictional other roles get no entry point.
for (const role of ["clinicAdmin", "doctor"])
  test(`role ${role}: no Add Clinic Group entry and no owner selector`, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await fixture(page, { role });
    await page.goto(`/?mode=resource&resource=clinics&fixtureRole=${role}`, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".workspace, main").first()).toBeVisible();
    await page.waitForTimeout(800);
    await expect(page.getByTestId("button-add-clinics")).toHaveCount(0);
    await expect(page.locator("#input-adminId")).toHaveCount(0);
    await shot(page, `role-${role}`);
  });
