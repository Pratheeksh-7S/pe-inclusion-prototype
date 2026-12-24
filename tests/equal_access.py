"""Equal access: the gap, its breakdown and the later check are labelled as simulated, steps are marked, and later numbers match the data."""
from playwright.sync_api import sync_playwright
import sys
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8123/index.html"
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={"width": 360, "height": 740})
    for band in ("g1-3", "g4-6", "g7-10"):
        for m in ("space", "equipment", "activity_time", "leadership", "competitions"):
            g.goto("about:blank"); g.goto(f"{URL}#gap-{band}-{m}"); g.wait_for_selector("h1")
            assert g.inner_text(".sim") == "Simulated data" and g.inner_text("caption").startswith("Simulated data")
            step = lambda n: g.locator(".path li").nth(n - 1).get_attribute("aria-current") == "step"; assert step(1)
            g.click(".btns >> text=Choose an action"); g.wait_for_selector(".act"); assert step(2)
            g.locator(".act").first.click(); g.click("text=Start this action"); g.click("text=Skip ahead"); g.wait_for_selector("[data-do=tab]")
            assert g.inner_text(".sim") == "Simulated data" and g.inner_text("caption").startswith("Simulated data"), (band, m)
            D = g.evaluate("PE.D"); v = lambda c, x: next(r["values"] for r in D["equityRecords"] if (r["check"], r["gradeBand"], r["measure"]) == (c, x, m)); assert step(3)
            for i, x in enumerate(("g1-3", "g4-6", "g7-10")):
                a, z = v("check-1", x), v("check-2", x); assert g.locator(".more tbody tr").nth(i).inner_text().split("\t")[1:] == [f"{a[k]} → {z[k]}" for k in ("girls", "boys")] + [f"{abs(a['boys'] - a['girls'])} → {abs(z['boys'] - z['girls'])}"], (x, m)
            assert g.locator(".more caption").inner_text().startswith("Simulated data")
            assert not g.evaluate("document.documentElement.scrollWidth>innerWidth")
print("PASS  15 of 15 gaps and later checks are labelled as simulated data, with steps and grade breakdowns that match the data file")
