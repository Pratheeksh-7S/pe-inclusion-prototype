"""Adaptations: every activity explains them and gives all four kinds."""
from playwright.sync_api import sync_playwright
import sys
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8123/index.html"
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={"width": 360, "height": 740})
    def show(r): g.goto("about:blank"); g.goto(URL + "#" + r); g.wait_for_selector("h1"); g.wait_for_timeout(100)
    for i in range(1, 7): show(f"activity-act-0{i}"); assert "ability, fitness or confidence" in g.inner_text("#view") and g.locator(".adapt dt").count() == 4, i
print("PASS  6 of 6 activities explain the adaptations and give all four kinds")
