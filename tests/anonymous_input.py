"""A student answers and votes without giving any detail. The teacher sees grouped totals only."""
from playwright.sync_api import sync_playwright
import json, sys
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8123/index.html"
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={"width": 360, "height": 740})
    def show(r): g.goto("about:blank"); g.goto(URL + "#" + r); g.wait_for_selector("h1"); g.wait_for_timeout(100)
    show("student"); box = g.inner_text(".anon"); assert "no name, login, phone number or email" in box and "no box to write in" in box
    assert g.locator("input:not([type=radio]), textarea, select").count() == 0
    choices = " ".join(g.locator("fieldset").inner_text().split()).lower(); assert all(w in choices for w in ("judged", "equipment", "unsafe", "periods")), choices
    assert not g.evaluate("document.documentElement.scrollWidth>innerWidth")
    g.locator(".act").first.click(); g.click("text=Send my answer"); g.wait_for_selector(".picks"); g.locator(".picks .card").nth(2).click(); g.click("text=Send my vote"); g.wait_for_selector("text=Thank you")
    show("voice"); t = " ".join(g.inner_text("#view").split()); assert "81 answers" in t and "25 votes" in t and t.count("Simulated data") >= 2, t
    # A new game with few votes is left out, and the page says why
    def few(r): d = r.fetch().json(); [v.update(votes=4) for v in d["activityVotes"] if v["activity"] == "act-06"]; r.fulfill(json=d)
    g.route("**/pe-sample-data.json", few); show("voice"); t = g.inner_text(".few"); assert "fewer than 10 votes" in t and g.locator(".vote").count() == 3 and "Choose Your Circuit" in t, t
print("PASS  A student answers and votes with no personal details, and the teacher sees only grouped totals")
