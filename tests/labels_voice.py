"""Student voice: totals, each theme and each later check carry the simulated-data label."""
from playwright.sync_api import sync_playwright
import sys
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8123/index.html"
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={"width": 360, "height": 740})
    def show(r): g.goto("about:blank"); g.goto(URL + "#" + r); g.wait_for_selector("h1")
    show("voice"); assert g.inner_text(".sim") == "Simulated data" and "made up these answers" in g.inner_text("#view")
    for t in ("judgement", "equipment", "unsafe_space", "period_discomfort"):
        show("theme-" + t); assert g.inner_text(".sim") == "Simulated data"
        g.click("text=Choose a response"); g.locator(".act").first.click(); g.click("text=Start this action"); g.click("text=Skip ahead"); g.wait_for_selector("[data-do=tab]")
        assert g.inner_text(".sim") == "Simulated data" and g.inner_text("caption").startswith("Simulated data"), t
        assert not g.evaluate("document.documentElement.scrollWidth>innerWidth")
print("PASS  Totals, 4 themes and 4 later checks are labelled as simulated data")
