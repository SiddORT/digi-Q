"""Focused packaging regressions; synthetic, non-sensitive files only."""
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
import zipfile

spec = importlib.util.spec_from_file_location("delivery", Path(__file__).with_name("styling-delivery.py"))
delivery = importlib.util.module_from_spec(spec)
spec.loader.exec_module(delivery)


class PackagingTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.base = Path(self.temp.name)
        self.root = self.base / "snapshot"
        self.workspace = self.base / "workspace"
        self.workspace.mkdir()
        for name in delivery.REQUIRED:
            self.put(name, "[]" if name.endswith(".json") else "# Fixture\n")
        sources = []
        for original, exported, kind, content in [
            ("a.css", "sources/a.css", "verbatim-css", "a {color:red}"),
            ("b.tsx", "context/b.tsx.md", "sanitized-presentation-excerpts", '<div className="x">'),
            ("vendor.css", "supporting-third-party/vendor.css", "third-party-supporting-input", "* {margin:0}"),
        ]:
            self.put(exported, content)
            (self.workspace / original).write_text(content)
            sources.append({"path": original, "exportedPath": exported, "kind": kind,
                            "sourceSha256": delivery.digest(content.encode()),
                            "exportedSha256": delivery.digest(content.encode()), "bytes": len(content)})
        self.put("manifest.json", json.dumps({"sources": sources, "snapshotId": "fixture",
                 "createdAt": "2026-11-24T00:00:00Z", "sourceCommit": "fixture"}))
        self.put("indexes/source-discovery.json", json.dumps({
            "scannedSourceCandidates": ["b.tsx"], "discoveredCss": ["a.css"],
            "presentationContextSources": ["b.tsx"],
            "exportedSourceInventory": [{k: s[k] for k in ("path", "exportedPath", "kind")} for s in sources]}))
        self.seal()

    def put(self, name, text):
        p = self.root / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text)

    def seal(self):
        self.put("CHECKSUMS.json", json.dumps({p: delivery.digest(b) for p, b in
                 delivery.files_at(self.root).items() if p != "CHECKSUMS.json"}))

    def archive(self):
        archive = self.base / "test.zip"
        with zipfile.ZipFile(archive, "w") as z:
            for name in delivery.files_at(self.root):
                z.write(self.root / name, delivery.PREFIX + name)
        return archive

    def verify(self):
        return delivery.verify_archive(self.archive(), self.workspace, self.root)

    def test_complete_archive_freshly_extracts(self):
        result = self.verify()
        self.assertTrue(result["freshExtraction"])
        self.assertTrue(result["sourceFreshnessChecked"])
        self.assertEqual(result["counts"]["indexes"], 15)

    def test_docs_only_archive_is_rejected(self):
        archive = self.base / "docs.zip"
        with zipfile.ZipFile(archive, "w") as z:
            for name in ["README.md", "CASCADE.md", "CONTROL-STATES.md", "DELIVERY.md",
                         "HANDOFF.md", "SECTIONS.md", "VERIFICATION.md"]:
                z.writestr(delivery.PREFIX + name, "documentation only")
        with self.assertRaisesRegex(ValueError, "Missing required"):
            delivery.verify_archive(archive)

    def test_missing_required_directory_is_rejected_even_if_resealed(self):
        (self.root / "context/b.tsx.md").unlink()
        self.seal()
        with self.assertRaisesRegex(ValueError, "Missing required directory"):
            self.verify()

    def test_missing_manifest_entry_is_rejected_even_if_resealed(self):
        manifest = json.loads((self.root / "manifest.json").read_text())
        manifest["sources"].pop()
        self.put("manifest.json", json.dumps(manifest))
        self.seal()
        with self.assertRaisesRegex(ValueError, "Manifest/exported source set mismatch"):
            self.verify()

    def test_discovered_but_unexported_css_is_rejected(self):
        discovery = json.loads((self.root / "indexes/source-discovery.json").read_text())
        discovery["discoveredCss"].append("missing.css")
        self.put("indexes/source-discovery.json", json.dumps(discovery))
        self.seal()
        with self.assertRaisesRegex(ValueError, "CSS discovery/export mismatch"):
            self.verify()

    def test_stale_original_source_is_rejected(self):
        (self.workspace / "a.css").write_text("a {color:blue}")
        with self.assertRaisesRegex(ValueError, "Stale source"):
            self.verify()

    def test_corrupt_content_is_rejected(self):
        self.put("indexes/states.json", '{"corrupt":true}')
        with self.assertRaisesRegex(ValueError, "checksum inventory mismatch"):
            self.verify()

    def test_manifest_hash_is_checked_independently(self):
        self.put("sources/a.css", "corrupted")
        self.seal()
        with self.assertRaisesRegex(ValueError, "Corrupt exported content"):
            self.verify()

    def test_broken_internal_reference_is_rejected(self):
        self.put("README.md", "See `indexes/missing.json`.")
        self.seal()
        with self.assertRaisesRegex(ValueError, "Broken internal reference"):
            self.verify()

    def test_broken_root_guide_reference_is_rejected(self):
        self.put("README.md", "See `MISSING.md`.")
        self.seal()
        with self.assertRaisesRegex(ValueError, "Broken internal reference"):
            self.verify()

    def test_packaging_retains_independently_extracted_directory(self):
        report = delivery.package(self.base, self.workspace)
        self.assertEqual(report["extractedDirectory"], "extracted/clinicflow-styling")
        self.assertEqual(delivery.files_at(self.base / report["extractedDirectory"]),
                         delivery.files_at(self.root))

    def test_archive_cannot_differ_from_snapshot(self):
        archive = self.archive()
        self.put("README.md", "changed after packaging")
        with self.assertRaisesRegex(ValueError, "Archive/snapshot content mismatch"):
            delivery.verify_archive(archive, snapshot=self.root)

    def test_unsafe_archive_paths_are_rejected(self):
        archive = self.base / "unsafe.zip"
        with zipfile.ZipFile(archive, "w") as z:
            z.writestr(delivery.PREFIX + "../outside", "unsafe")
        with self.assertRaisesRegex(ValueError, "Unsafe archive entry"):
            delivery.verify_archive(archive)

    def test_missing_index_is_rejected_even_if_resealed(self):
        (self.root / "indexes/selectors.json").unlink()
        self.seal()
        with self.assertRaisesRegex(ValueError, "Missing required file"):
            self.verify()


if __name__ == "__main__":
    unittest.main()
