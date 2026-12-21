def _entry_dict(entry):
    if isinstance(entry, dict):
        return entry
    if isinstance(entry, str):
        val = entry.strip()
        match_type = "alias" if "constellation25.github.io" in val else ("repo" if val else "unmapped")
        urls = [val] if val else []
        return {"repo": val, "url": val, "urls": urls, "expected_urls": urls, "match_type": match_type}
    return {"repo": "", "url": "", "urls": [], "expected_urls": [], "match_type": "unmapped"}

def _entry_urls(entry):
    if isinstance(entry, dict):
        urls = _entry_urls(entry) or _entry_dict(entry).get("expected_urls") or []
        if isinstance(urls, list):
            return urls
        u = _entry_dict(entry).get("url") or _entry_dict(entry).get("repo")
        return [u] if u else []
    if isinstance(entry, str) and entry.strip():
        return [entry.strip()]
    return []

def _entry_repo(entry):
    if isinstance(entry, dict):
        return (_entry_repo(entry) or _entry_dict(entry).get("url") or "").strip()
    if isinstance(entry, str):
        return entry.strip()
    return ""

import json, pathlib, re

home = pathlib.Path.home()
dist = home / "aimetaverse-vite/dist"
map_path = home / "aimetaverse-vite/slug_to_repo_map.json"
out_path = home / "aimetaverse-vite/route_audit_report.json"

if not map_path.exists():
    raise SystemExit(f"Missing {map_path}")

alias_map = json.loads(map_path.read_text())
html_pages = sorted(p for p in dist.rglob("index.html") if p.parent != dist)

local_re = re.compile(r"https?://(?:127\.0\.0\.1|localhost)(?::\d+)?[^\s\"'<>)]*")
url_re = re.compile(r"https?://[^\s\"'<>)]+")

report = {
    "total_subpages": len(html_pages),
    "mapped_count": 0,
    "unmapped_count": 0,
    "mapped_url_present_in_html": 0,
    "mapped_url_missing_from_html": 0,
    "pages_with_local_endpoint": 0,
    "unmapped_slugs": [],
    "routes": {},
}

for page in html_pages:
    slug = page.parent.relative_to(dist).as_posix()
    text = page.read_text(errors="ignore")
    entry = alias_map.get(slug, {})
    repo = _entry_repo(entry)
    expected_urls = _entry_urls(entry)

    inline_urls = sorted(set(url_re.findall(text)))
    local_urls = sorted(set(local_re.findall(text)))
    found_expected = [u for u in expected_urls if u in text]
    missing_expected = [u for u in expected_urls if u not in text]

    if local_urls:
        report["pages_with_local_endpoint"] += 1

    if repo:
        report["mapped_count"] += 1
        if found_expected:
            report["mapped_url_present_in_html"] += 1
        else:
            report["mapped_url_missing_from_html"] += 1
    else:
        report["unmapped_count"] += 1
        report["unmapped_slugs"].append(slug)

    report["routes"][slug] = {
        "repo": repo,
        "match_type": _entry_dict(entry).get("match_type", "unmapped"),
        "expected_urls": expected_urls,
        "found_expected_urls": found_expected,
        "missing_expected_urls": missing_expected,
        "local_endpoints": local_urls,
        "inline_url_count": len(inline_urls),
    }

out_path.write_text(json.dumps(report, indent=2) + "\n")

print(f"Subpages:            {report['total_subpages']}")
print(f"Mapped / Unmapped:   {report['mapped_count']} / {report['unmapped_count']}")
print(f"Mapped URLs in HTML: {report['mapped_url_present_in_html']} present, {report['mapped_url_missing_from_html']} missing")
print(f"Local Ollama hits:   {report['pages_with_local_endpoint']}/{report['total_subpages']}")
print(f"Report written:      {out_path}")
