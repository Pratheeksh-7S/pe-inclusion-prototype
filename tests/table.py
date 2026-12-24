"""All-grades table: 15 comparisons, each matching the data file."""
from playwright.sync_api import sync_playwright
import sys
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8123/index.html"
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={"width": 360, "height": 740})
    def show(r): g.goto("about:blank"); g.goto(URL + "#" + r); g.wait_for_selector("h1"); g.wait_for_timeout(100)
    show("gaps"); D = g.evaluate("PE.D"); rows = g.locator(".whole tbody tr"); assert rows.count() == 5
    for i, m in enumerate(x["id"] for x in D["equityMeasures"]):
        for j, band in enumerate(x["id"] for x in D["gradeBands"]):
            v = next(r["values"] for r in D["equityRecords"] if (r["check"], r["gradeBand"], r["measure"]) == ("check-1", band, m))
            t = " ".join(rows.nth(i).locator("td").nth(j).text_content().split()); assert t.replace(" ", "") == f"Girls{v['girls']}Boys{v['boys']}Gap{abs(v['boys'] - v['girls'])}", t
    assert not g.evaluate("document.documentElement.scrollWidth>innerWidth"); g.set_viewport_size({"width": 320, "height": 640}); assert not g.evaluate("document.documentElement.scrollWidth>innerWidth")
print("PASS  15 of 15 comparisons match the data file and fit phones from 320 px wide")
