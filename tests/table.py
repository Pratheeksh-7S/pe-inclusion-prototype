"""Access dashboard: 15 comparisons by grade and gender match the data file, are explained, and still read without colour."""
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
    # Explained, labelled and free of rankings
    t = g.inner_text(".whole"); assert "Simulated data" in t and "does not explain why" in t and "No student is listed, scored or ranked" in t and not any(w in t.lower() for w in ("best", "worst", "ranking", "top "))
    assert all(x["meaning"] in t for x in D["equityMeasures"])
    # Without colour: girls and boys differ by shape and by a word for screen readers
    marks = g.locator(".whole td").first; assert marks.locator("svg circle").count() == 1 and marks.locator("svg rect").count() == 1 and marks.locator(".sr").all_text_contents() == ["Girls", "Boys"]
    show("progress"); f = g.inner_text(".dash .fair"); assert "ranked" in f and "does not explain why" in f and not g.evaluate("document.documentElement.scrollWidth>innerWidth")
print("PASS  15 of 15 comparisons match the data file, are explained, read without colour and fit phones from 320 px wide")
