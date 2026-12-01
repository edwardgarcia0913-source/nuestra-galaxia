"""Genera la versión estática en docs/ para GitHub Pages.
Ejecútalo cada vez que cambies fotos, canción, fecha o mensajes en app.py."""
import json, os, shutil
from app import app

OUT = "docs"
shutil.rmtree(OUT, ignore_errors=True)
shutil.copytree("static", f"{OUT}/static")
open(f"{OUT}/.nojekyll", "w").close()

c = app.test_client()
html = c.get("/").get_data(as_text=True)
html = html.replace('"/static/', '"static/')
open(f"{OUT}/index.html", "w", encoding="utf-8").write(html)

d = c.get("/api/datos").get_json()
if d["cancion"]:
    d["cancion"] = d["cancion"].lstrip("/")
for f in d["fotos"]:
    f["src"] = f["src"].lstrip("/")
json.dump(d, open(f"{OUT}/datos.json", "w", encoding="utf-8"), ensure_ascii=False)

p = f"{OUT}/static/app.js"
js = open(p, encoding="utf-8").read().replace("fetch('/api/datos')", "fetch('datos.json')")
open(p, "w", encoding="utf-8").write(js)
print("Listo: carpeta docs/ generada")
