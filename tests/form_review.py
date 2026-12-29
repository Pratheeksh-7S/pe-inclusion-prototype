"""Equity form: a teacher enters aggregate totals for all five measures and three grade bands, reviews them and corrects one."""
from playwright.sync_api import sync_playwright
import sys
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8123/index.html"
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={"width": 360, "height": 740}); g.goto(URL + "#record"); g.wait_for_selector("form"); D = g.evaluate("PE.D")
    assert len(D["equityMeasures"]) == 5 and "Simulated data" in g.inner_text("body")
    assert g.locator("form input[type=text], form input[type=email], form input[type=tel], form textarea").count() == 0, "the form must not take names or notes"
    for m in D["equityMeasures"]:
        for s in ("girls", "boys"): assert g.locator(f'[name="{m["id"]}|{s}"]').count() == 1, m["id"]
    for band in ("g1-3", "g4-6", "g7-10"):
        g.click(f'[data-do=recordBand][data-v="{band}"]'); g.click("text=Fill in an example"); g.click("text=Show me the gaps"); g.wait_for_selector(".rows"); assert g.locator(".rows .row").count() == 5
        g.click("[data-do=recordEdit]"); g.wait_for_selector("form"); assert g.get_attribute(f'[data-do=recordBand][data-v="{band}"]', "aria-pressed") == "true"
        kept = g.input_value('[name="equipment|boys"]'); assert kept and all(g.locator("form input[type=number]").evaluate_all("e => e.map(x => x.value)")[:10])
        g.fill('[name="space|girls"]', "50"); g.fill('[name="space|boys"]', "50"); g.click("text=Show me the gaps"); g.wait_for_selector(".rows"); assert "No gap here" in g.inner_text(".rows")
        assert not g.evaluate("document.documentElement.scrollWidth>innerWidth"); g.click("[data-do=recordAgain]"); g.wait_for_selector("form"); assert g.input_value('[name="space|girls"]') == ""
    # Validation
    for box, value, word in (("space|girls", "", "enter a number"), ("activity_time|boys", "75", "from 0 to 60"), ("equipment|girls", "12.5", "enter a number"), ("leadership|girls", "90", "add up to 100")):
        g.click("text=Fill in an example"); g.fill(f'[name="{box}"]', value); g.click("text=Show me the gaps"); assert word in g.inner_text(".err"), (box, g.inner_text(".err"))
print("PASS  All 5 measures and 3 grade bands can be entered, reviewed and corrected, and the form has no place for a name or health detail")
