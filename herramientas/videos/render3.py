import math, random, os, sys
from PIL import Image, ImageDraw, ImageFont
from render import *  # noqa
import render as R
from render2 import ell, make_hook, make_outro, GOLD

_ff = {}
def FF(path, size):
    k = (path, size)
    if k not in _ff: _ff[k] = ImageFont.truetype(path, size)
    return _ff[k]
PLI = "/usr/share/fonts/truetype/google-fonts/Poppins-LightItalic.ttf"
PL = "/usr/share/fonts/truetype/google-fonts/Poppins-Light.ttf"

# ---------- icons ----------
def ic_dumbbell(d, cx, cy, s, col):
    w = max(3, int(s*0.08))
    d.line([(cx-s*0.45, cy), (cx+s*0.45, cy)], fill=WHITE, width=w)
    for sx in (-1, 1):
        rr(d, [cx+sx*s*0.45-s*0.08, cy-s*0.32, cx+sx*s*0.45+s*0.08, cy+s*0.32], s*0.04, fill=col)
        rr(d, [cx+sx*s*0.62-s*0.06, cy-s*0.22, cx+sx*s*0.62+s*0.06, cy+s*0.22], s*0.03, fill=col)
def ic_cap(d, cx, cy, s, col):
    d.polygon([(cx, cy-s*0.38), (cx+s*0.62, cy-s*0.12), (cx, cy+s*0.14), (cx-s*0.62, cy-s*0.12)], fill=col)
    d.polygon([(cx-s*0.34, cy+0.0), (cx+s*0.34, cy+0.0), (cx+s*0.34, cy+s*0.3), (cx, cy+s*0.42), (cx-s*0.34, cy+s*0.3)], fill=lc(col, BGC, .3))
    d.line([(cx+s*0.5, cy-s*0.08), (cx+s*0.5, cy+s*0.35)], fill=WHITE, width=max(2, int(s*0.04)))
    ell(d, cx+s*0.5, cy+s*0.38, s*0.06, fill=WHITE)
def ic_wrench(d, cx, cy, s, col):
    w = max(4, int(s*0.13))
    d.line([(cx-s*0.35, cy+s*0.35), (cx+s*0.2, cy-s*0.2)], fill=col, width=w)
    ell(d, cx+s*0.28, cy-s*0.28, s*0.22, fill=col)
    ell(d, cx+s*0.36, cy-s*0.36, s*0.11, fill=lc(BGC, col, .22))
    ell(d, cx-s*0.36, cy+s*0.36, s*0.1, fill=col)
def ic_house(d, cx, cy, s, col):
    d.polygon([(cx-s*0.55, cy-s*0.02), (cx, cy-s*0.5), (cx+s*0.55, cy-s*0.02)], fill=col)
    rr(d, [cx-s*0.4, cy-s*0.05, cx+s*0.4, cy+s*0.45], s*0.04, fill=WHITE)
    rr(d, [cx-s*0.1, cy+s*0.15, cx+s*0.1, cy+s*0.45], s*0.02, fill=col)
def ic_ring(d, cx, cy, s, col):
    w = max(3, int(s*0.08))
    ell(d, cx-s*0.18, cy+s*0.08, s*0.3, outline=col, width=w)
    ell(d, cx+s*0.18, cy+s*0.08, s*0.3, outline=WHITE, width=w)
    d.polygon([(cx-s*0.3, cy-s*0.32), (cx-s*0.18, cy-s*0.48), (cx-s*0.06, cy-s*0.32)], fill=col)
def ic_drop(d, cx, cy, s, col):
    d.polygon([(cx, cy-s*0.5), (cx+s*0.3, cy+s*0.02), (cx-s*0.3, cy+s*0.02)], fill=col)
    ell(d, cx, cy+s*0.12, s*0.33, fill=col)
    ell(d, cx-s*0.1, cy+s*0.12, s*0.08, fill=lc(col, WHITE, .6))

# ---------- A gimnasios ----------
def s_gym(img, d, t):
    header(d, t, 0, "Apps para gimnasios", "Membresías, rutinas y avances", ORANGE); footer(d, t)
    a = eo(P(t, 0.4, 0.7))
    sx0, sy0, sx1, sy1 = phone(img, d, W/2, 1110 + (1-a)*120, 560, 1060, screen_fill=hx("101425"))
    d = ImageDraw.Draw(img); sw = sx1-sx0; mid = (sx0+sx1)/2; BGP = hx("101425")
    d.text((sx0+36, sy0+100), "Hola, Diego", font=F("pb", 42), fill=WHITE, anchor="lm")
    d.text((sx0+36, sy0+145), "Gym Titán · Socio activo", font=F("im", 24), fill=MUTED, anchor="lm")
    # membership card
    k = eo(P(t, 0.9, 0.5))
    cy0 = sy0+190 + (1-k)*30
    rr(d, [sx0+28, cy0, sx1-28, cy0+190], 26, fill=lc(BGP, ORANGE, k))
    d.text((sx0+60, cy0+50), "Membresía mensual", font=F("ib", 28), fill=lc(BGP, WHITE, k), anchor="lm")
    d.text((sx0+60, cy0+95), "Vigente hasta 30 dic", font=F("im", 24), fill=lc(BGP, hx("FFE7D6"), k), anchor="lm")
    rr(d, [sx0+60, cy0+125, sx0+250, cy0+165], 20, fill=lc(BGP, hx("C2410C"), k))
    tc(d, (sx0+155, cy0+145), "Entrada con QR", F("is", 20), lc(BGP, WHITE, k))
    qx, qy = sx1-170, cy0+30
    rr(d, [qx, qy, qx+130, qy+130], 12, fill=lc(BGP, WHITE, k))
    rnd = random.Random(2)
    if k > 0.9:
        for r_ in range(9):
            for c_ in range(9):
                if rnd.random() < 0.5 or (r_ < 3 and c_ < 3) or (r_ < 3 and c_ > 5) or (r_ > 5 and c_ < 3):
                    d.rectangle([qx+11+c_*12, qy+11+r_*12, qx+22+c_*12, qy+22+r_*12], fill=INK)
    # progress ring
    k = eo(P(t, 1.4, 0.5)); p = eio(P(t, 1.6, 1.6))*0.75
    rcx, rcy, R_ = sx0+130, sy0+530, 90
    d.arc([rcx-R_, rcy-R_, rcx+R_, rcy+R_], 0, 360, fill=lc(BGP, hx("252C48"), k), width=20)
    if p > 0.01: d.arc([rcx-R_, rcy-R_, rcx+R_, rcy+R_], -90, -90+360*p, fill=GREEN, width=20)
    tc(d, (rcx, rcy-8), f"{int(24*p/0.75*0.75)}", F("pb", 46), lc(BGP, WHITE, k))
    tc(d, (rcx, rcy+34), "de 24", F("im", 20), lc(BGP, MUTED, k))
    d.text((sx0+250, rcy-30), "Asistencias", font=F("ib", 30), fill=lc(BGP, WHITE, k), anchor="lm")
    d.text((sx0+250, rcy+10), "este mes", font=F("im", 24), fill=lc(BGP, MUTED, k), anchor="lm")
    # routine
    d.text((sx0+36, sy0+680), "Rutina de hoy", font=F("ib", 30), fill=lc(BGP, WHITE, eo(P(t, 2.0, 0.4))), anchor="lm")
    items = ["Sentadilla  4×12", "Press banca  4×10", "Remo  3×12", "Plancha  3×45 s"]
    for i, it in enumerate(items):
        kk = eo(P(t, 2.1+i*0.12, 0.4))
        y = sy0+730 + i*82 + (1-kk)*20
        rr(d, [sx0+28, y, sx1-28, y+68], 18, fill=lc(BGP, hx("1B2140"), kk))
        d.text((sx0+56, y+34), it, font=F("is", 26), fill=lc(BGP, WHITE, kk), anchor="lm")
        done = t > 3.0 + i*0.45
        if done: check(d, sx1-70, y+34, 20)
        else: ell(d, sx1-70, y+34, 20, outline=lc(BGP, MUTED, kk), width=3)
    # streak toast
    k = eo(P(t, 5.0, 0.4))
    if k > 0:
        y = 1250 + (1-k)*40
        rr(d, [230, y, 850, y+100], 50, fill=lc(BGC, WHITE, k))
        ell(d, 290, y+50, 30, fill=ORANGE); d.polygon([(275, y+55), (290, y+22), (305, y+55)], fill=YEL)
        d.text((340, y+50), "¡Racha de 7 días!", font=F("ib", 34), fill=lc(BGC, INK, k), anchor="lm")
    k = eo(P(t, 5.6, 0.5))
    if k > 0: tc(d, (W/2, 1720+(1-k)*20), "Cobros y avisos automáticos", F("ib", 36), lc(BGC, ORANGE, k))

# ---------- B cursos ----------
def s_courses(img, d, t):
    header(d, t, 0, "Plataformas de cursos", "Enseña en línea a tus alumnos", BLUE); footer(d, t)
    a = eo(P(t, 0.4, 0.7))
    x0, x1 = 60, 1020; y0 = 640 + (1-a)*80; y1 = y0 + 760
    shadow(img, (x0, y0, x1, y1), 26)
    rr(d, [x0, y0, x1, y1], 26, fill=lc(BGC, SURF, a))
    if a < 1: return
    d.text((x0+36, y0+50), "Excel desde cero · Lección 4", font=F("pb", 34), fill=INK, anchor="lm")
    # player
    px0, py0, px1, py1 = x0+30, y0+100, x0+590, y0+420
    rr(d, [px0, py0, px1, py1], 18, fill=INK)
    # fake slide inside player
    rr(d, [px0+40, py0+40, px0+330, py0+70], 10, fill=hx("3B4475"))
    for i in range(4):
        rr(d, [px0+40, py0+100+i*40, px0+40+[400, 320, 360, 250][i], py0+118+i*40], 8, fill=hx("2C3463"))
    k = back(P(t, 0.9, 0.4)); playing = t > 1.4
    if not playing and k > 0.1:
        ell(d, (px0+px1)/2, (py0+py1)/2, 50*k, fill=WHITE)
        d.polygon([((px0+px1)/2-14, (py0+py1)/2-22), ((px0+px1)/2-14, (py0+py1)/2+22), ((px0+px1)/2+24, (py0+py1)/2)], fill=BLUE)
    prog = clamp((t-1.4)/4.0)
    rr(d, [px0+20, py1-30, px1-20, py1-22], 4, fill=hx("3B4475"))
    rr(d, [px0+20, py1-30, px0+20+(px1-px0-40)*prog, py1-22], 4, fill=BLUE)
    ell(d, px0+20+(px1-px0-40)*prog, py1-26, 9, fill=WHITE)
    # lesson list
    lessons = ["Introducción", "Celdas y formato", "Fórmulas básicas", "Tablas y filtros", "Gráficas", "Examen final"]
    for i, ls in enumerate(lessons):
        kk = eo(P(t, 1.0+i*0.1, 0.4))
        y = y0+100 + i*64
        cur = i == 3
        rr(d, [x0+610, y, x1-30, y+54], 14, fill=lc(SURF, hx("E2E9FF") if cur else WHITE, kk), outline=lc(SURF, BLUE if cur else LINE, kk), width=2)
        if i < 3 or (i == 3 and t > 5.0): check(d, x0+640, y+27, 15)
        else: ell(d, x0+640, y+27, 15, outline=lc(SURF, INK2, kk), width=3)
        d.text((x0+668, y+27), ls, font=F("is", 24), fill=lc(SURF, INK, kk), anchor="lm")
    # course progress
    pv = 0.5 + 0.17*eo(P(t, 5.0, 0.5))
    d.text((x0+30, y0+480), "Avance del curso", font=F("ib", 28), fill=INK, anchor="lm")
    d.text((x1-30, y0+480), f"{int(pv*100)}%", font=F("ib", 30), fill=BLUE, anchor="rm")
    rr(d, [x0+30, y0+515, x1-30, y0+545], 15, fill=LINE)
    rr(d, [x0+30, y0+515, x0+30+(x1-x0-60)*pv*eo(P(t, 1.2, 0.8)), y0+545], 15, fill=BLUE)
    # quiz row
    for i, (q, ok) in enumerate([("Pregunta 1", True), ("Pregunta 2", True), ("Pregunta 3", True)]):
        kk = back(P(t, 2.4+i*0.25, 0.4))
        if kk < 0.1: continue
        bx = x0+30 + i*310; by = y0+600
        rr(d, [bx, by, bx+290*min(kk, 1), by+110], 18, fill=hx("E8FBF3"), outline=GREEN, width=2)
        if kk > .8:
            d.text((bx+24, by+38), q, font=F("is", 24), fill=INK2, anchor="lm")
            d.text((bx+24, by+76), "Correcta", font=F("ib", 28), fill=hx("059669"), anchor="lm"); check(d, bx+250, by+55, 18)
    # certificate pop
    k = back(P(t, 5.4, 0.5))
    if k > 0.05:
        cx, cy = W/2, 1530
        w2, h2 = 380*k, 130*k
        shadow(img, (cx-w2, cy-h2, cx+w2, cy+h2), 20)
        rr(d, [cx-w2, cy-h2, cx+w2, cy+h2], 20, fill=hx("FFFBEF"), outline=GOLD, width=4)
        if k > .85:
            ell(d, cx-300, cy, 48, fill=GOLD); ell(d, cx-300, cy, 30, fill=hx("FFFBEF")); check(d, cx-300, cy, 22, GOLD)
            d.text((cx-230, cy-38), "Certificado", font=F("pb", 40), fill=INK, anchor="lm")
            d.text((cx-230, cy+20), "Excel desde cero · Ana López", font=F("im", 28), fill=INK2, anchor="lm")
    k = eo(P(t, 6.0, 0.5))
    if k > 0: tc(d, (W/2, 1740+(1-k)*15), "Clases, exámenes y certificados", F("ib", 34), lc(BGC, BLUE, k))

# ---------- C taller ----------
def s_taller(img, d, t):
    header(d, t, 0, "Seguimiento de servicio", "Tu cliente sabe cómo va su equipo", YEL); footer(d, t)
    a = eo(P(t, 0.4, 0.7))
    sx0, sy0, sx1, sy1 = phone(img, d, W/2, 1110 + (1-a)*120, 560, 1060)
    d = ImageDraw.Draw(img)
    d.text((sx0+36, sy0+100), "Taller Hernández", font=F("pb", 40), fill=INK, anchor="lm")
    d.text((sx0+36, sy0+145), "Orden #1042 · Nissan Versa", font=F("im", 26), fill=INK2, anchor="lm")
    steps = [("Recibido", "Lun 9:15"), ("Diagnóstico", "Lun 12:40"), ("En reparación", "Mar 10:05"), ("Listo para entregar", "Mar 17:30")]
    st_times = [1.0, 1.8, 2.6, 3.8]
    lx = sx0+80; y0 = sy0+240; gap = 150
    for i in range(3):
        p = clamp((t - st_times[i]) / (st_times[i+1]-st_times[i]))
        d.line([(lx, y0+i*gap), (lx, y0+(i+1)*gap)], fill=LINE, width=8)
        if p > 0: d.line([(lx, y0+i*gap), (lx, y0+i*gap+gap*eio(p))], fill=GREEN, width=8)
    for i, (nm, tm) in enumerate(steps):
        y = y0+i*gap
        done = t > st_times[i]
        if done:
            kk = back(P(t, st_times[i], 0.35))
            ell(d, lx, y, 28*max(0.1, kk), fill=GREEN if i < 3 else YEL)
            if kk > 0.8: d.line([(lx-12, y), (lx-3, y+10), (lx+13, y-9)], fill=WHITE, width=6)
        else:
            ell(d, lx, y, 26, fill=SURF, outline=LINE, width=5)
        if i == 2 and 2.6 < t < 3.8:
            r = 28 + 14*((t*2) % 1); ell(d, lx, y, r, outline=lc(SURF, GREEN, 1-((t*2) % 1)), width=4)
        d.text((lx+60, y-16), nm, font=F("ib", 30), fill=INK if done else INK2, anchor="lm")
        d.text((lx+60, y+22), tm if done else "Pendiente", font=F("im", 22), fill=INK2, anchor="lm")
    # photo evidence row
    k = eo(P(t, 2.9, 0.5))
    if k > 0:
        d.text((sx0+36, sy0+800), "Fotos del trabajo", font=F("ib", 26), fill=lc(SURF, INK, k), anchor="lm")
        for i in range(3):
            kk = back(P(t, 3.0+i*0.12, 0.4))
            if kk < 0.1: continue
            bx = sx0+36 + i*160; by = sy0+840
            rr(d, [bx, by, bx+140*min(1, kk), by+110], 14, fill=[hx("CBD5E1"), hx("FDE68A"), hx("BFDBFE")][i])
            if kk > .9: ell(d, bx+70, by+55, 26, fill=[INK2, ORANGE, BLUE][i])
    # whatsapp
    k = eo(P(t, 4.3, 0.4))
    if k > 0:
        by = 1240 + (1-k)*40
        rr(d, [140, by, 940, by+130], 30, fill=lc(BGC, WHITE, k))
        ell(d, 210, by+65, 38, fill=lc(WHITE, hx("25D366"), k)); d.line([(193, by+65), (205, by+79), (228, by+53)], fill=WHITE, width=6)
        d.text((270, by+45), "Tu auto ya está listo", font=F("ib", 32), fill=lc(BGC, INK, k), anchor="lm")
        d.text((270, by+88), "Total: $2,350 · Puedes pasar hoy", font=F("im", 26), fill=lc(BGC, INK2, k), anchor="lm")
    k = eo(P(t, 5.2, 0.5))
    if k > 0: tc(d, (W/2, 1720+(1-k)*15), "Autos, celulares, computadoras y más", F("ib", 34), lc(BGC, YEL, k))

# ---------- D inmobiliarias ----------
def house(d, x, y, w, h, wall, roof, k):
    d.polygon([(x+w*0.1, y+h*0.45), (x+w*0.5, y+h*0.12), (x+w*0.9, y+h*0.45)], fill=lc(SURF, roof, k))
    d.rectangle([x+w*0.18, y+h*0.45, x+w*0.82, y+h*0.88], fill=lc(SURF, wall, k))
    d.rectangle([x+w*0.44, y+h*0.62, x+w*0.56, y+h*0.88], fill=lc(SURF, roof, k))
    d.rectangle([x+w*0.25, y+h*0.55, x+w*0.36, y+h*0.66], fill=lc(SURF, hx("BAE6FD"), k))
    d.rectangle([x+w*0.64, y+h*0.55, x+w*0.75, y+h*0.66], fill=lc(SURF, hx("BAE6FD"), k))

def s_inmo(img, d, t):
    header(d, t, 0, "Páginas de propiedades", "Muestra tus casas como se merecen", GREEN); footer(d, t)
    a = eo(P(t, 0.4, 0.7))
    x0, x1 = 60, 1020; y0 = 630 + (1-a)*80; y1 = y0 + 1000
    shadow(img, (x0, y0, x1, y1), 26)
    rr(d, [x0, y0, x1, y1], 26, fill=lc(BGC, SURF, a))
    if a < 1: return
    d.text((x0+36, y0+50), "Inmobiliaria Altavista", font=F("pb", 34), fill=INK, anchor="lm")
    chips = [("Venta", True), ("Renta", False), ("3 recámaras", True), ("Con jardín", False)]
    x = x0+36
    for i, (c, on) in enumerate(chips):
        kk = eo(P(t, 0.9+i*0.08, 0.3)); on = on or (i == 3 and t > 2.2)
        w = d.textlength(c, font=F("is", 24)) + 44
        rr(d, [x, y0+90, x+w, y0+140], 25, fill=lc(SURF, GREEN if on else WHITE, kk), outline=lc(SURF, GREEN if on else LINE, kk), width=2)
        tc(d, (x+w/2, y0+115), c, F("is", 24), lc(SURF, WHITE if on else INK, kk)); x += w + 14
    props = [("Casa en Jaltepec", "$1,850,000", "3 rec · 2 baños", hx("FDE68A"), ORANGE),
             ("Casa La Floresta", "$2,300,000", "3 rec · 3 baños", hx("BBF7D0"), hx("047857")),
             ("Depto. Centro", "$9,500/mes", "2 rec · 1 baño", hx("DDD6FE"), hx("6D28D9")),
             ("Casa Napateco", "$1,420,000", "3 rec · 2 baños", hx("FECACA"), hx("B91C1C"))]
    cw = (x1-x0-72-24)/2
    for i, (nm, pr, info, wall, roof) in enumerate(props):
        kk = eo(P(t, 1.2+i*0.15, 0.5))
        cx = x0+36 + (i % 2)*(cw+24); cy = y0+170 + (i//2)*350 + (1-kk)*40
        rr(d, [cx, cy, cx+cw, cy+330], 20, fill=lc(SURF, WHITE, kk), outline=lc(SURF, LINE, kk), width=2)
        rr(d, [cx+12, cy+12, cx+cw-12, cy+192], 14, fill=lc(SURF, hx("E0F2FE"), kk))
        house(d, cx+12, cy+12, cw-24, 180, wall, roof, kk)
        d.rectangle([cx+12, cy+168, cx+cw-12, cy+192], fill=lc(SURF, hx("86EFAC"), kk))
        d.text((cx+22, cy+228), pr, font=F("ib", 34), fill=lc(SURF, INK, kk), anchor="lm")
        d.text((cx+22, cy+268), nm, font=F("is", 26), fill=lc(SURF, INK, kk), anchor="lm")
        d.text((cx+22, cy+302), info, font=F("im", 22), fill=lc(SURF, INK2, kk), anchor="lm")
        # heart
        if i == 1:
            fav = t > 3.0
            hb = 1 + 0.4*math.sin(math.pi*clamp((t-3.0)/0.3)) if 3.0 < t < 3.3 else 1
            hxp, hyp, s = cx+cw-50, cy+50, 16*hb
            col = PINK if fav else WHITE
            ell(d, hxp-s/2, hyp, s/2+2, fill=col); ell(d, hxp+s/2, hyp, s/2+2, fill=col)
            d.polygon([(hxp-s-2, hyp+3), (hxp+s+2, hyp+3), (hxp, hyp+s+6)], fill=col)
    # map strip with pins
    k = eo(P(t, 3.4, 0.5))
    if k > 0:
        my0 = y1-130; rr(d, [x0+36, my0, x1-36, y1-30], 18, fill=lc(SURF, hx("E5E7EB"), k))
        for i in range(5):
            d.line([(x0+36+i*190, my0), (x0+120+i*190, y1-30)], fill=lc(SURF, WHITE, k), width=10)
        d.line([(x0+36, my0+70), (x1-36, my0+50)], fill=lc(SURF, WHITE, k), width=12)
        for i, px in enumerate([200, 420, 640, 860]):
            kk = back(P(t, 3.6+i*0.15, 0.4))
            if kk < 0.1: continue
            py = my0+40 - (1-min(kk, 1))*60 + (i % 2)*40
            ell(d, px, py+20, 22, fill=[ORANGE, hx("047857"), hx("6D28D9"), hx("B91C1C")][i])
            d.polygon([(px-18, py+30), (px+18, py+30), (px, py+62)], fill=[ORANGE, hx("047857"), hx("6D28D9"), hx("B91C1C")][i])
            ell(d, px, py+20, 8, fill=WHITE)
    k = back(P(t, 4.8, 0.4))
    if k > 0.05:
        rr(d, [W/2-280*k, 1700, W/2+280*k, 1786], 43, fill=GREEN)
        if k > .85: tc(d, (W/2, 1743), "Agendar visita por WhatsApp", F("ib", 32), WHITE)

# ---------- E eventos ----------
def s_evento(img, d, t):
    header(d, t, 0, "Invitaciones digitales", "Bodas, XV años, bautizos y más", PINK); footer(d, t)
    a = eo(P(t, 0.4, 0.7))
    CRM = hx("FAF6EF"); GRN = hx("1F3D33")
    sx0, sy0, sx1, sy1 = phone(img, d, W/2, 1110 + (1-a)*120, 560, 1060, screen_fill=CRM)
    d = ImageDraw.Draw(img); mid = (sx0+sx1)/2
    # floral corners
    for (cx, cy, sgn) in [(sx0+40, sy0+90, 1), (sx1-40, sy1-60, -1)]:
        for i in range(5):
            ang = sgn*0.6*i
            ell(d, cx + math.cos(ang)*40*sgn, cy + math.sin(ang)*40, 18, fill=lc(CRM, [PINK, hx("F9A8D4"), GOLD, hx("86EFAC"), PINK][i], .7))
    k = eo(P(t, 0.9, 0.6))
    tc(d, (mid, sy0+170), "NUESTRA BODA", F("ib", 24), lc(CRM, GOLD, k))
    k = eo(P(t, 1.1, 0.7))
    tc(d, (mid, sy0+250 + (1-k)*20), "Sofía & Daniel", FF(PLI, 62), lc(CRM, GRN, k))
    d.line([(mid-120*k, sy0+310), (mid+120*k, sy0+310)], fill=GOLD, width=3)
    k = eo(P(t, 1.4, 0.5))
    tc(d, (mid, sy0+360), "Sábado 13 · Febrero · 2027", F("is", 28), lc(CRM, GRN, k))
    tc(d, (mid, sy0+402), "Jardín Los Sauces · 5:00 pm", F("im", 24), lc(CRM, INK2, k))
    # countdown
    k = eo(P(t, 1.8, 0.5))
    secs = 59 - int((t*3) % 60)
    vals = [("Días", "77"), ("Horas", "14"), ("Min", "32"), ("Seg", f"{secs:02d}")]
    cw = (sx1-sx0-80-36)/4
    for i, (lbl, v) in enumerate(vals):
        bx = sx0+40 + i*(cw+12); by = sy0+460
        rr(d, [bx, by, bx+cw, by+120], 18, fill=lc(CRM, GRN, k))
        tc(d, (bx+cw/2, by+48), v, F("pb", 44), lc(GRN, WHITE, k))
        tc(d, (bx+cw/2, by+92), lbl, F("im", 20), lc(GRN, hx("BFD8CC"), k))
    # buttons
    for i, (lbl, col) in enumerate([("Ver ubicación", GRN), ("Mesa de regalos", GRN)]):
        kk = eo(P(t, 2.2+i*0.12, 0.4))
        bx = sx0+40 + i*((sx1-sx0-80)/2+10); bw = (sx1-sx0-80)/2-10; by = sy0+620
        rr(d, [bx, by, bx+bw, by+70], 35, outline=lc(CRM, col, kk), width=3, fill=CRM)
        tc(d, (bx+bw/2, by+35), lbl, F("is", 23), lc(CRM, col, kk))
    k = back(P(t, 2.6, 0.4))
    tap = 3.6
    if k > 0.05:
        by = sy0+720; bw = (sx1-sx0-80)/2*k
        conf = t > tap
        pr = 1 - 0.08*math.sin(math.pi*clamp((t-tap)/0.25)) if tap < t < tap+0.25 else 1
        rr(d, [mid-bw*pr, by, mid+bw*pr, by+86*pr], 43, fill=GREEN if conf else GOLD)
        if k > .85: tc(d, (mid, by+43), "¡Asistencia confirmada!" if conf else "Confirmar asistencia", F("ib", 28), WHITE)
    if 2.9 < t < 3.8:
        m = eio(P(t, 2.9, 0.6)); fx = lerp(sx1-40, mid+60, m); fy = lerp(sy1-60, sy0+760, m)
        ell(d, fx, fy, 26, fill=lc(CRM, MUTED, .55))
    # confirmed counter outside
    k = eo(P(t, 3.9, 0.5))
    if k > 0:
        n = int(126*eo(P(t, 3.9, 1.6)))
        y = 1460 + (1-k)*40
        rr(d, [250, y, 830, y+100], 50, fill=lc(BGC, WHITE, k))
        check(d, 310, y+50, 28)
        d.text((360, y+50), f"Confirmados: {n} invitados", font=F("ib", 32), fill=lc(BGC, INK, k), anchor="lm")
    # petals
    rnd = random.Random(9)
    for i in range(14):
        st = rnd.uniform(0, 6); p = ((t - st) / 4.0) % 1
        if t < st: continue
        x = rnd.uniform(60, 1020) + math.sin(p*7+i)*40; y = 560 + p*1300
        s = rnd.uniform(8, 14)
        ell(d, x, y, s, fill=lc(BGC, [PINK, hx("F9A8D4"), GOLD][i % 3], 0.55))
    k = eo(P(t, 5.4, 0.5))
    if k > 0: tc(d, (W/2, 1730+(1-k)*15), "Se comparte por WhatsApp", F("ib", 36), lc(BGC, PINK, k))

# ---------- F reparto ----------
def s_reparto(img, d, t):
    header(d, t, 0, "Pedidos y entregas", "Rutas y pedidos en un solo lugar", CYAN); footer(d, t)
    a = eo(P(t, 0.4, 0.7))
    x0, x1 = 60, 1020; y0 = 630 + (1-a)*80; y1 = y0 + 640
    shadow(img, (x0, y0, x1, y1), 26)
    rr(d, [x0, y0, x1, y1], 26, fill=lc(BGC, hx("E8EEF5"), a))
    if a < 1: return
    MAP = hx("E8EEF5")
    for i in range(6): d.line([(x0+80+i*170, y0+20), (x0+40+i*170, y1-20)], fill=WHITE, width=16)
    for j in range(4): d.line([(x0+20, y0+90+j*150), (x1-20, y0+110+j*150)], fill=WHITE, width=16)
    rr(d, [x0+640, y0+340, x0+860, y0+460], 20, fill=hx("CDEBD3"))
    route = [(x0+120, y0+560), (x0+130, y0+410), (x0+380, y0+390), (x0+370, y0+250), (x0+600, y0+230), (x0+610, y0+100), (x0+860, y0+90)]
    stops = [1, 3, 4, 6]
    seglen = [math.dist(route[i], route[i+1]) for i in range(len(route)-1)]; tot = sum(seglen)
    p = eio(P(t, 1.5, 4.0))*tot
    # draw full route faint, traveled strong
    d.line(route, fill=hx("B9C7DB"), width=10, joint="curve")
    acc = 0; trav = [route[0]]; pos = route[0]
    for i, L in enumerate(seglen):
        if acc + L <= p: trav.append(route[i+1]); acc += L; pos = route[i+1]
        else:
            f = (p-acc)/L; pos = (lerp(route[i][0], route[i+1][0], f), lerp(route[i][1], route[i+1][1], f)); trav.append(pos); break
    if len(trav) > 1: d.line(trav, fill=CYAN, width=10, joint="curve")
    # stop pins
    reached = 0
    for n, si in enumerate(stops):
        sp = route[si]; kk = back(P(t, 0.9+n*0.12, 0.4))
        dist_to = sum(seglen[:si])
        ok = p >= dist_to - 1
        reached += ok
        if kk < 0.1: continue
        col = GREEN if ok else ORANGE
        ell(d, sp[0], sp[1]-40, 26*min(1, kk), fill=col)
        d.polygon([(sp[0]-20, sp[1]-30), (sp[0]+20, sp[1]-30), (sp[0], sp[1])], fill=col)
        tc(d, (sp[0], sp[1]-40), str(n+1), F("ib", 26), WHITE)
    # depot
    rr(d, [route[0][0]-34, route[0][1]-26, route[0][0]+34, route[0][1]+26], 10, fill=INK)
    tc(d, route[0], "Base", F("ib", 18), WHITE)
    # truck
    if t > 1.3:
        tx, ty = pos
        rr(d, [tx-30, ty-22, tx+18, ty+14], 6, fill=BLUE); rr(d, [tx+18, ty-12, tx+36, ty+14], 5, fill=hx("1E40AF"))
        ell(d, tx-16, ty+16, 8, fill=INK); ell(d, tx+22, ty+16, 8, fill=INK)
    # orders list
    orders = [("Garrafón ×2", "Calle Hidalgo 14"), ("Garrafón ×1", "Av. Juárez 220"), ("Garrafón ×3", "Fracc. Las Torres"), ("Garrafón ×2", "Col. Centro")]
    ly = y1 + 40
    for n, (o, addr) in enumerate(orders):
        kk = eo(P(t, 0.9+n*0.12, 0.4))
        y = ly + n*96 + (1-kk)*20
        rr(d, [x0, y, x1, y+82], 20, fill=lc(BGC, CARD, kk))
        ok = n < reached
        ell(d, x0+50, y+41, 22, fill=lc(CARD, GREEN if ok else ORANGE, kk))
        tc(d, (x0+50, y+41), str(n+1), F("ib", 22), WHITE)
        d.text((x0+95, y+41), o, font=F("ib", 28), fill=lc(CARD, WHITE, kk), anchor="lm")
        d.text((x0+330, y+41), addr, font=F("im", 26), fill=lc(CARD, MUTED, kk), anchor="lm")
        d.text((x1-30, y+41), "Entregado" if ok else "En camino", font=F("is", 24), fill=lc(CARD, GREEN if ok else ORANGE, kk), anchor="rm")

VIDEOS = {
    "06_gimnasios": [
        ("hook", make_hook(ic_dumbbell, ORANGE, "¿Tienes gimnasio", "o eres coach?", "Ten a tus socios siempre al día"), 2.6),
        ("demo", s_gym, 7.0),
        ("cierre", make_outro("¿Lo armamos", "para tu gym?", "Platiquemos lo que necesitas.", ["Membresías y pagos", "Rutinas y avances", "Tu marca en la app"]), 5.5)],
    "07_cursos_en_linea": [
        ("hook", make_hook(ic_cap, BLUE, "¿Das clases", "o cursos?", "Llévalos a internet"), 2.6),
        ("demo", s_courses, 7.2),
        ("cierre", make_outro("¿Quieres enseñar", "en línea?", "Te ayudo a montarlo paso a paso.", ["Videos y lecciones", "Exámenes y certificados", "Tus alumnos, tu plataforma"]), 5.5)],
    "08_talleres_y_reparaciones": [
        ("hook", make_hook(ic_wrench, YEL, "¿Tienes taller", "o reparas equipos?", "Menos llamadas de “¿ya está?”"), 2.6),
        ("demo", s_taller, 6.8),
        ("cierre", make_outro("¿Te sirve algo", "así?", "Lo adaptamos a tu taller.", ["Órdenes de servicio", "Avisos por WhatsApp", "Historial de cada cliente"]), 5.5)],
    "09_inmobiliarias": [
        ("hook", make_hook(ic_house, GREEN, "¿Vendes o rentas", "casas?", "Que se vean bien en internet"), 2.6),
        ("demo", s_inmo, 6.6),
        ("cierre", make_outro("¿Platicamos", "de tu página?", "Con tus propiedades y tu estilo.", ["Fotos, precios y filtros", "Ubicación en mapa", "Contacto directo"]), 5.5)],
    "10_eventos_invitaciones": [
        ("hook", make_hook(ic_ring, PINK, "¿Tienes un evento", "especial?", "Bodas, XV años, bautizos"), 2.6),
        ("demo", s_evento, 6.8),
        ("cierre", make_outro("¿Hacemos", "tu invitación?", "A tu gusto y con tus fotos.", ["Cuenta regresiva", "Confirmación de invitados", "Ubicación y regalos"]), 5.5)],
    "11_reparto_a_domicilio": [
        ("hook", make_hook(ic_drop, CYAN, "¿Haces entregas", "a domicilio?", "Agua, gas, comida y más"), 2.6),
        ("demo", s_reparto, 6.6),
        ("cierre", make_outro("¿Organizamos", "tus entregas?", "Platiquemos cómo trabajas hoy.", ["Pedidos en un solo lugar", "Rutas más rápidas", "Clientes informados"]), 5.5)],
}

if __name__ == "__main__":
    mode = sys.argv[1]
    OUT3 = os.path.join(R.OUT, "v3"); os.makedirs(OUT3, exist_ok=True)
    if mode == "stills":
        tts = [float(x) for x in os.environ.get("TT", "6.0").split(",")]
        for vname, scenes in VIDEOS.items():
            for sname, fn, dur in scenes:
                if sname == "demo":
                    for tt in tts: R.frame(fn, min(tt, dur-0.35), dur).save(os.path.join(OUT3, f"still_{vname}_{tt}.jpg"), quality=85)
                if sname == "hook" and os.environ.get("HOOK"):
                    R.frame(fn, 2.2, dur).save(os.path.join(OUT3, f"still_{vname}_hook.jpg"), quality=85)
    else:
        R.OUT = OUT3
        only = sys.argv[2:]
        for vname, scenes in VIDEOS.items():
            if only and vname not in only: continue
            for sname, fn, dur in scenes: R.render(f"{vname}__{sname}", fn, dur)
