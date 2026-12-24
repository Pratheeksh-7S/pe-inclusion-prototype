"""Equal access: the gap, its breakdown and the later check each carry the simulated-data label."""
from playwright.sync_api import sync_playwright
import sys
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8123/index.html"
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={"width": 360, "height": 740})
    for band in ("g1-3", "g4-6", "g7-10"):
        for m in ("space", "equipment", "activity_time", "leadership", "competitions"):
            g.goto("about:blank"); g.goto(f"{URL}#gap-{band}-{m}"); g.wait_for_selector("h1")
            assert g.inner_text(".sim") == "Simulated data" and g.inner_text("caption").startswith("Simulated data")
            g.click("text=Choose an action"); g.locator(".act").first.click(); g.click("text=Start this action"); g.click("text=Skip ahead"); g.wait_for_selector("[data-do=tab]")
            assert g.inner_text(".sim") == "Simulated data" and g.inner_text("caption").startswith("Simulated data"), (band, m)
            assert not g.evaluate("document.documentElement.scrollWidth>innerWidth")
print("PASS  15 of 15 gaps and later checks are labelled as simulated data")
