"""Equity-check form: a teacher can count children who prefer not to report, or leave it blank."""
from playwright.sync_api import sync_playwright
import sys
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8123/index.html"
BOX = '[name="other|not_reported"]'
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={"width": 360, "height": 740})
    def result(n):
        g.goto("about:blank"); g.goto(URL + "#record"); g.wait_for_selector("form"); g.click("text=Fill in an example"); g.fill(BOX, n); g.click("text=Show me the gaps"); g.wait_for_timeout(80); return g.inner_text("#view")
    assert "Prefer not to report: 12 children. They are not in the comparison." in result("12")
    small = result("3"); assert "Prefer not to report: fewer than 10 children" in small and "3 children" not in small
    assert "no children in this group" in result("0")
    assert "Your gaps" in (blank := result("")) and "Prefer not to report" not in blank
    for bad in ("-1", "2.5", "1000"): assert "leave it blank" in result(bad) and g.evaluate("document.activeElement.name") == "other|not_reported", bad
    assert not g.evaluate("document.documentElement.scrollWidth>innerWidth")
print("PASS  Children who prefer not to report can be counted, small counts are hidden, and the box can stay blank")
