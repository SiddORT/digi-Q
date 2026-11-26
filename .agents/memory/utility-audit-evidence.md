---
name: Utility audit evidence
description: Avoid false missing/present findings when comparing generated utility CSS with source candidates.
---

Compare decoded class tokens inside the generated utilities layer, both before
CSS extraction and in the final asset; do not use whole serialized selectors or
all authored CSS as the emission oracle.

**Why:** Nested group/peer selectors can serialize differently between individual
candidate compilation and the complete sheet. Authored rules can also use the
same class name, falsely suggesting a generated utility exists.

**How to apply:** Keep scan ownership lexical rather than claiming every source
occurrence is a mounted class producer. Report fixture exposure separately from
fixture-exclusive output, and distinguish runtime CSS-variable values from
runtime-assembled utility names.
