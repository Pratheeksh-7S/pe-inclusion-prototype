"""Makes everyone-plays-offline.html: the whole site in one file that opens with a double-click."""
import base64, json, pathlib, re, sys
R = pathlib.Path(__file__).resolve().parent.parent
b64 = lambda p: base64.b64encode((R / p).read_bytes()).decode()
css = re.sub(r"url\(\.\./(fonts/[^)]+)\)", lambda m: f"url(data:font/woff2;base64,{b64(m[1])})", (R / "css/site.css").read_text())
bundle = {"D": json.loads((R / "data/pe-sample-data.json").read_text()), "C": json.loads((R / "data/content.en.json").read_text()), "sizes": json.loads((R / "art/sizes.json").read_text()), "counts": json.loads((R / "art/story/count.json").read_text())}
art = {p.stem: f"data:image/webp;base64,{b64(p.relative_to(R))}" for p in sorted((R / "art").glob("*.webp"))}
art.update({"story-" + p.stem: f"data:image/webp;base64,{b64(p.relative_to(R))}" for p in sorted((R / "art/story").glob("*.webp"))})
html = (R / "index.html").read_text()
html = html.replace('<link rel="stylesheet" href="css/site.css">', f"<style>{css}</style>")
html = re.sub(r'<script src="(js/[^"]+)"></script>', lambda m: "<script>" + (R / m[1]).read_text() + "</script>", html)
safe = lambda x: json.dumps(x, ensure_ascii=False).replace("</", "<\\/")
swap = f'<script type="application/json" id="bundle">{safe(bundle)}</script>\n<script>PE.pictures={safe(art)};PE.boot();</script>'
html = html.replace("<script>PE.boot();</script>", swap)
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else R / "everyone-plays-offline.html")
out.write_text(html); print(out, out.stat().st_size // 1024, "KB")
