import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";

const root = new URL("../", import.meta.url);
const read = path => readFileSync(new URL(path, root), "utf8");
const source = read("artifacts/clinicflow/src/index.css");
const feedback = read("artifacts/clinicflow/src/compact-ui.css");
const declaration = (css, name) => {
  const matches = [...css.matchAll(new RegExp(`${name}\\s*:\\s*([^;{}]+)`, "g"))];
  assert.equal(matches.length, 1, `${name} must have one authoritative declaration`);
  return matches[0][1].trim().toUpperCase();
};
const resolved = (css, name, seen = new Set()) => {
  assert.ok(!seen.has(name), `Circular token ${name}`);
  seen.add(name);
  const value = declaration(css, name);
  const reference = value.match(/^VAR\((--[\w-]+)\)$/);
  if (!reference) return value;
  const target = reference[1].toLowerCase();
  return resolved(new RegExp(`${target}\\s*:`).test(css) ? css : source, target, seen);
};

test("written DigiQ foundation has one exact shared token source", () => {
  const tokens = {
    "--dq-blue": "#2563EB",
    "--dq-blue-strong": "#1D4ED8",
    "--dq-blue-pressed": "#1E40AF",
    "--dq-bg": "#F8FAFC",
    "--dq-surface": "#FFFFFF",
    "--surface-selected": "#E8EEFC",
    "--dq-primary-light": "#CBD5F7",
    "--ink": "#0F172A",
    "--soft": "#475569",
    "--text-muted": "#64748B",
    "--text-disabled": "#94A3B8",
    "--dq-error": "#EF4444",
    "--dq-destructive": "#DC2626",
    "--dq-destructive-hover": "#B91C1C",
    "--dq-destructive-pressed": "#991B1B",
    "--dq-control-boundary": "#64748B",
    "--type-page": "30PX",
    "--type-section": "24PX",
    "--type-card": "18PX",
    "--type-body": "14PX",
    "--type-label": "13PX",
    "--type-caption": "12PX",
    "--radius-control": "8PX",
    "--radius-card": "8PX",
    "--radius-dialog": "12PX",
    "--control-sm": "32PX",
    "--control-md": "40PX",
    "--control-lg": "44PX",
    "--sidebar-width": "240PX",
    "--sidebar-width-collapsed": "72PX",
    "--dq-topbar-height": "64PX",
    "--dq-dropdown-max-height": "280PX",
  };
  for (const [name, value] of Object.entries(tokens)) {
    assert.equal(declaration(source, name), value, name);
  }
});

test("feedback foregrounds, backgrounds, borders and icons use coordinated semantic values", () => {
  const families = {
    success: ["#166534", "#F0FDF4", "#BBF7D0", "#16A34A"],
    warning: ["#92400E", "#FFFBEB", "#FDE68A", "#D97706"],
    error: ["#B91C1C", "#FEF2F2", "#FECACA", "#DC2626"],
    info: ["#1E40AF", "#EFF6FF", "#BFDBFE", "#2563EB"],
    neutral: ["#334155", "#F8FAFC", "#E2E8F0", "#64748B"],
  };
  for (const [family, values] of Object.entries(families)) {
    for (const [i, suffix] of ["fg", "bg", "border", "icon"].entries()) {
      assert.equal(resolved(feedback, `--feedback-${family}-${suffix}`), values[i]);
    }
  }
});

function hslHex(value) {
  const [h, s, l] = value.match(/[\d.]+/g).map(Number);
  const sat = s / 100;
  const light = l / 100;
  const a = sat * Math.min(light, 1 - light);
  const channel = n => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
      .toString(16).padStart(2, "0");
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`.toUpperCase();
}

test("utility and legacy token formats resolve to the same actual RGB colours", () => {
  for (const [hsl, hex] of [
    ["--primary", "--dq-blue"],
    ["--ring", "--dq-blue"],
    ["--destructive", "--dq-destructive"],
    ["--background", "--dq-bg"],
    ["--foreground", "--ink"],
    ["--input", "--dq-control-boundary"],
    ["--accent", "--surface-selected"],
  ]) assert.equal(hslHex(declaration(source, hsl)), declaration(source, hex), hsl);
});

function luminance(hex) {
  const channels = hex.replace("#", "").match(/../g).map(c => parseInt(c, 16) / 255)
    .map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
  return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
}
function contrast(a, b) {
  const [high, low] = [luminance(a), luminance(b)].sort((a, b) => b - a);
  return (high + .05) / (low + .05);
}

test("bounded destructive and sole-identifier boundary corrections meet contrast targets", () => {
  for (const name of ["--dq-destructive", "--dq-destructive-hover", "--dq-destructive-pressed", "--dq-blue"]) {
    assert.ok(contrast("#FFFFFF", declaration(source, name)) >= 4.5, `${name} with white text`);
  }
  for (const surface of ["#FFFFFF", "#F8FAFC", "#F1F5F9"]) {
    assert.ok(contrast(declaration(source, "--dq-control-boundary"), surface) >= 3, surface);
  }
  for (const family of ["success", "warning", "error", "info", "neutral"]) {
    assert.ok(contrast(resolved(feedback, `--feedback-${family}-fg`), resolved(feedback, `--feedback-${family}-bg`)) >= 4.5, family);
  }
});

test("visual standardization does not change ticket exports or confirmation email content", () => {
  // These are intentionally frozen document owners, not application chrome.
  // Revise only with separately authorized email/print changes and new evidence.
  const documents = {
    "artifacts/clinicflow/src/components/tickets/ticket-model.ts": "ee717292dad8f9c32723115c46a20d087e42c730cf34e53591f16f3cc04221e6",
    "artifacts/clinicflow/src/components/tickets/ticket-pdf.ts": "1cb22f263d699ac2aa54d195739f3113b8c1af6fb2dc41dbc0f30b9753012e30",
    "artifacts/clinicflow/src/components/appointments/ticket-export.ts": "733dd6d58e452d9a8ca17e76fed8664f6ab88b9542d5bd9f76d2804ae0d10ce7",
    "artifacts/clinicflow/src/components/appointments/confirmation-email.ts": "6b7298eaf41bb9fec4ee747bfa8a3c31627536ddcdd3ef9d07c487ec86b992b5",
  };
  const hash = value => createHash("sha256").update(value).digest("hex");
  for (const [path, expected] of Object.entries(documents)) assert.equal(hash(read(path)), expected, path);
  const ticket = read("artifacts/clinicflow/src/components/tickets/VisitTicket.tsx");
  const html = ticket.slice(ticket.indexOf("export function ticketHtml("), ticket.indexOf("/** Patient-facing label"));
  assert.equal(hash(html), "ad1c755864c5588cab40df3a58a17ba2bd9b2762a09baf226dbb79ffa45a4f55", "self-contained ticket HTML");
});

test("actual verification input retains configurable length, leading zeroes and full-code paste", () => {
  const otp = read("artifacts/clinicflow/src/components/VerificationCodeInput.tsx");
  assert.match(otp, /autoComplete="one-time-code"/);
  assert.match(otp, /maxLength=\{length\}/);
  assert.match(otp, /inputMode="numeric"/);
  assert.match(otp, /onPaste=/);
  assert.match(otp, /normalizeVerificationCode\(e\.clipboardData\.getData\("text"\), length\)/);
  assert.doesNotMatch(otp, /parseInt|Number\(/);
});

test("browser stylesheet colours never use bare HSL compatibility channels", () => {
  const directory = new URL("artifacts/clinicflow/src/", root);
  const failures = [];
  for (const path of readdirSync(directory, { recursive: true }).filter(path => path.endsWith(".css"))) {
    const css = readFileSync(new URL(path, directory), "utf8");
    for (const match of css.matchAll(/var\(--(?:primary|muted|background|foreground|destructive|accent|border|input)(?:,|\))/g)) {
      const prefix = css.slice(0, match.index);
      const hslStart = Math.max(prefix.lastIndexOf("hsl("), prefix.lastIndexOf("hsla("));
      const pendingHsl = hslStart < 0 ? "" : prefix.slice(hslStart);
      const balance = [...pendingHsl].reduce((n, char) => n + (char === "(" ? 1 : char === ")" ? -1 : 0), 0);
      if (balance <= 0) {
        failures.push(`${path}: ${match[0]}`);
      }
    }
  }
  assert.deepEqual(failures, [], "HSL channels must be wrapped in hsl(), or replaced with a hex-token alias");
  assert.match(source, /\.badge\.inConsultation\{background:var\(--feedback-info-bg\)/);
});
