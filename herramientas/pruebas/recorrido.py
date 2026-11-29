"""Revisión rápida de una o varias apps en celular (390x844) y PC (1366x860):
errores de consola, desbordes horizontales y capturas en /tmp/capturas/.
Uso: python3 herramientas/pruebas/recorrido.py apps/restaurante/ apps/barberia/
Requiere web/ servido en http://localhost:8766"""
import asyncio, sys, shutil, os
from playwright.async_api import async_playwright

async def main(rutas):
    os.makedirs("/tmp/capturas", exist_ok=True)
    chrome = shutil.which("google-chrome") or shutil.which("chromium")
    problemas = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=chrome) if chrome else await p.chromium.launch()
        for ruta in rutas:
            for nombre, w, h, mob in [("movil", 390, 844, True), ("pc", 1366, 860, False)]:
                ctx = await b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2 if mob else 1, is_mobile=mob, has_touch=mob)
                pg = await ctx.new_page(); errores = []
                pg.on("console", lambda m: errores.append(m.text) if m.type == "error" else None)
                pg.on("pageerror", lambda e: errores.append(str(e)))
                await pg.goto(f"http://localhost:8766/{ruta}", wait_until="networkidle")
                vistas = await pg.eval_on_selector_all("[data-view]", "els => els.map(e => e.dataset.view)")
                for v in (vistas or [""]):
                    if v: await pg.evaluate(f"location.hash = '#{v}'"); await pg.wait_for_timeout(350)
                    ancho = await pg.evaluate("document.documentElement.scrollWidth")
                    slug = ruta.strip('/').replace('/', '_')
                    await pg.screenshot(path=f"/tmp/capturas/{slug}_{nombre}_{v or 'inicio'}.jpg", quality=70, full_page=True)
                    if ancho > w: problemas += 1; print(f"  DESBORDE {ruta}#{v} {nombre}: {ancho}px > {w}px")
                for e in errores: problemas += 1; print(f"  ERROR {ruta} {nombre}: {e}")
                await ctx.close()
        await b.close()
    print("Sin problemas" if not problemas else f"{problemas} problema(s)")

asyncio.run(main(sys.argv[1:] or ["apps/restaurante/"]))
