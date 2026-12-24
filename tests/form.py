"""Equity-check form: Enter key, error position and the tap after a correction."""
from playwright.sync_api import sync_playwright
import sys
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8123/index.html"
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={"width": 360, "height": 740})
    def show(r): g.goto("about:blank"); g.goto(URL + "#" + r); g.wait_for_selector("h1"); g.wait_for_timeout(100)
    show("record"); g.fill('[name="space|girls"]', "44"); g.press('[name="space|girls"]', "Enter")
    assert g.get_attribute('[data-do=recordBand][data-v="g4-6"]', "aria-pressed") == "true", "Enter must not change the grade"
    for name in ("space|boys", "equipment|girls", "competitions|boys"):
        g.click("text=Fill in an example"); g.fill(f'[name="{name}"]', "140"); g.click("text=Show me the gaps")
        box, err = g.locator(f'[name="{name}"]').bounding_box(), g.locator(".err").bounding_box(); bar = g.locator("#tabs").bounding_box()["y"]
        assert g.evaluate("document.activeElement.name") == name and 0 < err["y"] - box["y"] < 160 and err["y"] + err["height"] < bar, (name, box, err)
    g.fill('[name="competitions|boys"]', "60"); g.click("text=Show me the gaps"); assert "Your gaps" in g.inner_text("h1")
print("PASS  Enter keeps the grade, errors sit beside their box, and one tap is enough after a correction")
