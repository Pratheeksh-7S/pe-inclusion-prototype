"""Actions: every measure has suggestions, and they follow the direction of the gap."""
from playwright.sync_api import sync_playwright
import sys
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8123/index.html"
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={"width": 360, "height": 740})
    def show(r): g.goto("about:blank"); g.goto(URL + "#" + r); g.wait_for_selector("h1"); g.wait_for_timeout(100)
    show("gaps"); ids = [m["id"] for m in g.evaluate("PE.D.equityMeasures")]
    for band in ("g1-3", "g4-6", "g7-10"):
        for m in ids: show(f"act-access-{band}-{m}"); assert g.locator(".act").count() == 3 and "gap" in g.inner_text(".head"), (band, m); w = g.inner_text(".why"); assert g.evaluate("m => PE.C.journey.reasons[m]", m) in w, (band, m); assert "simulated data" in w and "not a guaranteed fix" in w and ("girls get less" in w or "boys get less" in w) and not g.evaluate("document.documentElement.scrollWidth>innerWidth"), (band, m, w)
    def swap(r): d = r.fetch().json(); [x["values"].update(girls=76, boys=44) for x in d["equityRecords"] if x["measure"] == "space"]; r.fulfill(json=d)
    g.route("**/pe-sample-data.json", swap); show("act-access-g4-6-space"); t = g.inner_text("#view"); assert "boys get less" in t and "Let girls choose" not in t and g.locator(".act").count() == 2
print("PASS  15 of 15 gaps give the reason for that measure and offer three of them, and an action for girls is left out when boys get less")
