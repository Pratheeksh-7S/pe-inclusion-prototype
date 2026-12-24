"""School leader chart: each row names the measure, girls and boys for a screen reader."""
from playwright.sync_api import sync_playwright
import sys
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8123/index.html"
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={"width": 360, "height": 740})
    def show(r): g.goto("about:blank"); g.goto(URL + "#" + r); g.wait_for_selector("h1"); g.wait_for_timeout(100)
    show("progress"); rows = [x.replace("\n", " ") for x in g.locator(".db").all_text_contents()]
    assert len(rows) == 15 and all("Girls " in r and "Boys " in r for r in rows), rows
    assert "Girls 62%, Boys 74%" in rows[0]; assert not g.evaluate("document.documentElement.scrollWidth>innerWidth")
    # Empty state, then one journey started, then all the examples
    assert "No action has been started yet" in g.inner_text(".strip") and g.locator(".loopcard").count() == 0
    show("act-access-g4-6-equipment"); g.locator(".act").first.click(); g.click("text=Start this action"); g.wait_for_timeout(300); show("progress")
    card = g.inner_text(".loopcard"); assert all(w in card for w in ("Simulated data", "Problem", "What the school did", "Later check", "Not checked yet")), card
    assert "Student voice: no action started yet" in g.inner_text(".strip") and g.locator(".strip a[href='#voice']").count() == 1
    g.click("[data-do=resetAll]"); g.click("[data-do=loadExamples]"); g.wait_for_selector(".loopcard"); cards = g.locator(".loopcard").all_inner_texts()
    assert len(cards) == 3 and all("Simulated data" in c and "\u2192" in c for c in cards) and any("Equal access" in c for c in cards) and any("Student voice" in c for c in cards), cards
    assert "does not prove" in g.inner_text(".notice") and g.locator(".strip").count() == 0 and not g.evaluate("document.documentElement.scrollWidth>innerWidth")
print("PASS  15 of 15 chart rows name girls and boys in words, and each journey shows its problem, action and later check on one card, labelled simulated")
