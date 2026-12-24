"""Student voice with a small group: no screen may show its total or let staff work it out."""
from playwright.sync_api import sync_playwright
import sys
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8123/index.html"
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={"width": 360, "height": 740})
    def show(r): g.goto("about:blank"); g.goto(URL + "#" + r); g.wait_for_selector("h1"); g.wait_for_timeout(100)
    def small(first, later):  # serves a copy of the data with small totals
        def reply(r):
            d = r.fetch().json(); d["voiceTotals"][0]["counts"]["period_discomfort"] = first; d["voiceTotals"][1]["counts"]["period_discomfort"] = later; r.fulfill(json=d)
        g.unroute("**/pe-sample-data.json"); g.route("**/pe-sample-data.json", reply)
    small(7, 6); show("voice"); t = g.inner_text("#view"); assert t.count("Hidden, because") == 2 and "\n7\n" not in t, t
    assert g.locator('a[href="#theme-period_discomfort"]').count() == 0
    assert t.startswith("What students told us") and "About 80 answers" in t and "75" not in t, t  # the exact total is 75
    show("theme-judgement"); assert "28 of about 80" in g.inner_text("#view")
    show("theme-period_discomfort"); t = g.inner_text("#view"); assert "Hidden" in t and "7 of" not in t and g.locator("#view svg").count() == 0
    show("act-voice-period_discomfort"); assert "7 of" not in g.inner_text("#view")
    small(12, 6); show("act-voice-period_discomfort"); g.locator(".act").first.click(); g.click("text=Start this action"); g.click("text=Skip ahead"); g.wait_for_selector("[data-do=tab]"); t = g.inner_text("#view")
    assert "Hidden" in g.inner_text("h1") and "6 of" not in t and "fewer" not in t; cells = [x.split("\t")[-1] for x in g.inner_text("tbody").split("\n")]; assert cells.count("Hidden") == 2 and "6" not in cells, cells
    show("progress"); assert "6 of" not in g.inner_text(".loop") and "Hidden" in g.inner_text(".loop"); show("voice"); assert "to 6" not in g.inner_text("#view")
print("PASS  A total under 10 stays hidden on the list, theme, action, later check and school leader screens")
