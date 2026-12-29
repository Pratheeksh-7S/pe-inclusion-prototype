"""Activity toolkit: a teacher browses all three grade bands, sees the adaptations and records effort for the class."""
from playwright.sync_api import sync_playwright
import re, sys
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8123/index.html"
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={"width": 360, "height": 740})
    def show(r): g.goto("about:blank"); g.goto(URL + "#" + r); g.wait_for_selector("h1"); g.wait_for_timeout(100)
    show("activities"); D = g.evaluate("PE.D"); fits = lambda: not g.evaluate("document.documentElement.scrollWidth>innerWidth")
    for band in ("g1-3", "g4-6", "g7-10"):
        g.click(f'[data-do=actBand][data-v="{band}"]'); g.wait_for_timeout(400); want = [a["title"] for a in D["activities"] if a["gradeBand"] == band]
        assert want and g.locator(".card b").all_inner_texts() == want and fits(), band
    for a in D["activities"]:
        show("activity-" + a["id"]); t = g.inner_text("#view"); assert all(s in t for s in a["steps"]) and all(v in t for v in a["adaptations"].values()) and "ability, fitness or confidence" in t and a["reflectionQuestion"] in t and fits(), a["id"]
        assert g.evaluate("Math.min(...[...document.querySelectorAll('.steps li, .adapt dd')].map(e => parseFloat(getComputedStyle(e).fontSize)))") >= 16, "steps must be readable on a phone"
        form = g.locator("[data-form=effort]"); assert form.locator("input[type=text], input[type=number], textarea, select").count() == 0 and "Simulated data" in form.inner_text(); rows = form.locator("ul li").count()
        for k, word in (("effort", "effort"), ("improvement", "improvement"), ("teamwork", "teamwork")):
            g.locator(f'[data-form=effort] label:has(input[value={k}])').click(); g.click("text=Save class record"); g.wait_for_selector(".ok"); assert f"recognised for {word}" in g.inner_text(".ok")
            g.click("[data-do=undoEffort]"); g.wait_for_selector(".ok", state="detached"); assert form.locator("ul li").count() == rows
        assert g.evaluate("PE.store.effort.length") == 0 and not re.search(r"\b(rank|score:|top student|fastest|winner)\b", t, re.I)
print("PASS  6 activities in 3 grade bands show steps and adaptations, and effort, improvement and teamwork are recorded for the class only")
