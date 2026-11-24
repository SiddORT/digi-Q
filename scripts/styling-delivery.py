"""Package and independently verify the source-only styling handoff. Stdlib only."""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path, PurePosixPath
import re
import shutil
import stat
import tempfile
import zipfile

PREFIX = "clinicflow-styling/"
DIRECTORIES = ("sources", "context", "indexes", "reference", "supporting-third-party")
INDEXES = (
    "embedded-styles dynamic-declaration-locations import-graph selectors at-rules "
    "important-declarations markup-and-state style-and-class-expressions "
    "producer-line-reconciliation pseudo-and-attribute-tokens package-versions "
    "states controls repeated-selectors source-discovery"
).split()
REQUIRED = (
    "README.md CASCADE.md HANDOFF.md SECTIONS.md CONTROL-STATES.md DELIVERY.md "
    "VERIFICATION.md STATE-INVENTORY.md CONTROL-INVENTORY.md INDEX.html "
    "manifest.json verification.json reference/COMBINED-VERBATIM-NOT-RUNTIME.css.txt"
).split() + [f"indexes/{name}.json" for name in INDEXES]


def digest(data):
    return hashlib.sha256(data).hexdigest()


def ensure(ok, message):
    if not ok:
        raise ValueError(message)


def files_at(root):
    result = {}
    for path in sorted(root.rglob("*")):
        ensure(not path.is_symlink(), f"Symlink is not deliverable: {path}")
        if path.is_file():
            result[path.relative_to(root).as_posix()] = path.read_bytes()
    return result


def safe_path(path):
    p = PurePosixPath(path)
    return bool(path) and not p.is_absolute() and ".." not in p.parts and "\\" not in path


def validate_tree(root, workspace=None):
    files = files_at(root)
    for path in REQUIRED:
        ensure(path in files and files[path], f"Missing required file: {path}")
    for directory in DIRECTORIES:
        ensure(any(p.startswith(directory + "/") for p in files),
               f"Missing required directory contents: {directory}")
    checksums = json.loads(files["CHECKSUMS.json"])
    expected = {p: digest(data) for p, data in files.items() if p != "CHECKSUMS.json"}
    ensure(checksums == expected, "Delivery checksum inventory mismatch")
    manifest = json.loads(files["manifest.json"])
    discovery = json.loads(files["indexes/source-discovery.json"])
    entries = manifest["sources"]
    exported = [s["exportedPath"] for s in entries]
    ensure(len(exported) == len(set(exported)), "Duplicate manifest entry")
    source_directories = ("sources", "context", "supporting-third-party")
    ensure({p for p in exported if p.split("/")[0] in source_directories} ==
           {p for p in files if p.split("/")[0] in source_directories}
           , "Manifest/exported source set mismatch")
    ensure(discovery["exportedSourceInventory"] ==
           [{"path": s["path"], "exportedPath": s["exportedPath"], "kind": s["kind"]} for s in entries],
           "Manifest/discovery inventory mismatch")
    css = [s["path"] for s in entries if s["kind"] == "verbatim-css"]
    ensure(len(css) == len(set(css)) and set(css) == set(discovery["discoveredCss"]),
           "CSS discovery/export mismatch")
    context = [s["path"] for s in entries if s["kind"] == "sanitized-presentation-excerpts"]
    ensure(set(context) == set(discovery["presentationContextSources"]),
           "Context discovery/export mismatch")
    ensure(set(context).issubset(set(discovery["scannedSourceCandidates"])),
           "Context source absent from candidate discovery")
    for entry in entries:
        path = entry["exportedPath"]
        ensure(safe_path(path) and path in files, f"Missing manifest content: {path}")
        ensure(digest(files[path]) == entry["exportedSha256"] and
               len(files[path]) == entry["bytes"], f"Corrupt exported content: {path}")
        if entry["kind"].startswith("verbatim") or entry["kind"] == "third-party-supporting-input":
            if "originalLines" not in entry:
                ensure(entry["sourceSha256"] == entry["exportedSha256"],
                       f"Verbatim source mismatch: {path}")
        if workspace is not None:
            original = workspace / entry["path"]
            ensure(safe_path(entry["path"]) and original.is_file(),
                   f"Missing original source: {entry['path']}")
            ensure(digest(original.read_bytes()) == entry["sourceSha256"],
                   f"Stale source: {entry['path']}")
    # Only explicit bundle paths are internal links. Original path:line citations,
    # source identifiers and ellipsis paths are external references, as DELIVERY explains.
    references = 0
    for path, data in files.items():
        if "/" in path or not path.endswith((".md", ".html")):
            continue
        text = data.decode()
        targets = re.findall(r"`((?:sources|context|indexes|reference|supporting-third-party)/[^`]+)`", text)
        targets += re.findall(r"`((?:[A-Z][A-Z0-9-]*\.(?:md|html|json)|manifest\.json|verification\.json))`", text)
        targets += re.findall(r'(?:href|src)=["\']([^"\']+)["\']', text) if path.endswith(".html") else []
        targets += re.findall(r"\[[^\]]*\]\(([^)]+)\)", text) if path.endswith(".md") else []
        for target in targets:
            if target == "DELIVERY-VERIFICATION.json":
                continue  # Explicit adjacent report, not an archive member.
            if target.startswith(("#", "https:", "http:", "mailto:")):
                continue
            target = target.split("#")[0]
            if "..." in target or "…" in target or ":" in target:
                continue
            ensure(safe_path(target), f"Unsafe internal reference: {target}")
            ensure(target in files or any(p.startswith(target.rstrip("/") + "/") for p in files),
                   f"Broken internal reference in {path}: {target}")
            references += 1
    return {"files": len(files), "counts": dict(Counter(p.split("/")[0] for p in files if "/" in p)),
            "manifestEntries": len(entries), "firstPartyCss": len(css),
            "contextSources": len(context), "internalReferencesChecked": references,
            "snapshotId": manifest["snapshotId"], "createdAt": manifest["createdAt"],
            "sourceCommit": manifest["sourceCommit"]}


def verify_archive(archive, workspace=None, snapshot=None, retain_at=None):
    with tempfile.TemporaryDirectory(prefix="styling-extraction-") as temp:
        with zipfile.ZipFile(archive) as z:
            names = z.namelist()
            ensure(len(names) == len(set(names)), "Duplicate archive member")
            for entry in z.infolist():
                ensure(entry.filename.startswith(PREFIX) and safe_path(entry.filename) and
                       not entry.is_dir() and not stat.S_ISLNK(entry.external_attr >> 16),
                       f"Unsafe archive entry: {entry.filename}")
            ensure(z.testzip() is None, "Archive CRC failure")
            z.extractall(temp)
        extracted = Path(temp) / PREFIX
        report = validate_tree(extracted, workspace)
        if snapshot is not None:
            ensure(files_at(extracted) == files_at(snapshot), "Archive/snapshot content mismatch")
        if retain_at is not None:
            # Retain the independently extracted tree, not another copy of the
            # generating directory. Never merge into an existing extraction.
            shutil.copytree(extracted, retain_at / PREFIX.rstrip("/"))
        return {**report, "sha256": digest(archive.read_bytes()), "bytes": archive.stat().st_size,
                "crc": "passed", "freshExtraction": True,
                "everyEntryMatchesSnapshot": True if snapshot is not None else None,
                "sourceFreshnessChecked": workspace is not None}


def package(base, workspace):
    snapshot = base / "snapshot"
    files = files_at(snapshot)
    (snapshot / "CHECKSUMS.json").write_text(json.dumps(
        {p: digest(data) for p, data in files.items() if p != "CHECKSUMS.json"}, indent=2) + "\n")
    validate_tree(snapshot, workspace)
    archive = base / "clinicflow-complete-styling.zip"
    with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED) as z:
        for path in sorted(files_at(snapshot)):
            z.write(snapshot / path, PREFIX + path)
    report = verify_archive(archive, workspace, snapshot, base / "extracted")
    report["archive"] = "clinicflow-complete-styling.zip"
    report["extractedDirectory"] = "extracted/clinicflow-styling"
    (base / "DELIVERY-VERIFICATION.json").write_text(json.dumps(report, indent=2) + "\n")
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=["package", "verify"])
    parser.add_argument("path", type=Path)
    parser.add_argument("--workspace", type=Path)
    args = parser.parse_args()
    report = package(args.path, args.workspace) if args.mode == "package" else verify_archive(args.path, args.workspace)
    print(json.dumps(report, indent=2))
