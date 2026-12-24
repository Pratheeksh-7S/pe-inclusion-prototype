"""Runs both journeys and every role in a phone-sized browser and compares the screens with the data file.
Usage: start a server in the project folder (python -m http.server 8123), then: python tests/journeys.py"""
import json, pathlib, sys
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8123/index.html"
D = json.loads((pathlib.Path(__file__).resolve().parent.parent / "data/pe-sample-data.json").read_text())
R = {(r["check"], r["gradeBand"], r["measure"]): r["values"] for r in D["equityRecords"]}
gap = lambda *k: abs(R[k]["boys"] - R[k]["girls"])
done = []
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={"width": 360, "height": 740}); g = c.new_page(); errors = []
    g.on("pageerror", lambda e: errors.append(str(e))); g.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    def fits(): assert not g.evaluate("document.documentElement.scrollWidth>innerWidth"), "wider than the phone: " + g.url
    def tap(s): g.locator(s).first.click(); g.wait_for_timeout(50); fits()
    def h1(): return g.inner_text("h1")
    def ok(t): done.append(t)
    g.goto(URL); g.wait_for_selector(".door"); fits()
    g.wait_for_timeout(2500); assert g.inner_text("#count").startswith("6 of 22"); g.evaluate("scrollTo(0,document.querySelector('#story').offsetHeight-innerHeight)"); g.wait_for_timeout(600); assert g.inner_text("#count").startswith("22 of 22") and "count again" in g.inner_text(".beat.on"); fits()
    ok("Opening scene: the counter goes from 6 to 22 as you scroll")
    # Journey 1: equal access, all 15 grade and measure pairs
    tap('.door[data-v=teacher]'); tap('.tile >> nth=0')
    for band in ("g1-3", "g4-6", "g7-10"):
        for m in ("space", "equipment", "activity_time", "leadership", "competitions"):
            a, z = gap("check-1", band, m), gap("check-2", band, m); unit = "minute" if m == "activity_time" else "point"
            tap(f'[data-do=gapsBand][data-v="{band}"]'); tap(f'.rows a[href="#gap-{band}-{m}"]')
            assert f"{a}-{unit} gap" in g.inner_text(".big.n"); assert g.inner_text("tr.sel td:last-child") == str(a)
            tap(".btns >> text=Choose an action"); tap("text=Start this action"); assert "Pick one" in g.inner_text(".err")
            tap(".act"); tap("text=Start this action"); assert h1() == "Action started"
            tap("text=Skip ahead"); assert f"{a - z} {unit}s smaller" in h1(), h1(); tap('[data-do=tab][data-v=start]'); tap('[data-do=tab][data-v=later]'); tap("text=Keep this action going")
            assert "Continuing" in g.inner_text(f'.rows a[href="#later-access-{band}-{m}"]')
    ok("Equal access: 15 of 15 grade and measure pairs, gaps match the data file")
    # Journey 2: student voice, every barrier
    counts = D["voiceTotals"][0]["counts"]; later = D["voiceTotals"][1]["counts"]; sent = 0
    for t in [t["id"] for t in D["voiceThemes"]]:
        tap("text=Change role"); tap(".door[data-v=student]")
        assert g.locator("input[type=text],input[type=email],input[type=tel],textarea").count() == 0
        tap("text=Send my answer"); assert "Pick one" in g.inner_text(".err")
        g.check(f'input[value="{t}"]'); tap("text=Send my answer"); g.locator(".picks .card").nth(sent).click(); tap("text=Send my vote"); assert h1() == "Thank you"; sent += 1; tap("text=Finish")
        tap(".door[data-v=teacher]"); tap('.tile >> nth=2'); assert f"{80 + sent} answers" in g.inner_text(".head")
        if t == "no_barrier": continue
        tap(f'.rows a[href="#theme-{t}"]'); assert f"{counts[t] + 1} of {80 + sent}" in g.inner_text(".head")
        tap(".btns >> text=Choose a response"); tap(".act"); tap("text=Start this action"); tap("text=Skip ahead"); d = counts[t] + 1 - later[t]
        assert h1().startswith(f"{d} fewer"), h1(); tap("text=Keep this action going")
    ok("Student voice: 4 of 4 barriers, from anonymous answer to later check")
    s = g.evaluate("localStorage.getItem('everyone-plays-1')"); v = json.loads(s)
    assert all(isinstance(n, int) for n in [*v["voice"].values(), *v["votes"].values()]) and sum(v["voice"].values()) == sent; assert "student" not in g.url and sorted(v) == sorted(["plans", "voice", "votes", "effort", "activities", "modules"])
    ok("Privacy: answers are stored only as counts, with no text, name or time")
    # Equity form
    g.goto(URL + "#record"); g.wait_for_selector("form"); tap("text=Show me the gaps"); assert "enter a number" in g.inner_text(".err")
    tap("text=Fill in an example"); g.fill('[name="leadership|girls"]', "50"); tap("text=Show me the gaps"); assert "add up to 100" in g.inner_text(".err"); g.fill('[name="leadership|girls"]', "30"); g.uncheck("[name=size]"); tap("text=Show me the gaps"); assert "group size" in g.inner_text(".err"); g.check("[name=size]"); tap("text=Show me the gaps"); assert "Your gaps" in h1()
    ok("Equity-check form: catches missing numbers, wrong totals and small groups")
    # Toolkit and class record
    tap("#tabs >> text=Activities"); assert g.locator(".card").count() == 6; tap('[data-do=actBand][data-v="g7-10"]'); assert g.locator(".card").count() == 2; tap(".card"); tap("text=Save class record"); assert "70% took part" in g.inner_text(".ok"); ok("Activities: filter, steps, adaptations and class record")
    tap("#tabs >> text=Wellbeing"); assert g.locator(".lesson").count() == 4 and "not medical" in g.inner_text(".notice"); tap(".lesson"); assert "not medical" in g.inner_text(".notice"); ok("Wellbeing: 4 lessons, each with the advice notice")
    # Editor, with unsafe text
    tap("text=Change role"); tap(".door[data-v=admin]"); tap("text=Add an activity"); tap("text=Save"); assert "Fill in" in g.inner_text(".err")
    for f in ("space", "equipment", "aim", "steps", "a_space", "a_task", "a_equipment", "a_people", "reflectionQuestion"): g.fill(f"[name={f}]", "Test text")
    g.fill("[name=title]", "<img src=x onerror=alert(1)> Catch"); tap("text=Save"); tap("text=See it as a teacher"); assert h1() == "<img src=x onerror=alert(1)> Catch"
    g.goto(URL + "#edit-activity-act-01"); g.wait_for_selector("form"); g.fill("[name=title]", "Animal Walk"); tap("text=Save"); tap("#tabs >> text=Activities"); tap("[data-do=actBand][data-v=all]"); assert "Animal Walk" in g.inner_text(".cards") and g.locator(".card").count() == 7; ok("Editor: add and change content, unsafe text stays harmless")
    # School leader
    tap("text=Change role"); tap(".door[data-v=leader]"); assert g.locator(".loopcard").count() == 19; tap("[data-do=dash][data-v=c2]"); tap("text=Clear everything I tried"); assert "No action" in g.inner_text(".strip"); tap("text=Load the three"); assert g.locator(".loopcard").count() == 3 and "28 of 80 answers" in g.inner_text(".loop"); ok("School leader: empty state, 3 examples and all 5 measures")
    g.reload(); g.wait_for_selector(".loopcard"); g.go_back(); g.go_forward(); g.wait_for_selector(".loopcard"); ok("Refresh and the phone's Back button work")
    # Every screen: size, tap targets, image text
    for r in ("", "teacher", "gaps", "gap-g4-6-space", "record", "activities", "activity-act-05", "voice", "theme-judgement", "wellbeing", "module-well-03", "student", "student-vote", "student-thanks", "progress", "admin", "edit-module-new", "nonsense", "activity-nope"):
        g.goto("about:blank"); g.goto(URL + "#" + r); g.wait_for_selector("h1"); fits()
        small = g.evaluate("[...document.querySelectorAll('button,.btn,#tabs a,select,input[type=text],input[type=number]')].filter(e=>e.offsetParent&&e.offsetHeight<44).map(e=>e.outerHTML.slice(0,80))"); assert not small, (r, small)
        assert g.evaluate("[...document.images].every(i=>i.hasAttribute('alt'))"); g.wait_for_timeout(120); assert g.evaluate("[...document.images].every(i=>i.complete&&i.naturalWidth)"), r
    ok("19 addresses: no sideways scrolling, buttons at least 44 px tall, all pictures load")
    assert not errors, errors
print("\n".join("PASS  " + d for d in done)); print("No browser errors")
