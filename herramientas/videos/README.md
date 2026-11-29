# Generador de videos DigiPyme

Videos verticales 1080×1920 a 30 fps, dibujados cuadro por cuadro con Pillow y codificados con ffmpeg. Los efectos de sonido se sintetizan con numpy/scipy (sin derechos de autor).

| Archivo | Qué hace |
|---|---|
| `render.py` | Base: colores, fuentes, utilidades de animación, maquetas (celular, navegador) y las escenas del video de servicios. `python3 render.py stills` (cuadros de prueba) / `python3 render.py video` |
| `render2.py` | Videos por público 01–05 (gancho → demo → cierre) |
| `render3.py` | Videos por público 06–11 |
| `sfx.py` | Síntesis de efectos (whoosh, pop, click, ding, campana, caja registradora, golpe, chispas, fondo suave) y mezcla |
| `build.py`, `build3.py` | Une escenas, coloca los efectos en sus tiempos (`SC`) y genera el MP4 final en `out/final/` |

Flujo: ejecutar desde esta carpeta → `python3 render2.py video` → `python3 build.py` → copiar de `out/final/` a `material videos/`.

Para un video nuevo: escribir la escena como función `s_nombre(img, d, t)` (ver ejemplos en `render3.py`), registrarla en `VIDEOS`, revisar cuadros con `stills`, agregar sus efectos en `SC` del build y renderizar.

Requisitos: `ffmpeg`, `pip install pillow numpy scipy`, fuentes Poppins e Inter en `/usr/share/fonts/truetype/google-fonts/` y `/usr/share/fonts/opentype/inter/` (o cambiar las rutas en `render.py`).
