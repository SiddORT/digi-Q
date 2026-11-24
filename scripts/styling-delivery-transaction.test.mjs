import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { replaceDelivery } from "./styling-delivery-transaction.mjs";

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "styling-transaction-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const target = join(root, "delivery");
  mkdirSync(target);
  writeFileSync(join(target, "valid.zip"), "previous valid delivery");
  return { root, target };
}

test("failed generation or packaging validation preserves the previous delivery", t => {
  const { root, target } = fixture(t);
  assert.throws(() => replaceDelivery(target, stage => {
    writeFileSync(join(stage, "partial.md"), "incomplete");
    throw Error("verification rejected incomplete package");
  }), /verification rejected/);
  assert.equal(readFileSync(join(target, "valid.zip"), "utf8"), "previous valid delivery");
  assert.deepEqual(readdirSync(root), ["delivery"]);
});

test("successful generation retains the previous delivery without mixing it into the new one", t => {
  const { target } = fixture(t);
  const previous = replaceDelivery(target, stage => writeFileSync(join(stage, "new.zip"), "verified new delivery"));
  assert.equal(readFileSync(join(previous, "valid.zip"), "utf8"), "previous valid delivery");
  assert.deepEqual(readdirSync(target), ["new.zip"]);
  assert.equal(existsSync(`${target}.lock`), false);
});

test("a concurrent writer is refused without removing its lock", t => {
  const { target } = fixture(t);
  mkdirSync(`${target}.lock`);
  assert.throws(() => replaceDelivery(target, () => assert.fail("must not generate")), /EEXIST/);
  assert.ok(existsSync(`${target}.lock`));
  assert.equal(readFileSync(join(target, "valid.zip"), "utf8"), "previous valid delivery");
});
