# Snapshot verification

Snapshot: clinicflow-styling-4a6b31ec07f7ba90

- 51/51 discovered first-party CSS files exported byte-for-byte; no selectors/declarations pruned.
- 4062 CSS rule records, 6830 JSX markup records, 2 embedded CSS blocks.
- 253 files have sanitized presentation excerpts; original source hashes retained.
- 1743 application/shared source files compared: **zero changed**.
- Export hashes and conservative secret-pattern scan passed. No live data or environment values accessed.
- The packaging gate verifies CRC, fresh extraction, every delivered file checksum, manifest/discovery coverage, internal bundle references and current source hashes. See DELIVERY-VERIFICATION.json beside the ZIP.
- Rendered checks: **not performed**. This is a read-only source export, not an application release or a claim of cross-role state coverage.
- Scope/exclusions/dynamic limits: manifest.json. Full discovery reconciliation: indexes/source-discovery.json.

## Independently extracted delivery evidence

Upload **clinicflow-complete-styling.zip**, not this documentation directory.

```json
{
  "files": 353,
  "counts": {
    "context": 258,
    "indexes": 15,
    "reference": 1,
    "sources": 58,
    "supporting-third-party": 8
  },
  "manifestEntries": 330,
  "firstPartyCss": 51,
  "contextSources": 253,
  "internalReferencesChecked": 130,
  "snapshotId": "clinicflow-styling-4a6b31ec07f7ba90",
  "createdAt": "2026-11-24T12:08:46.186Z",
  "sourceCommit": "c82243b43ab0e2b1898eba7b2ddb68d4bb4a7e78",
  "sha256": "49739980766121812fe7ca4acc092f15931422c626e146e05c96d0e6541045ba",
  "bytes": 1425276,
  "crc": "passed",
  "freshExtraction": true,
  "everyEntryMatchesSnapshot": true,
  "sourceFreshnessChecked": true,
  "archive": "clinicflow-complete-styling.zip",
  "extractedDirectory": "extracted/clinicflow-styling"
}
```

## Focused regression evidence

- `node --test scripts/styling-export-context.test.mjs scripts/styling-delivery-transaction.test.mjs`: 11 passed.
- `python3 -B scripts/styling-delivery.test.py`: 14 passed.
- Rejected documentation-only archives, missing directories/indexes/manifest entries, discovery gaps, stale source, corrupted content, broken links, archive/snapshot divergence and unsafe archive paths.
- Generation-failure and concurrent-writer checks preserved the previous delivery; successful replacement retained it without mixing content.
- A separate `python3 -B scripts/styling-delivery.py verify generated-artifacts/clinicflow-styling/clinicflow-complete-styling.zip --workspace .` passed after publication to the Library.
- `git diff --check` passed. No tracked application/shared source changes were introduced.
