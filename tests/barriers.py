"""Send a simulated answer for every barrier. Check what is saved and what the teacher sees."""
from playwright.sync_api import sync_playwright
import json, sys
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8123/index.html"
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={"width": 360, "height": 740}); g.goto(URL); g.wait_for_selector(".door"); themes = g.evaluate("PE.D.voiceThemes"); start = g.evaluate("PE.D.voiceTotals.find(v => v.check === PE.c1).counts")
    assert len(themes) == 5
    for t in themes:
        c = b.new_context(viewport={"width": 360, "height": 740}); g = c.new_page(); g.goto(URL + "#student"); g.wait_for_selector(".act")
        assert t["hint"] in g.inner_text("fieldset") and not g.evaluate("document.documentElement.scrollWidth>innerWidth")
        g.check(f'input[value="{t["id"]}"]'); g.click("text=Send my answer"); g.wait_for_selector(".picks"); g.check('input[value="act-03"]', force=True); g.click("text=Send my vote"); g.wait_for_selector("text=Thank you")
        s = json.loads(g.evaluate("localStorage.getItem('everyone-plays-1')")); used = {k: v for k, v in s.items() if v}
        assert used == {"voice": {t["id"]: 1}, "votes": {"act-03": 1}}, used
        g.goto("about:blank"); g.goto(URL + "#voice"); g.wait_for_selector(".rows"); row = g.locator(".row", has_text=t["label"]); assert row.locator(".n").inner_text() == str(start[t["id"]] + 1); c.close()
print("PASS  5 of 5 barriers add 1 to a group total, and only counts are saved")
