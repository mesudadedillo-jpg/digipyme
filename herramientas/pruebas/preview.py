"""Genera la miniatura preview.webp (640x400) de una app para la sección de demos.
Uso: python3 herramientas/pruebas/preview.py apps/restaurante/ "#menu" [query]
Requiere web/ servido en http://localhost:8766"""
import asyncio, sys, shutil
from pathlib import Path
from playwright.async_api import async_playwright
from PIL import Image

async def main(ruta, hsh="", query=""):
    chrome = shutil.which("google-chrome") or shutil.which("chromium")
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=chrome) if chrome else await p.chromium.launch()
        pg = await (await b.new_context(viewport={"width": 1280, "height": 800})).new_page()
        await pg.goto(f"http://localhost:8766/{ruta}{query}{hsh}", wait_until="networkidle")
        await pg.evaluate("document.querySelector('.demo-bar')?.remove()")
        await pg.wait_for_timeout(600)
        await pg.screenshot(path="/tmp/prev.png")
        await b.close()
    out = Path(__file__).resolve().parents[2] / "web" / ruta / "preview.webp"
    Image.open("/tmp/prev.png").convert("RGB").resize((640, 400), Image.LANCZOS).save(out, quality=72, method=6)
    print("Listo:", out)

asyncio.run(main(*sys.argv[1:]))
