---
name: Audit report durability
description: Preserve reviewable audit evidence outside ignored local-only directories.
---

When an audit must be delivered under `.local`, also preserve its release-verification
evidence in a normally tracked documentation report.

For source-export handoffs, distinguish tracked guide folders from ignored
standalone deliveries, and deliver the archive itself with a separately recorded
hash. Verify a fresh archive extraction rather than only the generating folder.

**Why:** A styling reviewer reported receiving only Markdown guides even though
the workspace archive was complete. The historical upload was unavailable, so
the cause could not be established; healthy local packaging alone did not prove
the reviewer received the intended artifact.

**Why:** Completion commits omitted the ignored `.local` report even after forced
staging, leaving the reviewer without the actual observations and limitations.

**How to apply:** Keep the requested local deliverable, but confirm that a tracked
documentation companion containing the substantive evidence appears in the
completion diff. Do not infer durability from a successful forced staging command.
