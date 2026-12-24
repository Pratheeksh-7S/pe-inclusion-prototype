"""Student voice, from a fictional concern to the later check. Looks for anything that could show who answered:
on screen, in the web address, in the browser's log, in saved records, in cookies and in what the page sends."""
from playwright.sync_api import sync_playwright
import json, re, sys
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8123/index.html"
THEMES = ("judgement", "equipment", "unsafe_space", "period_discomfort")
with sync_playwright() as p:
    b = p.chromium.launch()
    for t in THEMES:
        c = b.new_context(viewport={"width": 360, "height": 740}); g = c.new_page(); log, urls, sent = [], [], []
        g.on("console", lambda m: log.append(m.text)); g.on("framenavigated", lambda f: urls.append(f.url)); g.on("request", lambda r: sent.append((r.method, r.url)))
        g.goto(URL); g.locator(".door[data-v=student]").click(); g.wait_for_selector("form")
        # The student is asked for nothing but one choice
        assert g.locator("input:not([type=radio]), textarea, select").count() == 0
        g.check(f'input[value="{t}"]'); g.click("text=Send my answer"); g.wait_for_selector(".picks"); g.locator(".picks .card").first.click(); g.click("text=Send my vote"); g.wait_for_selector("text=Thank you")
        student_urls = [u for u in urls if "#" in u]; g.click("text=Finish")
        saved = json.loads(g.evaluate("localStorage.getItem('everyone-plays-1')")); tab = g.evaluate("JSON.stringify(sessionStorage)")
        assert saved["voice"] == {t: 1} and saved["votes"] == {"act-01": 1} and not saved["plans"] and not saved["effort"], saved
        assert not re.search(r"\d{10,}", json.dumps(saved)), "a time was saved"
        assert t not in tab and not any(t in u for u in student_urls) and not log and not c.cookies()
        assert all(m == "GET" for m, _ in sent) and not any(t in u for _, u in sent)
        # Staff see a theme, choose a response and check again later
        g.locator(".door[data-v=teacher]").click(); g.locator(".tile").nth(2).click(); g.wait_for_selector(".rows")
        assert g.inner_text(".sim") == "Simulated data" and "81 answers" in g.inner_text(".head")
        g.click(f'a[href="#theme-{t}"]'); g.wait_for_selector(".sunpic"); assert g.locator(".sunpic a, .sunpic button, .sunpic title").count() == 0
        notice = "not medical or counselling advice" in g.inner_text("#view"); assert notice == (t in ("judgement", "period_discomfort")), t
        if notice:  # the teacher's note, and a lesson for the right grades
            box = g.inner_text(".guide"); assert "For a teacher to guide" in box and ("Grades 4-6, 7-10." if t == "period_discomfort" else "Grades 1-3, 4-6, 7-10.") in box and ("Do not ask anyone about their own periods" if t == "period_discomfort" else "Nobody has to share a personal story") in box
        g.click("text=Choose a response >> nth=-1"); g.wait_for_selector(".act"); assert ("not medical" in g.inner_text("#view")) == notice; g.locator(".act").first.click(); g.click("text=Start this action"); g.click("text=Skip ahead"); g.wait_for_selector("[data-do=tab]")
        assert re.fullmatch(r"(1 fewer student|\d+ fewer students) said this", " ".join(g.inner_text("h1").split())) and g.inner_text("caption").startswith("Simulated data") and g.locator(".path li").nth(2).get_attribute("aria-current") == "step"
        assert not g.evaluate("document.documentElement.scrollWidth>innerWidth"); c.close()
print("PASS  4 of 4 concerns go from an anonymous answer to a theme, a response and a later check, and nothing shows who sent them")
