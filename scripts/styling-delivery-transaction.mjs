import { dirname } from "node:path";
import { existsSync, mkdirSync, mkdtempSync, renameSync, rmSync } from "node:fs";

/** Generate/validate in isolation before replacing anything. No app imports. */
export function replaceDelivery(destination, generateAndValidate) {
  mkdirSync(dirname(destination), { recursive: true });
  const lock = `${destination}.lock`;
  mkdirSync(lock); // Refuse concurrent writers; never remove another writer's lock.
  let staging;
  try {
    staging = mkdtempSync(`${destination}.staging-`);
    generateAndValidate(staging);
    const previous = `${destination}.previous-${Date.now()}`;
    if (existsSync(destination)) renameSync(destination, previous);
    try {
      renameSync(staging, destination);
    } catch (error) {
      if (existsSync(previous)) renameSync(previous, destination);
      throw error;
    }
    return existsSync(previous) ? previous : null;
  } finally {
    if (staging && existsSync(staging)) rmSync(staging, { recursive: true });
    rmSync(lock, { recursive: true });
  }
}
