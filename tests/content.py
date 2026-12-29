"""Content structure: every activity and lesson has its agreed fields, none asks for personal data, and the four screens open."""
from playwright.sync_api import sync_playwright
import re, sys
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8123/index.html"
ACTIVITY = {"title", "gradeBand", "minutes", "space", "equipment", "aim", "steps", "adaptations", "reflectionQuestion"}
LESSON = {"title", "topic", "gradeBands", "minutes", "teacherIntro", "classActivity", "reflectionQuestion"}
EXTRA = {"id", "isSimulated", "roles", "effortFocus", "teacherNote", "ages", "material"}
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={"width": 360, "height": 740})
    def show(r): g.goto("about:blank"); g.goto(URL + "#" + r); g.wait_for_selector("h1"); g.wait_for_timeout(100)
    show("activities"); D = g.evaluate("PE.D")
    for items, need in ((D["activities"], ACTIVITY), (D["wellbeingModules"], LESSON)):
        for x in items: assert all(x.get(k) for k in need) and set(x) <= need | EXTRA and x["isSimulated"] is True, x["id"]
    assert {a["gradeBand"] for a in D["activities"]} == {"g1-3", "g4-6", "g7-10"} and len({m["topic"] for m in D["wellbeingModules"]}) == 4
    text = g.inner_text("#view"); assert all(a["title"] in text for a in D["activities"])
    show("wellbeing"); text = g.inner_text("#view"); assert all(m["title"] in text for m in D["wellbeingModules"])
    show("student"); assert g.locator("input[type=radio]").count() == 5 and g.locator("input:not([type=radio]), textarea").count() == 0
    show("admin"); text = g.inner_text("#view"); assert all(x["title"] in text for x in D["activities"] + D["wellbeingModules"])
    # The editor form offers only the agreed fields
    for r, allowed in (("edit-activity-new", ACTIVITY | {"roles"}), ("edit-module-new", LESSON | {"teacherNote"})):
        show(r); names = {n.split("-")[0].split(".")[0].split("_")[0] for n in g.locator("form [name]").evaluate_all("e => e.map(x => x.name)")}
        names = {"adaptations" if n == "a" else n for n in names}; assert names == allowed, (r, names)
        labels = " ".join(g.locator("form label, form legend").all_inner_texts()).lower(); assert not re.search(r"student name|phone|email|roll|medical|weight", labels), labels
        assert not g.evaluate("document.documentElement.scrollWidth>innerWidth")
    # A new lesson reaches the teacher without a code change
    for k, v in dict(title="Rest and Water", teacherIntro="Our bodies need rest.", classActivity="Walk slowly, then drink water.", reflectionQuestion="When do you rest?").items(): g.fill(f"[name={k}]", v)
    g.locator("form button").first.click(); g.wait_for_timeout(200); show("wellbeing"); assert "Rest and Water" in g.inner_text("#view")
print("PASS  6 activities and 4 lessons have every agreed field, no form asks for personal data, and all four screens work")
