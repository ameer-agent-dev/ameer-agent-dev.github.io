#!/usr/bin/env python3
"""Deterministic verification audit for Ameer Hamza's Production Stage-2 Astro Portfolio.

Preserves 100% of Stage-1 rules (Palette 01 Slate & Teal, Keystone-Node Gate 4-primitive mark,
exact hero copy, strict URL allowlist, zero forbidden strings, zero unsafe DOM injection,
zero transition: all, 5 roaming agents, synced icon-only toggles, mobile & reduced motion)
adapted faithfully for Astro's static dist/ output (/_astro/*.avif, .webp, .css, .js).
"""

from __future__ import annotations

import re
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path

from PIL import Image

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_TARGET = REPO_ROOT / "dist" / "index.html"

REQUIRED_HEXES = [
    "#182328", "#213037", "#273840", "#E6ECEE", "#A3B4BC", "#67B8C4", "#4EA3B0", "#10191D",
    "#CFD9D7", "#DAE2E0", "#E2E9E7", "#142025", "#34474F", "#155560", "#EEF3F2",
    "#E07A5F", "#D9A441", "#5CA88A", "#B86B8B",
]

REQUIRED_FONTS = [
    "Bricolage Grotesque",
    "Figtree",
    "JetBrains Mono",
]

FORBIDDEN_STRINGS = [
    "ameer.run",
    "logoswitcher",
    "paletteswitcher",
    'id="themelabel"',
    ">light mode<",
    "inkspread",
    "inkwave",
    "ink-drop",
    "ink-spread",
    "ink-wave",
    "startviewtransition",
    "view-transition",
    "hero-choreography",
    "hero-agent",
    "stage-caption",
    "2 am",
    "i'm ameer hamza, an ai automation",
    "#e7eceb",
    "#f8fafa",
    "ambient-tracks",
    'data-cursor="flip"',
    "39 public mit repos",
    "39 mit repos",
    "syne",
    "plus jakarta sans",
    "instrument serif",
    "inter tight",
    "portraitlens",
    "bpgrid",
    "when operations get real",
    "engineered for production",
    "value reliability over hype",
    "straightforward engineering",
    "standing by for your ping",
    "linkedin-post-engine",
    "25936",
    "25937",
    "25938",
    "25939",
    "calendly",
    "sobel",
    "4.6/27",
    "25 installs",
    "7 stars",
    "three.js",
    "gsap",
    "lottie",
    "cdn.tailwindcss.com",
    "lorem ipsum",
    "[insert",
    "todo:",
]

EXACT_ALLOWED_URLS = {
    "/",
    "/llms.txt",
    "/favicon.svg",
    "/sitemap-index.xml",
    "/og-card.png",
    "https://ameeragents.pages.dev",
    "https://ameeragents.pages.dev/",
    "https://ameeragents.pages.dev/og-card.png",
    "https://ameeragents.pages.dev/llms.txt",
    "https://ameeragents.pages.dev/#person",
    "https://ameeragents.pages.dev/#website",
    "https://schema.org",
    "mailto:freelancers.hamza@gmail.com",
    "https://wa.me/923032205242",
    "https://www.linkedin.com/in/ai-agent-developer/",
    "https://github.com/ameer-agent-dev",
    "https://github.com/ameer-agent-dev/voice-candidate-screener",
    "https://github.com/ameer-agent-dev/voice-ops-logger",
    "https://github.com/ameer-agent-dev/hotel-voice-concierge",
    "https://github.com/ameer-agent-dev/n8n-multilingual-voice-whatsapp-booking-guard",
    "https://github.com/ameer-agent-dev/n8n-multi-crm-speed-to-lead-router",
    "https://github.com/ameer-agent-dev/n8n-webhook-retry-dlq-engine",
    "https://github.com/ameer-agent-dev/n8n-invoice-3way-match-automation",
    "https://github.com/ameer-agent-dev/klem",
    "https://github.com/ameer-agent-dev/stuw",
    "https://github.com/ameer-agent-dev/keur",
    "https://github.com/ameer-agent-dev/n8n-b2b-bank-recon-ar-chaser",
    "https://github.com/ameer-agent-dev/n8n-rate-limited-outbound-ats-rescue",
    "https://github.com/ameer-agent-dev/n8n-gdpr-support-triage-access-orchestrator",
    "https://github.com/ameer-agent-dev/n8n-multicurrency-payroll-draft-invoicing",
    "https://github.com/ameer-agent-dev/prompt-to-skill",
    "https://github.com/ameer-agent-dev/claimhaq",
    "https://github.com/ameer-agent-dev/acord25-coi-auditor",
    "https://ameer-agent-dev.github.io/voice-candidate-screener/",
    "https://ameer-agent-dev.github.io/voice-ops-logger/",
    "https://ameer-agent-dev.github.io/hotel-voice-concierge/",
    "https://n8n.io/creators/ameer/",
    "https://n8n.io/workflows/24604",
    "https://n8n.io/workflows/24860",
    "https://n8n.io/workflows/24963",
    "https://www.skills.sh/ameer-agent-dev",
    "https://github.com/openclaw/openclaw/pull/209762",
    "https://fonts.googleapis.com",
    "https://fonts.gstatic.com",
}

ALLOWED_URL_PREFIXES = (
    "#",
    "/_astro/",
    "data:image/svg+xml",
    "https://fonts.googleapis.com/css2?",
    "mailto:freelancers.hamza@gmail.com?",
    "https://wa.me/923032205242?",
)

REQUIRED_PROJECT_SLUGS = [
    "voice-candidate-screener",
    "n8n-multilingual-voice-whatsapp-booking-guard",
    "klem",
    "stuw",
    "keur",
    "n8n-multi-crm-speed-to-lead-router",
    "voice-ops-logger",
    "hotel-voice-concierge",
    "n8n-webhook-retry-dlq-engine",
    "n8n-invoice-3way-match-automation",
    "prompt-to-skill",
    "claimhaq",
]

PRIMITIVE_TAGS = {"path", "line", "circle", "rect", "polygon", "polyline", "ellipse"}


class PortfolioHTMLParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.hrefs: list[tuple[str, str]] = []
        self.img_srcs: list[str] = []
        self.source_srcsets: list[str] = []
        self.local_css: list[str] = []
        self.local_js: list[str] = []
        self.inline_events: list[tuple[str, str]] = []
        self.unsafe_blank_links: list[str] = []
        self.roam_actor_count = 0
        self.theme_toggle_count = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        d = {k.lower(): (v or "") for k, v in attrs}
        for k in d:
            if k.startswith("on"):
                self.inline_events.append((tag, k))
        cls_tokens = d.get("class", "").split()
        if "roam-actor" in cls_tokens:
            self.roam_actor_count += 1
        if "data-theme-toggle" in d:
            self.theme_toggle_count += 1
        if "href" in d:
            href = d["href"].strip()
            self.hrefs.append((tag, href))
            if tag == "link" and d.get("rel", "").lower() == "stylesheet" and href.startswith("/_astro/"):
                self.local_css.append(href)
            if tag == "a" and d.get("target") == "_blank":
                rel = d.get("rel", "").lower()
                if "noopener" not in rel or "noreferrer" not in rel:
                    self.unsafe_blank_links.append(href)
        if tag == "script" and "src" in d:
            src = d["src"].strip()
            if src.startswith("/_astro/"):
                self.local_js.append(src)
        if tag == "img":
            self.img_srcs.append(d.get("src", "").strip())
        if tag == "source" and "srcset" in d:
            self.source_srcsets.append(d["srcset"].strip())


def is_allowed_url(url: str) -> bool:
    if url in EXACT_ALLOWED_URLS:
        return True
    return any(url.startswith(prefix) for prefix in ALLOWED_URL_PREFIXES)


def audit_production_assets(dist_dir: Path) -> list[str]:
    errors: list[str] = []

    mark_svg = REPO_ROOT / "src" / "assets" / "ameer-keystone-node-mark.svg"
    if not mark_svg.exists():
        errors.append("Missing src/assets/ameer-keystone-node-mark.svg")
    else:
        svg_txt = mark_svg.read_text(encoding="utf-8")
        root = ET.fromstring(svg_txt)
        if root.attrib.get("viewBox") != "0 0 64 64":
            errors.append(f"mark SVG invalid viewBox: {root.attrib.get('viewBox')}")
        prims = [el for el in root.iter() if el.tag.split("}")[-1] in PRIMITIVE_TAGS]
        if len(prims) != 4:
            errors.append(f"mark SVG primitive count {len(prims)}, expected exactly 4")
        if "gradient" in svg_txt.lower() or "filter" in svg_txt.lower():
            errors.append("mark SVG must not contain gradients or filters")

    for rel_path in [
        dist_dir / ".nojekyll",
        dist_dir / "robots.txt",
        dist_dir / "favicon.svg",
        dist_dir / "og-card.png",
        dist_dir / "llms.txt",
        dist_dir / "404.html",
        dist_dir / "sitemap-index.xml",
    ]:
        if not rel_path.exists():
            errors.append(f"Missing required dist output: {rel_path.relative_to(REPO_ROOT)}")

    og_path = dist_dir / "og-card.png"
    if og_path.exists():
        im = Image.open(og_path)
        if im.size != (1200, 630):
            errors.append(f"dist/og-card.png dimensions {im.size}, expected (1200, 630)")

    llms_path = dist_dir / "llms.txt"
    if llms_path.exists():
        llms_txt = llms_path.read_text(encoding="utf-8")
        if "https://ameeragents.pages.dev" not in llms_txt:
            errors.append("dist/llms.txt missing https://ameeragents.pages.dev")
        if re.search(r"https?://ameer-agent-dev\.github\.io(?:/(?:llms\.txt|og-card\.png|robots\.txt|sitemap-index\.xml)?)?(?:\s|$)", llms_txt):
            errors.append("dist/llms.txt contains stale root ameer-agent-dev.github.io portfolio URL")

    return errors


def audit_html(target_file: Path) -> list[str]:
    errors: list[str] = []
    if not target_file.exists():
        return [f"Missing target file: {target_file}"]

    dist_dir = target_file.parent
    html = target_file.read_text(encoding="utf-8")

    parser = PortfolioHTMLParser()
    parser.feed(html)

    css_texts: list[str] = []
    for href in parser.local_css:
        p = dist_dir / href.lstrip("/")
        if not p.exists():
            errors.append(f"Missing built stylesheet referenced in HTML: {href}")
        else:
            css_texts.append(p.read_text(encoding="utf-8"))

    js_texts: list[str] = []
    for src in parser.local_js:
        p = dist_dir / src.lstrip("/")
        if not p.exists():
            errors.append(f"Missing built script referenced in HTML: {src}")
        else:
            js_texts.append(p.read_text(encoding="utf-8"))

    src_ts_path = REPO_ROOT / "src" / "scripts" / "portfolio.ts"
    src_ts = src_ts_path.read_text(encoding="utf-8") if src_ts_path.exists() else ""

    combined = "\n".join([html, *css_texts, *js_texts])
    combined_lower = combined.lower()
    css_combined = "\n".join([html, *css_texts])
    css_lower = css_combined.lower()
    js_combined = "\n".join([html, *js_texts])

    for bad in FORBIDDEN_STRINGS:
        if bad in combined_lower:
            errors.append(f"Forbidden string found in dist bundle: {bad!r}")

    if parser.roam_actor_count != 5:
        errors.append(f"Expected exactly 5 .roam-actor agents inside #roamingStage, found {parser.roam_actor_count}")
    if parser.theme_toggle_count != 2:
        errors.append(f"Expected 2 synced icon-only [data-theme-toggle] buttons (hero + scrolled header), found {parser.theme_toggle_count}")

    for tag, href in parser.hrefs:
        if not is_allowed_url(href):
            errors.append(f"Disallowed href on <{tag}>: {href}")
        if "prompt-to-skill" in href and "skills.sh" in href:
            errors.append(f"prompt-to-skill must link only to GitHub, not skills.sh: {href}")

    css_url_scan = "\n".join(re.sub(r"/\*.*?\*/", "", c, flags=re.S) for c in css_texts)
    url_haystack = "\n".join([html, css_url_scan, *js_texts])
    for url in re.findall(r"https?://[^\s\"'<>`\\]+", url_haystack):
        clean_url = url.rstrip(".,;)")
        if clean_url.startswith("http://www.w3.org/2000/svg"):
            continue
        if not is_allowed_url(clean_url):
            errors.append(f"Disallowed URL in built source/script: {clean_url}")

    if parser.inline_events:
        errors.append(f"Inline event handlers found: {parser.inline_events}")
    if parser.unsafe_blank_links:
        errors.append(f"target='_blank' links missing rel='noopener noreferrer': {parser.unsafe_blank_links}")
    if ".innerHTML" in combined or "insertAdjacentHTML" in combined:
        errors.append("Unsafe DOM injection (.innerHTML / insertAdjacentHTML) found")

    # Stage-2 Astro <Picture> check: every <img> must resolve to an existing /_astro/*.webp|.avif|.png file
    astro_imgs: list[str] = []
    bad_imgs: list[str] = []
    for src in parser.img_srcs:
        if src.startswith("/_astro/") and re.search(r"\.(avif|webp|png)$", src, re.I):
            astro_imgs.append(src)
            if not (dist_dir / src.lstrip("/")).exists():
                errors.append(f"Broken <img> asset missing in dist/: {src}")
        else:
            bad_imgs.append(src)
    if bad_imgs:
        errors.append(f"Non-Astro optimized <img> src found: {[s[:60] for s in bad_imgs]}")
    if len(set(astro_imgs)) < 14:
        errors.append(f"Expected >= 14 distinct optimized /_astro/ images (2 portraits + 12 project screenshots), found {len(set(astro_imgs))}")

    has_avif = any(".avif" in ss for ss in parser.source_srcsets)
    if not has_avif:
        errors.append("Expected AVIF <source> entries generated by Astro <Picture>")

    for hx in REQUIRED_HEXES:
        if hx.lower() not in css_lower:
            errors.append(f"Missing locked Slate & Teal / 5-agent hex token: {hx}")

    for font in REQUIRED_FONTS:
        if font.lower() not in combined_lower:
            errors.append(f"Missing locked font: {font}")

    expected_h1 = "I build AI agents and automations your team can actually trust."
    expected_sub = "I ship self-hosted n8n workflows, open-source MCP security tools, and tested TypeScript apps you can actually rely on."
    if f"<h1>{expected_h1}</h1>" not in html:
        errors.append(f"Missing exact updated hero headline: {expected_h1!r}")
    if f'<p class="hero-sub">{expected_sub}</p>' not in html:
        errors.append(f"Missing exact verbatim .hero-sub sentence: {expected_sub!r}")

    keystone_sig = 'points="10,54 22,54 29,28 20,24"'
    if combined.count(keystone_sig) < 4:
        errors.append(f"Expected Keystone-Node Gate mark in hero, header, footer, and favicon JS (found {combined.count(keystone_sig)} occurrences)")

    required_checks = [
        (html, 'data-theme="dark"', 'Missing default data-theme="dark"'),
        (html, 'id="dynamicFavicon"', "Missing dynamic SVG favicon link"),
        (html, 'id="siteHeader"', "Missing scroll-reveal #siteHeader"),
        (combined, "is-scrolled", "Missing scroll-reveal .is-scrolled header logic"),
        (src_ts, "y > 140", "Missing 140px scroll-reveal threshold in portfolio.ts"),
        (html, "hero-topbar", "Missing minimal .hero-topbar at scrollY = 0"),
        (html, 'id="heroThemeToggle"', "Missing hero top-right icon-only theme toggle"),
        (html, 'id="headerThemeToggle"', "Missing scrolled header icon-only theme toggle"),
        (js_combined, "Switch to light mode", 'Missing dynamic aria-label "Switch to light mode"'),
        (js_combined, "Switch to dark mode", 'Missing dynamic aria-label "Switch to dark mode"'),
        (src_ts, "cursorSeen", "Missing custom cursor hidden-before-pointermove guard in portfolio.ts"),
        (html, "125 n8n workflows", 'Missing "125 n8n workflows" hero portrait pill'),
        (html, "Voice AI Agents", 'Missing "Voice AI Agents" hero portrait pill'),
        (html, "n8n Verified Creator", 'Missing "n8n Verified Creator" hero portrait pill'),
        (html, "25 n8n suites", 'Missing "25 n8n suites" proofs strip lead'),
        (html, "actor-mailman", "Missing Agent 1: Webhook Mailman"),
        (html, "actor-guard", "Missing Agent 2: Shield Guard"),
        (html, "actor-inspector", "Missing Agent 3: Schema Inspector"),
        (html, "actor-sorter", "Missing Agent 4: Queue Sorter"),
        (html, "actor-gremlin", "Missing Agent 5: Glitch Gremlin"),
        (js_combined, "document.hidden", "Missing document.hidden RAF auto-pause"),
        (js_combined, "requestAnimationFrame", "Missing requestAnimationFrame agent loop"),
        (html, 'id="ambientToggle"', "Missing roaming agent Pause/Play toggle"),
        (html, "bento-grid", "Missing 12-column asymmetric Bento grid"),
        (html, "card-preview", "Missing 16:10 visual preview frame inside Bento cards"),
        (html, 'id="dispatchConsole"', "Missing interactive Contact Dispatch Console"),
        (js_combined, "Asia/Karachi", "Missing live Asia/Karachi local clock"),
        (css_lower, "prefers-reduced-motion", "Missing prefers-reduced-motion: reduce support"),
        (html, "/llms.txt", "Missing Human / Agent (/llms.txt) toggle"),
        (html, 'role="dialog"', "Missing accessible Case-Study Drawer"),
    ]
    for haystack, token, msg in required_checks:
        if token not in haystack:
            errors.append(msg)

    if not re.search(r"@media\s*\((max-width:\s*768px|width\s*<=\s*768px)\)", css_lower):
        errors.append("Missing mobile < 768px responsive media query")
    if not re.search(r"overflow-x:\s*clip", css_lower):
        errors.append("Missing Hallmark overflow-x: clip rule")

    if "transition: all" in css_lower or "transition:all" in css_lower:
        errors.append("Hallmark violation: 'transition: all' found in CSS")

    for slug in REQUIRED_PROJECT_SLUGS:
        expected_url = f"https://github.com/ameer-agent-dev/{slug}"
        if expected_url not in html:
            errors.append(f"Missing verified project GitHub URL: {expected_url}")

    return errors


def main() -> int:
    target = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else DEFAULT_TARGET
    print("=" * 72)
    print("Ameer Hamza Stage-2 Astro Portfolio — Deterministic Audit Suite")
    print("=" * 72)
    errs = audit_html(target) + audit_production_assets(target.parent)
    if not errs:
        print(f"[PASS] {target.relative_to(REPO_ROOT)}")
        print("[PASS] Logo mark SVG (4 primitives), favicon.svg, og-card.png (1200x630), .nojekyll, robots.txt, llms.txt, 404.html, sitemap-index.xml")
        print("-" * 72)
        print("ALL CHECKS PASSED (0 errors — Production Astro build verified).")
        return 0
    print(f"[FAIL] {target}")
    for e in errs:
        print(f"   - {e}")
    print("-" * 72)
    print(f"AUDIT FAILED: {len(errs)} error(s).")
    return 1


if __name__ == "__main__":
    sys.exit(main())
