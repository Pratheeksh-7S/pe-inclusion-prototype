"""Wellbeing lessons: four topics, each with words, an activity, a question, advice for every grade band and the support notice."""
from playwright.sync_api import sync_playwright
import sys
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8123/index.html"
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={"width": 360, "height": 740}); g.goto(URL); g.wait_for_selector(".door"); D = g.evaluate("PE.D")
    assert {m["topic"] for m in D["wellbeingModules"]} == {"nutrition", "mental_health", "menstrual_health", "physical_fitness"}
    for m in D["wellbeingModules"]:
        g.goto("about:blank"); g.goto(URL + "#module-" + m["id"]); g.wait_for_selector("h1"); t = g.inner_text("#view")
        for part in [D["wellbeingNotice"], m["teacherIntro"], m["classActivity"], m["reflectionQuestion"], m["teacherNote"], *m["ages"].values(), *m.get("material", {}).get("lines", [])]: assert part in t, (m["id"], part)
        assert list(m["ages"]) == m["gradeBands"], m["id"]; assert g.locator("#view input, #view textarea").count() == 0; assert not g.evaluate("document.documentElement.scrollWidth>innerWidth")
    assert "g1-3" not in next(m for m in D["wellbeingModules"] if m["topic"] == "menstrual_health")["gradeBands"]
print("PASS  4 of 4 lessons have words, an activity, a question, advice for each grade band and the support notice")
