import math, random, os, sys, subprocess
from PIL import Image, ImageDraw, ImageFilter
from render import *  # noqa
import render as R

def ell(d, cx, cy, r, **kw):
    if r >= 1: d.ellipse([cx-r, cy-r, cx+r, cy+r], **kw)

# ---------------- icons for hooks ----------------
def ic_plate(d, cx, cy, s, col):
    ell(d, cx, cy, s*0.5, fill=col); ell(d, cx, cy, s*0.36, fill=lc(col, WHITE, .35)); ell(d, cx, cy, s*0.22, fill=col)
    w = max(3, int(s*0.05))
    d.line([(cx-s*0.75, cy-s*0.45), (cx-s*0.75, cy+s*0.5)], fill=WHITE, width=w)
    for k in (-1, 0, 1): d.line([(cx-s*0.75+k*s*0.06, cy-s*0.45), (cx-s*0.75+k*s*0.06, cy-s*0.2)], fill=WHITE, width=max(2, w//2))
    d.line([(cx+s*0.75, cy-s*0.45), (cx+s*0.75, cy+s*0.5)], fill=WHITE, width=w)
    d.pieslice([cx+s*0.68, cy-s*0.5, cx+s*0.86, cy-s*0.05], 270, 90, fill=WHITE)
def ic_scissors(d, cx, cy, s, col):
    w = max(3, int(s*0.07))
    ell(d, cx-s*0.25, cy+s*0.35, s*0.16, outline=col, width=w); ell(d, cx+s*0.25, cy+s*0.35, s*0.16, outline=col, width=w)
    d.line([(cx-s*0.15, cy+s*0.22), (cx+s*0.3, cy-s*0.5)], fill=WHITE, width=w)
    d.line([(cx+s*0.15, cy+s*0.22), (cx-s*0.3, cy-s*0.5)], fill=WHITE, width=w)
def ic_mega(d, cx, cy, s, col):
    d.polygon([(cx-s*0.45, cy-s*0.12), (cx+s*0.35, cy-s*0.45), (cx+s*0.35, cy+s*0.45), (cx-s*0.45, cy+s*0.12)], fill=col)
    rr(d, [cx-s*0.6, cy-s*0.15, cx-s*0.4, cy+s*0.15], s*0.04, fill=WHITE)
    for k in (-1, 0, 1):
        d.line([(cx+s*0.5, cy+k*s*0.3), (cx+s*0.7, cy+k*s*0.42)], fill=WHITE, width=max(3, int(s*0.05)))
def ic_bulb(d, cx, cy, s, col):
    ell(d, cx, cy-s*0.12, s*0.4, fill=col)
    rr(d, [cx-s*0.18, cy+s*0.2, cx+s*0.18, cy+s*0.5], s*0.05, fill=WHITE)
    for a in range(5):
        ang = math.radians(200 + a*35)
        d.line([(cx+math.cos(ang)*s*0.55, cy-s*0.12+math.sin(ang)*s*0.55), (cx+math.cos(ang)*s*0.72, cy-s*0.12+math.sin(ang)*s*0.72)], fill=YEL, width=max(3, int(s*0.05)))
def ic_book(d, cx, cy, s, col):
    rr(d, [cx-s*0.4, cy-s*0.5, cx+s*0.4, cy+s*0.5], s*0.06, fill=col)
    for k in range(4):
        y = cy-s*0.2+k*s*0.18
        d.line([(cx-s*0.2, y), (cx+s*0.28, y)], fill=WHITE, width=max(2, int(s*0.04)))
    for k in range(4):
        ell(d, cx-s*0.4, cy-s*0.35+k*s*0.23, s*0.06, fill=WHITE)

def make_hook(icon, col, l1, l2, sub):
    def fn(img, d, t):
        a = back(P(t, 0.1, 0.6))
        s = 230*a
        if s > 6:
            ell(d, W/2, 640, s*0.85, fill=lc(BGC, col, .22))
            icon(d, W/2, 640, s, col)
        b = eo(P(t, 0.5, 0.6)); c = eo(P(t, 0.75, 0.6)); e = eo(P(t, 1.2, 0.6))
        tc(d, (W/2, 930+(1-b)*40), l1, F("pb", 78), lc(BGC, WHITE, b))
        tc(d, (W/2, 1035+(1-c)*40), l2, F("pb", 78), lc(BGC, col, c))
        tc(d, (W/2, 1170+(1-e)*30), sub, F("pm", 46), lc(BGC, MUTED, e))
        k = eio(P(t, 1.5, 0.5))
        if k > 0:
            ay = 1300 + 20*math.sin(t*6)
            d.polygon([(W/2-34, ay), (W/2+34, ay), (W/2, ay+40)], fill=lc(BGC, col, k))
        footer(d, t)
    return fn

def make_outro(l1, l2, sub, items):
    def fn(img, d, t):
        a = eo(P(t, 0.1, 0.6)); b = eo(P(t, 0.5, 0.6)); c = back(P(t, 1.1, 0.6)); e = eo(P(t, 1.5, 0.6))
        tc(d, (W/2, 500+(1-a)*30), l1, F("pb", 78), lc(BGC, WHITE, a))
        tc(d, (W/2, 603+(1-a)*30), l2, F("pb", 78), lc(BGC, WHITE, a))
        tc(d, (W/2, 718+(1-b)*20), sub, F("pm", 44), lc(BGC, MUTED, b))
        f = F("pb", 110); w1 = d.textlength("Digi", font=f); w2 = d.textlength("Pyme", font=f)
        x = W/2-(w1+w2)/2
        d.text((x, 900+(1-b)*30), "Digi", font=f, fill=lc(BGC, WHITE, b), anchor="lm")
        d.text((x+w1, 900+(1-b)*30), "Pyme", font=f, fill=lc(BGC, CYAN, b), anchor="lm")
        if c > 0.05:
            bw = 380*c; by = 1110
            rr(d, [W/2-bw, by-60, W/2+bw, by+60], 60, fill=hx("25D366"))
            if c > .85:
                d.ellipse([W/2-bw+40, by-30, W/2-bw+100, by+30], outline=WHITE, width=6)
                d.polygon([(W/2-bw+46, by+22), (W/2-bw+38, by+40), (W/2-bw+60, by+30)], fill=WHITE)
                tc(d, (W/2+30, by), "Escríbeme por WhatsApp", F("ib", 42), WHITE)
        tc(d, (W/2, 1260+(1-e)*20), "775 360 2078", F("ix", 64), lc(BGC, WHITE, e))
        for i, it in enumerate(items):
            k = eo(P(t, 2.0+i*0.2, 0.5))
            yy = 1430 + i*80
            f2 = F("is", 38); tw = d.textlength(it, font=f2)
            x0 = W/2 - (tw+60)/2
            if k > 0: check(d, x0+20, yy, 20, lc(BGC, GREEN, k))
            d.text((x0+60, yy), it, font=f2, fill=lc(BGC, WHITE, k), anchor="lm")
    return fn

GOLD = hx("E8B04B")

# ---------------- V1 restaurantes: diseño de menú ----------------
def s_menu(img, d, t):
    header(d, t, 0, "Diseño de menús", "De tu boceto a un menú profesional", ORANGE); footer(d, t)
    # sketch paper (0.4 - 2.4) then transform
    tr = eio(P(t, 2.3, 0.6))
    if tr < 1:
        a = eo(P(t, 0.4, 0.5))
        px0, py0 = 230, 640 + (1-a)*60
        k = 1 - tr
        cx, cy = 540, py0+450
        w2, h2 = 310*k + 310*(1-k)*0, 440*k
        if w2 > 5:
            rr(d, [cx-w2, cy-h2, cx+w2, cy+h2], 10, fill=lc(BGC, hx("FBF6E9"), a))
            ink = hx("3B3B6B")
            sc = P(t, 0.9, 1.3)
            lines = [(0.12, 0.7, 6), (0.26, 0.5, 3), (0.34, 0.6, 3), (0.42, 0.45, 3), (0.55, 0.55, 6), (0.66, 0.5, 3), (0.74, 0.62, 3), (0.82, 0.4, 3)]
            for i, (yy, ln, wd) in enumerate(lines):
                p = clamp(sc*len(lines) - i)
                if p <= 0: continue
                y = cy-h2 + yy*2*h2
                x0 = cx-w2*0.75; x1 = x0 + 2*w2*ln*p*0.75
                pts = [(x, y + 5*math.sin(x*0.08+i)) for x in range(int(x0), int(max(x0+2, x1)), 6)]
                if len(pts) > 1: d.line(pts, fill=lc(hx("FBF6E9"), ink, a), width=max(2, int(wd*k)))
                if wd == 3 and p > 0.9:
                    tc(d, (cx+w2*0.65, y), "$", F("pb", int(34*k)+1), lc(hx("FBF6E9"), ink, a))
            tc(d, (cx, cy+h2+50), "Tu boceto", F("is", 34), lc(BGC, MUTED, a*k))
    if tr > 0:
        # sparkle ring
        if tr < 1:
            for i in range(12):
                ang = i*math.pi/6; r = 120 + 420*tr
                ell(d, 540+math.cos(ang)*r, 1090+math.sin(ang)*r*1.2, 10*(1-tr), fill=GOLD)
        k = tr
        mx0, my0, mx1, my1 = 540-400*k, 1090-470*k, 540+400*k, 1090+470*k
        if k > 0.05:
            shadow(img, (mx0, my0, mx1, my1), 20)
            rr(d, [mx0, my0, mx1, my1], 20, fill=hx("0E0E10"), outline=GOLD, width=3)
        if k >= 1:
            ink = hx("0E0E10")
            ins = 24
            rr(d, [mx0+ins, my0+ins, mx1-ins, my1-ins], 12, outline=lc(ink, GOLD, .5), width=2)
            tc(d, (540, my0+110), "La Cocina", F("pb", 66), GOLD)
            tc(d, (540, my0+175), "DE DOÑA MARY", F("ib", 30), lc(ink, WHITE, .8))
            d.line([(440, my0+220), (640, my0+220)], fill=GOLD, width=3)
            secs = [("TACOS", [("Pastor", "$18"), ("Suadero", "$20"), ("Campechano", "$22")]),
                    ("ANTOJITOS", [("Gringa", "$45"), ("Quesadilla", "$35")]),
                    ("BEBIDAS", [("Agua de jamaica", "$25"), ("Café de olla", "$20")])]
            y = my0+290; n = 0
            for sname, items in secs:
                kk = eo(P(t, 3.0 + n*0.12, 0.4))
                tc(d, (mx0+80, y), sname, F("ib", 34), lc(ink, ORANGE, kk), "lm"); y += 58; n += 1
                for nm, pr in items:
                    kk = eo(P(t, 3.0 + n*0.12, 0.4)); n += 1
                    col = lc(ink, WHITE, kk)
                    d.text((mx0+80 + (1-kk)*-20, y), nm, font=F("im", 30), fill=col, anchor="lm")
                    tw = d.textlength(nm, font=F("im", 30))
                    for dx in range(int(mx0+90+tw), int(mx1-170), 16):
                        ell(d, dx, y+8, 2.2, fill=lc(ink, MUTED, kk*0.6))
                    d.text((mx1-80, y), pr, font=F("ib", 32), fill=lc(ink, GOLD, kk), anchor="rm")
                    y += 50
                y += 26
    # badges
    k = eo(P(t, 5.6, 0.5))
    if k > 0:
        for i, (txt, col) in enumerate([("Impreso", ORANGE), ("Digital", CYAN), ("Con QR", YEL)]):
            kk = back(P(t, 5.6+i*0.15, 0.4))
            if kk < 0.05: continue
            cx = 240 + i*300; cy = 1700
            rr(d, [cx-120*kk, cy-40, cx+120*kk, cy+40], 40, fill=lc(BGC, col, .25), outline=col, width=3)
            if kk > .8: tc(d, (cx, cy), txt, F("ib", 34), WHITE)

# ---------------- V2 citas ----------------
def s_agenda(img, d, t):
    header(d, t, 0, "Agenda en línea", "Tus clientes reservan solos, 24/7", CYAN); footer(d, t)
    a = eo(P(t, 0.4, 0.7))
    x0, x1 = 70, 1010; y0 = 620 + (1-a)*60; y1 = y0 + 880
    shadow(img, (x0, y0, x1, y1), 26)
    rr(d, [x0, y0, x1, y1], 26, fill=lc(BGC, SURF, a))
    if a < 1: return
    d.text((x0+36, y0+55), "Barbería El Filo · Semana", font=F("pb", 36), fill=INK, anchor="lm")
    days = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]
    gx0 = x0+120; gw = (x1-30-gx0)/6; gy0 = y0+130; rh = 70
    for i, dd in enumerate(days):
        tc(d, (gx0+gw*i+gw/2, gy0-20), dd, F("ib", 26), INK2)
    hours = ["10:00", "11:00", "12:00", "13:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00"]
    for j, h in enumerate(hours):
        y = gy0 + j*rh
        d.text((x0+30, y+rh/2), h, font=F("im", 22), fill=INK2, anchor="lm")
        d.line([(gx0, y), (x1-30, y)], fill=LINE, width=2)
    rnd = random.Random(3)
    names = ["Luis", "Carlos", "Ana", "Mario", "Iván", "Sofi", "Beto", "Raúl", "Jorge", "Paty", "Toño", "Emi"]
    cols = [BLUE, PINK, GREEN, ORANGE, hx("A78BFA"), CYAN]
    slots = [(c, r) for c in range(6) for r in range(len(hours))]
    rnd.shuffle(slots)
    slots = slots[:34]
    booked = 0
    for idx, (c, r) in enumerate(slots):
        st = 1.2 + idx*0.11
        k = back(P(t, st, 0.3))
        if k < 0.05: continue
        booked += 1
        bx = gx0 + c*gw + 5; by = gy0 + r*rh + 5
        cxm, cym = bx + (gw-10)/2, by + (rh-10)/2
        hw, hh = (gw-10)/2*min(k, 1.05), (rh-10)/2*min(k, 1.05)
        col = cols[idx % 6]
        rr(d, [cxm-hw, cym-hh, cxm+hw, cym+hh], 10, fill=lc(col, WHITE, .15))
        if k > 0.8: d.text((bx+12, cym), names[idx % len(names)], font=F("is", 22), fill=WHITE, anchor="lm")
    # counter
    k = eo(P(t, 1.0, 0.4))
    rr(d, [x1-300, y0+28, x1-30, y0+84], 28, fill=lc(SURF, CYAN, k))
    tc(d, (x1-165, y0+56), f"{booked} citas", F("ib", 28), lc(CYAN, WHITE, k))
    # whatsapp bubble
    for n, (st, msg) in enumerate([(2.6, "Nueva cita: Luis · Jue 17:00"), (4.4, "Recordatorio enviado a 12 clientes")]):
        k = eo(P(t, st, 0.4)) - eo(P(t, st+1.5, 0.4))
        if k > 0.02:
            by = 1530 + (1-k)*80
            rr(d, [140, by, 940, by+120], 30, fill=lc(BGC, WHITE, k))
            ell(d, 210, by+60, 38, fill=lc(WHITE, hx("25D366"), k))
            d.line([(193, by+60), (205, by+74), (228, by+48)], fill=WHITE, width=6)
            d.text((270, by+60), msg, font=F("is", 32), fill=lc(BGC, INK, k), anchor="lm")
    k = eo(P(t, 6.4, 0.5))
    if k > 0:
        tc(d, (W/2, 1600+(1-k)*20), "Menos llamadas, cero citas olvidadas", F("ib", 38), lc(BGC, CYAN, k))

# ---------------- V3 spots publicitarios ----------------
def s_spot(img, d, t):
    header(d, t, 0, "Spots publicitarios", "Videos para Reels, TikTok y estados", PINK); footer(d, t)
    a = eo(P(t, 0.4, 0.7))
    cy = 1060 + (1-a)*100
    sx0, sy0, sx1, sy1 = phone(img, d, W/2, cy, 500, 880, screen_fill=hx("2A0F3D"))
    d = ImageDraw.Draw(img)
    mid = (sx0+sx1)/2; sh = sy1-sy0
    # story progress bars
    for i in range(3):
        bx0 = sx0+30 + i*((sx1-sx0-60)/3); bx1 = bx0 + (sx1-sx0-60)/3 - 8
        rr(d, [bx0, sy0+70, bx1, sy0+76], 3, fill=hx("5A3A70"))
        p = clamp((t-0.8)/2.0 - i)
        if p > 0: rr(d, [bx0, sy0+70, bx0+(bx1-bx0)*p, sy0+76], 3, fill=WHITE)
    # radial burst bg
    k0 = eo(P(t, 1.0, 0.4))
    if k0 > 0:
        for i in range(16):
            ang = i*math.pi/8 + t*0.4
            r1 = 600
            pts = [(mid, sy0+sh*0.42), (mid+math.cos(ang)*r1, sy0+sh*0.42+math.sin(ang)*r1), (mid+math.cos(ang+0.18)*r1, sy0+sh*0.42+math.sin(ang+0.18)*r1)]
            pts = [(max(sx0+20, min(sx1-20, x)), max(sy0+90, min(sy1-20, y))) for x, y in pts]
            d.polygon(pts, fill=lc(hx("2A0F3D"), hx("4A1A66"), k0))
    # slam 2x1
    s = P(t, 1.2, 0.35)
    if s > 0:
        sc = 3.0 - 2.0*eo(s)
        shake = (1-clamp((t-1.55)/0.4))*14 if t > 1.55 else 0
        ox = math.sin(t*90)*shake; oy = math.cos(t*80)*shake
        f = F("pb", max(10, int(190*sc)))
        col = lc(hx("2A0F3D"), YEL, eo(s))
        tc(d, (mid+ox+6, sy0+sh*0.40+oy+8), "2x1", f, lc(hx("2A0F3D"), hx("C2410C"), eo(s)))
        tc(d, (mid+ox, sy0+sh*0.40+oy), "2x1", f, col)
    k = eo(P(t, 1.9, 0.4))
    if k > 0:
        rr(d, [mid-210, sy0+sh*0.55-38 + (1-k)*30, mid+210, sy0+sh*0.55+38 + (1-k)*30], 10, fill=lc(hx("2A0F3D"), PINK, k))
        tc(d, (mid, sy0+sh*0.55 + (1-k)*30), "SOLO ESTE VIERNES", F("ib", 36), lc(PINK, WHITE, k))
    k = back(P(t, 2.4, 0.5))
    if k > 0.05:
        cx, cyy = mid, sy0+sh*0.72
        r = 70*k
        ell(d, cx-60, cyy, r, fill=ORANGE); ell(d, cx+60, cyy, r, fill=ORANGE)
        if k > .8: tc(d, (cx, cyy+100), "Hamburguesas · Burger Lalo", F("is", 28), WHITE)
    # confetti
    if t > 2.6:
        rnd = random.Random(5)
        for i in range(40):
            st = 2.6 + rnd.random()*0.4; p = (t - st)/2.2
            if not (0 < p < 1): continue
            x = mid + (rnd.random()-0.5)*420 + math.sin(p*8+i)*20
            y = sy0+100 + p*(sh-140)*rnd.uniform(0.6, 1.0)
            c = [YEL, PINK, CYAN, GREEN, ORANGE][i % 5]
            w = 10; rot = p*8 + i
            pts = [(x+math.cos(rot+q*math.pi/2)*w, y+math.sin(rot+q*math.pi/2)*w*0.5) for q in range(4)]
            d.polygon(pts, fill=c)
    # editor timeline below
    k = eo(P(t, 0.8, 0.5))
    ty = sy1 + 70
    rr(d, [110, ty, 970, ty+120], 22, fill=lc(BGC, CARD, k))
    clips = [(0.0, 0.25, BLUE), (0.25, 0.55, PINK), (0.55, 0.8, YEL), (0.8, 1.0, GREEN)]
    for i, (c0, c1, col) in enumerate(clips):
        kk = eo(P(t, 0.9+i*0.1, 0.3))
        x0 = 140 + c0*800; x1 = 140 + c1*800 - 6
        rr(d, [x0, ty+22, x0+(x1-x0)*kk, ty+62], 8, fill=col)
        rr(d, [x0, ty+72, x0+(x1-x0)*kk, ty+98], 6, fill=lc(CARD, col, .4))
    if t > 0.9:
        ph = 140 + 800*clamp((t-0.9)/6.0)
        d.line([(ph, ty+10), (ph, ty+110)], fill=WHITE, width=4)
        d.polygon([(ph-12, ty+4), (ph+12, ty+4), (ph, ty+20)], fill=WHITE)

# ---------------- V4 marca desde cero ----------------
def s_brand(img, d, t):
    header(d, t, 0, "Tu marca desde cero", "Logo, colores, tarjetas y perfil", YEL); footer(d, t)
    steps = ["Logo", "Colores", "Tarjeta", "Redes"]
    active = 0 if t < 2.6 else 1 if t < 3.6 else 2 if t < 5.0 else 3
    for i, s in enumerate(steps):
        k = eo(P(t, 0.5+i*0.1, 0.4))
        cx = 210 + i*220; cy = 620
        on = i <= active and t > 0.9
        ell(d, cx-60, cy, 22, fill=lc(BGC, YEL if on else CARD2, k))
        tc(d, (cx-60, cy), str(i+1), F("ib", 24), lc(BGC, INK if on else MUTED, k))
        d.text((cx-30, cy), s, font=F("is", 30), fill=lc(BGC, WHITE if on else MUTED, k), anchor="lm")
    BRN = hx("6B3E26"); CRM = hx("F6EBDD"); TEAL = hx("2BB3A3")
    # logo drawing
    lp = P(t, 0.9, 1.4)
    lx, ly = 540, 900
    mv = eio(P(t, 3.6, 0.6))  # logo moves to make room
    lx = lerp(540, 300, mv); ly = lerp(900, 840, mv); ls = lerp(1.0, 0.6, mv)
    if lp > 0:
        r = 170*ls
        ell(d, lx, ly, r+8, fill=lc(BGC, CRM, eo(lp)))
        d.arc([lx-r, ly-r, lx+r, ly+r], -90, -90 + 360*eo(lp), fill=BRN, width=int(10*ls)+1)
        if lp > 0.5:
            k = eo((lp-0.5)*2)
            # cup
            cw = 90*ls
            rr(d, [lx-cw, ly-20*ls, lx+cw*0.7, ly+70*ls], 20*ls, fill=lc(CRM, BRN, k))
            d.arc([lx+cw*0.45, ly-5*ls, lx+cw*1.15, ly+50*ls], -90, 90, fill=lc(CRM, BRN, k), width=int(10*ls)+1)
            for q in range(3):
                sx = lx-cw*0.5 + q*cw*0.5
                pts = [(sx + 10*ls*math.sin(yy*0.12 + t*4 + q), ly-40*ls - yy*ls) for yy in range(0, 50, 5)]
                if len(pts) > 1: d.line(pts, fill=lc(CRM, TEAL, k), width=int(6*ls)+1)
    k = eo(P(t, 2.0, 0.5))
    if mv < 1 and k > 0:
        tc(d, (540, 1150+(1-k)*20), "Café Nube", F("pb", 80), lc(BGC, CRM, k*(1-mv)))
    # palette
    sw_cols = [BRN, CRM, TEAL, hx("1F2937")]
    for i, c in enumerate(sw_cols):
        kk = back(P(t, 2.7+i*0.12, 0.4))
        if kk < 0.05: continue
        x = lerp(300 + i*160, 640 + (i % 2)*170, mv); y = lerp(1300, 760 + (i//2)*170, mv)
        rr(d, [x-65*kk, y-65*kk, x+65*kk, y+65*kk], 24, fill=c, outline=lc(BGC, WHITE, .3), width=2)
    # business card
    k = eio(P(t, 3.9, 0.7))
    if k > 0:
        cx, cy = 540, 1250
        fl = abs(math.cos(math.pi*(1-k)))  # flip-ish
        cwid = 380*max(0.02, fl if k < 0.5 else 1 - (1-k)*0.0)
        cwid = 380*abs(math.cos(math.pi*(1-k)/1.0)) if k < 1 else 380
        cwid = max(6, cwid)
        shadow(img, (cx-cwid, cy-210, cx+cwid, cy+210), 24)
        rr(d, [cx-cwid, cy-210, cx+cwid, cy+210], 24, fill=CRM)
        if k > 0.95:
            rr(d, [cx-380, cy-210, cx-360, cy+210], 0, fill=TEAL)
            ell(d, cx-250, cy-60, 80, fill=BRN)
            rr(d, [cx-300, cy-70, cx-215, cy-20], 14, fill=CRM)
            d.text((cx-130, cy-90), "Café Nube", font=F("pb", 54), fill=BRN, anchor="lm")
            d.text((cx-130, cy-35), "Café de especialidad", font=F("im", 28), fill=hx("8A6A55"), anchor="lm")
            d.text((cx-330, cy+90), "Laura Méndez · Fundadora", font=F("is", 30), fill=hx("1F2937"), anchor="lm")
            d.text((cx-330, cy+140), "Tel. 775 000 0000", font=F("im", 28), fill=hx("8A6A55"), anchor="lm")
    # social tiles
    k = eo(P(t, 5.1, 0.5))
    if k > 0:
        for i in range(3):
            kk = back(P(t, 5.1+i*0.15, 0.4))
            if kk < 0.05: continue
            s = 120*kk; x = 360 + i*180; y = 1600
            col = [BRN, TEAL, CRM][i]
            rr(d, [x-s, y-s*0.9, x+s*0.4, y+s*0.5], 18, fill=col)
        k2 = eo(P(t, 5.6, 0.5))
        tc(d, (W/2, 1735+(1-k2)*20), "Todo con la misma imagen", F("ib", 36), lc(BGC, YEL, k2))

# ---------------- V5 del cuaderno al sistema ----------------
def rot_rect(d, cx, cy, w, h, ang, fill):
    c, s = math.cos(ang), math.sin(ang)
    pts = [(cx + x*c - y*s, cy + x*s + y*c) for x, y in [(-w/2, -h/2), (w/2, -h/2), (w/2, h/2), (-w/2, h/2)]]
    d.polygon(pts, fill=fill)
    return c, s

def s_system(img, d, t):
    header(d, t, 0, "Adiós a la libreta", "Sabe cuánto vendes, sin hacer cuentas", GREEN); footer(d, t)
    fly = eio(P(t, 2.8, 0.7))
    # ANTES
    if fly < 1:
        rnd = random.Random(11)
        for i in range(7):
            st = 0.5 + i*0.15
            kk = eo(P(t, st, 0.4))
            if kk <= 0: continue
            bx = 540 + rnd.uniform(-260, 260); by = 1050 + rnd.uniform(-250, 250)
            ang = rnd.uniform(-0.5, 0.5)
            dx = (bx-540)*3*fly; dy = -900*fly*rnd.uniform(0.6, 1.2)
            cx, cy = bx + dx, by + dy + (1-kk)*-80
            c, s = rot_rect(d, cx, cy, 300, 380, ang + fly*rnd.uniform(-2, 2), lc(BGC, hx("FBF6E9"), kk))
            for q in range(5):
                y = -130 + q*55; x0, x1 = -110, rnd.uniform(0, 110)
                p0 = (cx + x0*c - y*s, cy + x0*s + y*c); p1 = (cx + x1*c - y*s, cy + x1*s + y*c)
                d.line([p0, p1], fill=lc(hx("FBF6E9"), hx("6B7280"), kk), width=5)
        for i in range(3):
            kk = back(P(t, 1.6+i*0.2, 0.4))
            if kk < 0.1: continue
            qx, qy = [260, 820, 560][i], [880, 980, 1380][i]
            ell(d, qx, qy - fly*800, 55*kk, fill=hx("F87171"))
            tc(d, (qx, qy - fly*800), "?", F("pb", int(70*kk)+1), WHITE)
        k = eo(P(t, 0.4, 0.5))
        tc(d, (W/2, 630), "ANTES", F("ib", 40), lc(BGC, hx("F87171"), k*(1-fly)))
        k = eo(P(t, 1.8, 0.4))
        if k > 0 and fly < 0.3:
            tc(d, (W/2, 1680), "¿Cuánto vendí hoy?  ¿Qué me falta?", F("is", 36), lc(BGC, WHITE, k*(1-fly*3)))
    # DESPUÉS
    if fly > 0:
        k = eo(P(t, 3.2, 0.5))
        tc(d, (W/2, 630), "DESPUÉS", F("ib", 40), lc(BGC, GREEN, k))
        x0, x1 = 80, 1000; y0 = 700 + (1-k)*80; y1 = y0 + 860
        if k > 0.05:
            shadow(img, (x0, y0, x1, y1), 28)
            rr(d, [x0, y0, x1, y1], 28, fill=lc(BGC, SURF, k))
        if k >= 1:
            d.text((x0+40, y0+60), "Hoy · Abarrotes Lupita", font=F("pb", 38), fill=INK, anchor="lm")
            kp = [("Vendido hoy", 8430, "$", GREEN), ("Tickets", 112, "", BLUE), ("Por surtir", 6, "", ORANGE)]
            cw = (x1-x0-80-40)/3
            for i, (lbl, v, pre, col) in enumerate(kp):
                kk = eo(P(t, 3.6+i*0.1, 0.4))
                bx = x0+40+i*(cw+20); by = y0+110
                rr(d, [bx, by, bx+cw, by+140], 20, fill=lc(SURF, WHITE, kk), outline=lc(SURF, LINE, kk), width=2)
                rr(d, [bx, by, bx+8, by+140], 4, fill=lc(SURF, col, kk))
                d.text((bx+26, by+42), lbl, font=F("im", 24), fill=lc(SURF, INK2, kk), anchor="lm")
                n = int(v*eo(P(t, 3.7, 1.4)))
                d.text((bx+26, by+98), f"{pre}{n:,}", font=F("ib", 44), fill=lc(SURF, INK, kk), anchor="lm")
            # bar chart
            gx0, gy1 = x0+60, y1-90; gh = 380
            hrs = ["9", "11", "13", "15", "17", "19", "21"]
            vals = [0.3, 0.55, 0.8, 0.5, 0.65, 0.95, 0.6]
            bw = (x1-x0-120)/len(vals)
            for i, v in enumerate(vals):
                kk = eo(P(t, 4.0+i*0.08, 0.6))
                bx = gx0 + i*bw + 14
                rr(d, [bx, gy1 - gh*v*kk, bx+bw-28, gy1], 12, fill=GREEN if i == 5 else lc(SURF, BLUE, .8))
                tc(d, (bx+(bw-28)/2, gy1+36), hrs[i]+"h", F("im", 22), INK2)
            k2 = back(P(t, 5.2, 0.4))
            if k2 > 0.05:
                bx = gx0 + 5*bw + 14 + (bw-28)/2; by = gy1 - gh*0.95 - 50
                rr(d, [bx-110*k2, by-30, bx+110*k2, by+30], 30, fill=INK)
                if k2 > .8: tc(d, (bx, by), "Hora pico", F("ib", 26), WHITE)
    k = eo(P(t, 5.8, 0.5))
    if k > 0:
        tc(d, (W/2, 1660+(1-k)*20), "Desde tu compu o tu celular", F("ib", 38), lc(BGC, GREEN, k))

VIDEOS = {
    "V1_restaurantes_menu": [
        ("hook", make_hook(ic_plate, ORANGE, "¿Tienes restaurante", "o fonda?", "Tu menú puede verse así"), 2.6),
        ("demo", s_menu, 7.2),
        ("cierre", make_outro("¿Platicamos", "de tu menú?", "Te muestro opciones sin compromiso.", ["Menú impreso y digital", "Con tus platillos y precios", "Cambios fáciles después"]), 5.5)],
    "V2_barberias_consultorios_agenda": [
        ("hook", make_hook(ic_scissors, CYAN, "¿Barbería, salón", "o consultorio?", "Que tus clientes agenden solos"), 2.6),
        ("demo", s_agenda, 7.4),
        ("cierre", make_outro("¿Te gustaría", "algo así?", "Lo adaptamos a tu forma de trabajar.", ["Recordatorios por WhatsApp", "Tus horarios y servicios", "Fácil para tus clientes"]), 5.5)],
    "V3_comercios_spots": [
        ("hook", make_hook(ic_mega, PINK, "¿Tus promociones", "pasan desapercibidas?", "Hagamos que se vean"), 2.6),
        ("demo", s_spot, 7.2),
        ("cierre", make_outro("¿Tienes una promo", "en mente?", "Cuéntamela y la hacemos video.", ["Para Reels, TikTok y estados", "Con tu marca y productos", "Listo para publicar"]), 5.5)],
    "V4_emprendedores_marca": [
        ("hook", make_hook(ic_bulb, YEL, "¿Estás empezando", "tu negocio?", "Dale una imagen profesional"), 2.6),
        ("demo", s_brand, 7.0),
        ("cierre", make_outro("Empecemos por", "tu imagen", "Te acompaño paso a paso.", ["Logo y colores", "Tarjetas y redes", "Todo con tu estilo"]), 5.5)],
    "V5_negocios_sistema": [
        ("hook", make_hook(ic_book, GREEN, "¿Llevas todo en", "libreta o Excel?", "Hay una forma más fácil"), 2.6),
        ("demo", s_system, 7.0),
        ("cierre", make_outro("¿Quieres ordenar", "tu negocio?", "Platiquemos qué necesitas.", ["Inventario y ventas al día", "Reportes sin hacer cuentas", "A la medida de tu negocio"]), 5.5)],
}

if __name__ == "__main__":
    mode = sys.argv[1]
    OUT2 = os.path.join(R.OUT, "v2"); os.makedirs(OUT2, exist_ok=True)
    if mode == "stills":
        tts = [float(x) for x in os.environ.get("TT", "6.5").split(",")]
        for vname, scenes in VIDEOS.items():
            for sname, fn, dur in scenes:
                if sname != "demo": continue
                for tt in tts:
                    R.frame(fn, min(tt, dur-0.35), dur).save(os.path.join(OUT2, f"still_{vname}_{tt}.jpg"), quality=85)
    elif mode == "hooks":
        for vname, scenes in VIDEOS.items():
            R.frame(scenes[0][1], 2.2, scenes[0][2]).save(os.path.join(OUT2, f"hook_{vname}.jpg"), quality=85)
    else:
        only = sys.argv[2:]
        R.OUT = OUT2
        for vname, scenes in VIDEOS.items():
            if only and vname not in only: continue
            for sname, fn, dur in scenes:
                R.render(f"{vname}__{sname}", fn, dur)
