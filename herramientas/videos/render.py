import math, random, subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 1080, 1920, 30
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out")
os.makedirs(OUT, exist_ok=True)

GF = "/usr/share/fonts/truetype/google-fonts/"
IF = "/usr/share/fonts/opentype/inter/"
_fc = {}
def F(name, size):
    key = (name, size)
    if key not in _fc:
        path = {"pb": GF+"Poppins-Bold.ttf", "pm": GF+"Poppins-Medium.ttf", "pr": GF+"Poppins-Regular.ttf",
                "ib": IF+"Inter-Bold.otf", "is": IF+"Inter-SemiBold.otf", "im": IF+"Inter-Medium.otf",
                "ir": IF+"Inter-Regular.otf", "ix": IF+"Inter-ExtraBold.otf"}[name]
        _fc[key] = ImageFont.truetype(path, size)
    return _fc[key]

def hx(s):
    s = s.lstrip("#"); return tuple(int(s[i:i+2], 16) for i in (0, 2, 4))
BG = hx("0B1020"); BG2 = hx("141E45"); CARD = hx("1A2450"); CARD2 = hx("222E63")
BLUE = hx("4F7CFF"); CYAN = hx("22D3EE"); ORANGE = hx("FF8A3D"); GREEN = hx("34D399")
PINK = hx("F472B6"); YEL = hx("FBBF24"); WHITE = (255, 255, 255); MUTED = hx("9AA4C7")
SURF = hx("F5F7FF"); INK = hx("1B2142"); INK2 = hx("6B7395"); LINE = hx("E3E7F5")

def lerp(a, b, t): return a + (b - a) * t
def lc(c1, c2, t):
    t = max(0, min(1, t)); return tuple(int(lerp(a, b, t)) for a, b in zip(c1, c2))
def clamp(x): return max(0.0, min(1.0, x))
def eo(x):  # ease out cubic
    x = clamp(x); return 1 - (1 - x) ** 3
def eio(x):
    x = clamp(x); return 4*x*x*x if x < .5 else 1 - (-2*x + 2) ** 3 / 2
def back(x):
    x = clamp(x); c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2
def P(t, s, d): return clamp((t - s) / d)

# ---------- background ----------
def make_bg():
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    for y in range(H):
        d.line([(0, y), (W, y)], fill=lc(BG, BG2, y / H * 0.9))
    glow = Image.new("RGB", (W, H), (0, 0, 0))
    g = ImageDraw.Draw(glow)
    g.ellipse([-300, 150, 600, 1050], fill=(40, 60, 150))
    g.ellipse([600, 1100, 1400, 1900], fill=(10, 90, 120))
    glow = glow.filter(ImageFilter.GaussianBlur(220))
    img = Image.fromarray(__import__("numpy").clip(
        __import__("numpy").asarray(img, dtype="int16") + __import__("numpy").asarray(glow, dtype="int16") // 2, 0, 255).astype("uint8"))
    # dot grid
    d = ImageDraw.Draw(img)
    for y in range(40, H, 60):
        for x in range(30, W, 60):
            d.ellipse([x-1.5, y-1.5, x+1.5, y+1.5], fill=lc(BG, MUTED, 0.13))
    return img
BGIMG = make_bg()
BGC = lc(BG, BG2, 0.5)

def rr(d, box, r, fill=None, outline=None, width=1):
    x0, y0, x1, y1 = box
    if x1 <= x0 or y1 <= y0: return
    r = min(r, (x1-x0)/2, (y1-y0)/2)
    d.rounded_rectangle([x0, y0, x1, y1], radius=r, fill=fill, outline=outline, width=width)

def tc(d, xy, text, font, fill, anchor="mm"):
    d.text(xy, text, font=font, fill=fill, anchor=anchor)

def shadow(img, box, r, strength=110, blur=30, dy=24):
    x0, y0, x1, y1 = [int(v) for v in box]
    pad = blur * 3
    m = Image.new("L", (x1-x0+pad*2, y1-y0+pad*2), 0)
    ImageDraw.Draw(m).rounded_rectangle([pad, pad, pad+x1-x0, pad+y1-y0], radius=r, fill=strength)
    m = m.filter(ImageFilter.GaussianBlur(blur))
    img.paste((3, 5, 15), (x0-pad, y0-pad+dy), m)

# ---------- shared header ----------
def header(d, t, num, title, sub, color):
    a = eo(P(t, 0.15, 0.6)); b = eo(P(t, 0.3, 0.7)); c = eo(P(t, 0.5, 0.7))
    tag = f"SERVICIO {num:02d}" if num else ""
    if tag:
        f = F("ib", 30); w = d.textlength(tag, font=f) + 56
        y = 250 + (1-a)*30
        rr(d, [W/2-w/2, y-30, W/2+w/2, y+30], 30, fill=lc(BGC, lc(BGC, color, .25), a), outline=lc(BGC, color, a), width=2)
        tc(d, (W/2, y), tag, f, lc(BGC, color, a))
    fs = 92
    while d.textlength(title, font=F("pb", fs)) > 980: fs -= 2
    tc(d, (W/2, 365 + (1-b)*40), title, F("pb", fs), lc(BGC, WHITE, b))
    tc(d, (W/2, 470 + (1-c)*30), sub, F("pm", 40), lc(BGC, MUTED, c))

def footer(d, t):
    a = eo(P(t, 0.4, 0.8))
    f = F("pb", 36); w1 = d.textlength("Digi", font=f); w2 = d.textlength("Pyme", font=f)
    x = W/2-(w1+w2)/2
    d.text((x, 1820), "Digi", font=f, fill=lc(BGC, WHITE, a*0.8), anchor="lm")
    d.text((x+w1, 1820), "Pyme", font=f, fill=lc(BGC, CYAN, a*0.8), anchor="lm")

def cursor(d, x, y, s=1.0):
    pts = [(0, 0), (0, 44), (11, 33), (19, 52), (27, 48), (19, 30), (34, 30)]
    pts = [(x + px*s, y + py*s) for px, py in pts]
    d.polygon(pts, fill=WHITE, outline=INK)
    d.line(pts + [pts[0]], fill=INK, width=3)

def check(d, cx, cy, r, col=GREEN):
    d.ellipse([cx-r, cy-r, cx+r, cy+r], fill=col)
    d.line([(cx-r*.45, cy+r*.02), (cx-r*.1, cy+r*.38), (cx+r*.5, cy-r*.35)], fill=WHITE, width=max(3, int(r*.22)), joint="curve")

def phone(img, d, cx, cy, w, h, screen_fill=SURF):
    x0, y0, x1, y1 = cx-w/2, cy-h/2, cx+w/2, cy+h/2
    shadow(img, (x0, y0, x1, y1), 70)
    rr(d, [x0, y0, x1, y1], 70, fill=hx("0A0D1C"), outline=hx("3A4680"), width=3)
    sx0, sy0, sx1, sy1 = x0+18, y0+18, x1-18, y1-18
    rr(d, [sx0, sy0, sx1, sy1], 54, fill=screen_fill)
    rr(d, [cx-70, sy0+14, cx+70, sy0+50], 18, fill=hx("0A0D1C"))
    return sx0, sy0, sx1, sy1

# ===================== SCENES =====================
def s_intro(img, d, t):
    # logo wordmark
    a = back(P(t, 0.2, 0.8)); b = eo(P(t, 0.9, 0.6)); c = eo(P(t, 1.3, 0.7))
    # icon
    s = 180 * a
    cx, cy = W/2, 700
    if s > 4:
        rr(d, [cx-s/2, cy-s/2, cx+s/2, cy+s/2], s*0.28, fill=BLUE)
        rr(d, [cx-s*0.28, cy-s*0.24, cx+s*0.28, cy+s*0.12], s*0.06, outline=WHITE, width=max(2, int(s*0.05)))
        d.line([(cx-s*0.12, cy+s*0.26), (cx+s*0.12, cy+s*0.26)], fill=WHITE, width=max(2, int(s*0.05)))
        d.ellipse([cx+s*0.22, cy-s*0.42, cx+s*0.44, cy-s*0.2], fill=ORANGE)
    f = F("pb", 150)
    w1 = d.textlength("Digi", font=f); w2 = d.textlength("Pyme", font=f)
    x = W/2 - (w1+w2)/2; y = 960 + (1-b)*50
    d.text((x, y), "Digi", font=f, fill=lc(BGC, WHITE, b), anchor="lm")
    d.text((x+w1, y), "Pyme", font=f, fill=lc(BGC, CYAN, b), anchor="lm")
    ul = eio(P(t, 1.2, 0.7))
    if ul > 0:
        rr(d, [W/2-260*ul, 1065, W/2+260*ul, 1075], 5, fill=ORANGE)
    tc(d, (W/2, 1160+(1-c)*30), "Tu negocio, en digital.", F("pm", 56), lc(BGC, WHITE, c))
    chips = ["Web", "Apps", "Escritorio", "Menús QR", "Redes"]
    f2 = F("is", 34); ws = [d.textlength(ch, font=f2)+50 for ch in chips]
    rows = [chips[:3], chips[3:]]
    i = 0
    for ri, row in enumerate(rows):
        rw = sum(ws[i:i+len(row)]) + 20*(len(row)-1)
        x = W/2 - rw/2
        for ch in row:
            k = eo(P(t, 1.9 + i*0.12, 0.5)); wv = ws[i]
            yy = 1330 + ri*95 + (1-k)*30
            rr(d, [x, yy-36, x+wv, yy+36], 36, fill=lc(BGC, CARD, k), outline=lc(BGC, lc(CARD, BLUE, .6), k), width=2)
            tc(d, (x+wv/2, yy), ch, f2, lc(BGC, WHITE, k))
            x += wv + 20; i += 1

def s_web(img, d, t):
    header(d, t, 1, "Páginas web", "Que trabajan por ti 24/7", BLUE); footer(d, t)
    a = eo(P(t, 0.4, 0.8))
    x0, x1 = 80, 1000; y0 = 640 + (1-a)*80; y1 = y0 + 880
    shadow(img, (x0, y0, x1, y1), 28)
    rr(d, [x0, y0, x1, y1], 28, fill=lc(BGC, SURF, a))
    rr(d, [x0, y0, x1, y0+70], 28, fill=lc(BGC, hx("E6EAF7"), a)); d.rectangle([x0, y0+40, x1, y0+70], fill=lc(BGC, hx("E6EAF7"), a))
    for i, col in enumerate([hx("FF5F57"), hx("FEBC2E"), hx("28C840")]):
        d.ellipse([x0+30+i*36, y0+24, x0+52+i*36, y0+46], fill=lc(BGC, col, a))
    rr(d, [x0+160, y0+16, x1-40, y0+54], 19, fill=lc(BGC, WHITE, a))
    url = "tunegocio.com"; n = int(len(url) * P(t, 0.9, 0.7))
    d.text((x0+190, y0+35), "🔒 "[0:0] + url[:n], font=F("im", 26), fill=INK2, anchor="lm")
    if a < 1: return
    cx0, cy0 = x0+40, y0+100
    # nav
    k = eo(P(t, 1.3, 0.4))
    rr(d, [cx0, cy0, cx0+150*k, cy0+36], 10, fill=BLUE)
    for i in range(4):
        kk = eo(P(t, 1.35+i*0.06, 0.4))
        rr(d, [x1-380+i*85, cy0+10, x1-380+i*85+60*kk, cy0+26], 8, fill=hx("C9CFE6"))
    # hero
    k = eo(P(t, 1.5, 0.6))
    tc(d, (cx0, cy0+130 + (1-k)*20), "Tacos Don Pepe", F("pb", 58), lc(SURF, INK, k), "lm")
    tc(d, (cx0, cy0+195 + (1-k)*20), "El sabor de Tulancingo desde 1998", F("im", 28), lc(SURF, INK2, k), "lm")
    k2 = back(P(t, 1.8, 0.5))
    bx0, by0 = cx0, cy0+250
    rr(d, [bx0, by0, bx0+280*k2, by0+76], 38, fill=ORANGE)
    if k2 > 0.8: tc(d, (bx0+140, by0+38), "Pedir ahora", F("ib", 30), WHITE)
    # hero image
    k = eo(P(t, 1.6, 0.7))
    ix0, iy0 = x1-360, cy0+90
    rr(d, [ix0, iy0 + (1-k)*40, ix0+320, iy0+300 + (1-k)*40], 24, fill=lc(SURF, hx("FFD9B8"), k))
    if k > 0.3:
        oy = (1-k)*40
        d.ellipse([ix0+70, iy0+80+oy, ix0+250, iy0+260+oy], fill=lc(SURF, ORANGE, k))
        d.ellipse([ix0+110, iy0+120+oy, ix0+210, iy0+220+oy], fill=lc(SURF, YEL, k))
    # cards
    cw = (x1-x0-80-40)/3
    for i, (ttl, col) in enumerate([("Menú", BLUE), ("Ubicación", GREEN), ("Contacto", PINK)]):
        k = eo(P(t, 2.3+i*0.15, 0.6))
        cx = x0+40+i*(cw+20); cy = cy0+440 + (1-k)*60
        rr(d, [cx, cy, cx+cw, cy+250], 20, fill=lc(SURF, WHITE, k), outline=lc(SURF, LINE, k), width=2)
        d.ellipse([cx+30, cy+30, cx+100, cy+100], fill=lc(SURF, col, k))
        tc(d, (cx+30, cy+150), ttl, F("ib", 32), lc(SURF, INK, k), "lm")
        rr(d, [cx+30, cy+190, cx+cw-40, cy+206], 8, fill=lc(SURF, LINE, k))
        rr(d, [cx+30, cy+218, cx+cw-90, cy+232], 7, fill=lc(SURF, LINE, k))
    # cursor travels to button and clicks
    m = eio(P(t, 3.3, 1.0))
    sx, sy = x1-100, y1-60; ex, ey = bx0+200, by0+50
    px, py = lerp(sx, ex, m), lerp(sy, ey, m)
    ck = P(t, 4.4, 0.5)
    if 0 < ck < 1:
        r = 20 + 70*ck
        d.ellipse([ex-r, ey-r, ex+r, ey+r], outline=lc(SURF, ORANGE, 1-ck), width=5)
    if t > 3.1: cursor(d, px, py, 1.0 - 0.1*(0 < ck < 0.3))
    # badges under
    k = eo(P(t, 4.6, 0.6))
    for i, txt in enumerate(["Rápida", "En celular", "Aparece en Google"]):
        pass
    if k > 0:
        tc(d, (W/2, 1640 + (1-k)*20), "Rápida  ·  Se ve bien en celular  ·  Visible en Google", F("is", 32), lc(BGC, CYAN, k))

def s_store(img, d, t):
    header(d, t, 2, "Tiendas en línea", "Tu catálogo abierto todo el día", ORANGE); footer(d, t)
    a = eo(P(t, 0.4, 0.8))
    cy = 1130 + (1-a)*120
    sx0, sy0, sx1, sy1 = phone(img, d, W/2, cy, 560, 1060)
    if a < 1: pass
    # store header
    d.text((sx0+40, sy0+110), "Calzado Luna", font=F("pb", 40), fill=INK, anchor="lm")
    # cart icon with badge
    adds = sum(1 for s in (2.0, 2.9, 3.8) if t > s + 0.35)
    bxc, byc = sx1-60, sy0+110
    rr(d, [bxc-28, byc-18, bxc+24, byc+18], 8, outline=INK, width=4)
    d.ellipse([bxc-22, byc+20, bxc-10, byc+32], fill=INK); d.ellipse([bxc+8, byc+20, bxc+20, byc+32], fill=INK)
    if adds:
        bump = 1 + 0.35*math.sin(math.pi*clamp((t - ([2.0, 2.9, 3.8][adds-1]+0.35))/0.3))
        r = 20*bump
        d.ellipse([bxc+18-r, byc-24-r, bxc+18+r, byc-24+r], fill=ORANGE)
        tc(d, (bxc+18, byc-24), str(adds), F("ib", 26), WHITE)
    rr(d, [sx0+30, sy0+160, sx1-30, sy0+220], 30, fill=hx("E8ECF8"))
    d.text((sx0+60, sy0+190), "Buscar productos…", font=F("im", 26), fill=INK2, anchor="lm")
    cols = [(BLUE, "Tenis Run", "$899"), (PINK, "Sandalia", "$459"), (GREEN, "Bota Trail", "$1,250"), (YEL, "Casual", "$690")]
    gw = (sx1-sx0-60-24)/2
    for i, (col, name, price) in enumerate(cols):
        k = eo(P(t, 0.9+i*0.15, 0.6))
        gx = sx0+30 + (i % 2)*(gw+24); gy = sy0+250 + (i//2)*360 + (1-k)*50
        rr(d, [gx, gy, gx+gw, gy+336], 22, fill=lc(SURF, WHITE, k), outline=lc(SURF, LINE, k), width=2)
        rr(d, [gx+14, gy+14, gx+gw-14, gy+180], 16, fill=lc(SURF, lc(col, WHITE, .55), k))
        # shoe-ish shape
        d.ellipse([gx+40, gy+90, gx+gw-40, gy+160], fill=lc(SURF, col, k))
        rr(d, [gx+50, gy+60, gx+gw/2+10, gy+130], 30, fill=lc(SURF, col, k))
        d.text((gx+20, gy+210), name, font=F("is", 28), fill=lc(SURF, INK, k), anchor="lm")
        d.text((gx+20, gy+252), price, font=F("ib", 32), fill=lc(SURF, ORANGE, k), anchor="lm")
        # add button
        tap = [2.0, 2.9, 3.8][i] if i < 3 else None
        bcol = BLUE
        if tap and t > tap + 0.35: bcol = GREEN
        cxb, cyb = gx+gw-44, gy+290
        pr = 1 - 0.15*math.sin(math.pi*clamp((t-tap)/0.3)) if tap and tap < t < tap+0.3 else 1
        d.ellipse([cxb-26*pr, cyb-26*pr, cxb+26*pr, cyb+26*pr], fill=lc(SURF, bcol, k))
        if bcol == GREEN:
            d.line([(cxb-11, cyb), (cxb-3, cyb+9), (cxb+12, cyb-9)], fill=WHITE, width=5)
        else:
            d.line([(cxb-11, cyb), (cxb+11, cyb)], fill=WHITE, width=5); d.line([(cxb, cyb-11), (cxb, cyb+11)], fill=WHITE, width=5)
    # pay button
    k = back(P(t, 4.3, 0.5))
    if k > 0:
        by = sy1-120
        rr(d, [W/2-220*k, by, W/2+220*k, by+86], 43, fill=ORANGE)
        if k > .8: tc(d, (W/2, by+43), "Pagar  $2,608", F("ib", 34), WHITE)
    # toast
    k = eo(P(t, 4.9, 0.5))
    if k > 0:
        ty = 1250 + (1-k)*40
        rr(d, [200, ty, 880, ty+110], 30, fill=lc(BGC, WHITE, k))
        check(d, 260, ty+55, 30)
        d.text((310, ty+55), "¡Pedido recibido! Pago seguro", font=F("ib", 34), fill=lc(BGC, INK, k), anchor="lm")

def s_mobile(img, d, t):
    header(d, t, 3, "Apps móviles", "Tu negocio en el bolsillo del cliente", CYAN); footer(d, t)
    a = eo(P(t, 0.4, 0.8))
    cy = 1130 + (1-a)*120
    sx0, sy0, sx1, sy1 = phone(img, d, W/2, cy, 560, 1060, screen_fill=SURF)
    sw = sx1 - sx0
    sl = eio(P(t, 2.9, 0.7))  # slide progress screen1 -> screen2
    layer = Image.new("RGB", (int(sw), int(sy1-sy0)), SURF)
    L = ImageDraw.Draw(layer)
    def screen1(ox):
        L.rectangle([ox, 0, ox+sw, 330], fill=BLUE)
        L.text((ox+40, 120), "Hola, Ana 👋"[:-2], font=F("pb", 46), fill=WHITE, anchor="lm")
        L.text((ox+40, 175), "Barbería El Filo", font=F("im", 28), fill=lc(BLUE, WHITE, .75), anchor="lm")
        rr(L, [ox+30, 240, ox+sw-30, 390], 26, fill=WHITE)
        L.text((ox+60, 290), "Próxima cita", font=F("im", 26), fill=INK2, anchor="lm")
        L.text((ox+60, 340), "Mañana · 10:00", font=F("ib", 36), fill=INK, anchor="lm")
        for i, (lbl, col) in enumerate([("Agendar", ORANGE), ("Servicios", GREEN), ("Promos", PINK), ("Puntos", YEL)]):
            k = eo(P(t, 1.0+i*0.12, 0.5))
            gx = ox+30 + (i % 2)*((sw-84)/2+24); gy = 430 + (i//2)*220 + (1-k)*40
            gw = (sw-84)/2
            rr(L, [gx, gy, gx+gw, gy+196], 24, fill=lc(SURF, WHITE, k), outline=lc(SURF, LINE, k), width=2)
            L.ellipse([gx+28, gy+28, gx+98, gy+98], fill=lc(SURF, col, k))
            L.text((gx+28, gy+145), lbl, font=F("ib", 30), fill=lc(SURF, INK, k), anchor="lm")
        rr(L, [ox+30, 890, ox+sw-30, 950], 20, fill=hx("E8ECF8"))
        L.text((ox+60, 920), "Puntos: 320 ★", font=F("is", 26), fill=INK, anchor="lm")
    def screen2(ox):
        L.text((ox+40, 110), "Agendar cita", font=F("pb", 44), fill=INK, anchor="lm")
        days = ["L", "M", "M", "J", "V", "S"]
        for i, dd in enumerate(days):
            x = ox+40 + i*((sw-80)/6)
            sel = i == 2
            rr(L, [x, 170, x+(sw-80)/6-12, 270], 20, fill=BLUE if sel else WHITE, outline=LINE, width=2)
            L.text((x+((sw-80)/6-12)/2, 205), dd, font=F("is", 26), fill=WHITE if sel else INK2, anchor="mm")
            L.text((x+((sw-80)/6-12)/2, 245), str(24+i), font=F("ib", 30), fill=WHITE if sel else INK, anchor="mm")
        slots = ["9:00", "10:00", "11:30", "13:00", "16:00", "18:30"]
        for i, s in enumerate(slots):
            x = ox+40 + (i % 3)*((sw-80)/3); y = 320 + (i//3)*110
            sel = i == 1 and t > 4.0
            rr(L, [x, y, x+(sw-80)/3-16, y+86], 20, fill=CYAN if sel else WHITE, outline=LINE, width=2)
            L.text((x+((sw-80)/3-16)/2, y+43), s, font=F("is", 30), fill=WHITE if sel else INK, anchor="mm")
        k = back(P(t, 4.3, 0.4))
        rr(L, [ox+sw/2-200*k, 600, ox+sw/2+200*k, 690], 45, fill=ORANGE)
        if k > .8: L.text((ox+sw/2, 645), "Confirmar", font=F("ib", 34), fill=WHITE, anchor="mm")
    screen1(-sl*sw)
    if sl > 0: screen2(sw - sl*sw)
    mask = Image.new("L", layer.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, layer.size[0]-1, layer.size[1]-1], radius=54, fill=255)
    img.paste(layer, (int(sx0), int(sy0)), mask)
    d2 = ImageDraw.Draw(img)
    rr(d2, [W/2-70, sy0+14, W/2+70, sy0+50], 18, fill=hx("0A0D1C"))
    # notification drop
    k = eo(P(t, 1.8, 0.5)) - eo(P(t, 2.7, 0.4))
    if k > 0.01:
        ny = sy0 + 70 - (1-k)*160
        rr(d2, [sx0+20, ny, sx1-20, ny+120], 28, fill=hx("FFFFFF"), outline=LINE, width=2)
        rr(d2, [sx0+44, ny+30, sx0+104, ny+90], 16, fill=BLUE)
        d2.text((sx0+124, ny+45), "Recordatorio", font=F("ib", 28), fill=INK, anchor="lm")
        d2.text((sx0+124, ny+82), "Tu cita es mañana a las 10:00", font=F("im", 24), fill=INK2, anchor="lm")
    k = eo(P(t, 4.8, 0.5))
    if k > 0:
        tc(d2, (W/2, 1700 + (1-k)*20), "Android  ·  iPhone", F("ib", 40), lc(BGC, CYAN, k))
    if t > 2.3 and t < 3.6:
        # swipe finger dot
        m = eio(P(t, 2.7, 0.9))
        fx = lerp(sx1-60, sx0+80, m); fy = sy0+600
        d2.ellipse([fx-28, fy-28, fx+28, fy+28], fill=lc(SURF, hx("9AA4C7"), .6))

def s_desktop(img, d, t):
    header(d, t, 4, "Apps de escritorio", "Control total de tu negocio", GREEN); footer(d, t)
    a = eo(P(t, 0.4, 0.8))
    x0, x1 = 60, 1020; y0 = 660 + (1-a)*80; y1 = y0 + 800
    shadow(img, (x0, y0, x1, y1), 24)
    rr(d, [x0, y0, x1, y1], 24, fill=lc(BGC, SURF, a))
    rr(d, [x0, y0, x1, y0+60], 24, fill=lc(BGC, hx("DDE2F2"), a)); d.rectangle([x0, y0+30, x1, y0+60], fill=lc(BGC, hx("DDE2F2"), a))
    d.text((x0+30, y0+30), "Inventario · Papelería Sol", font=F("is", 26), fill=lc(BGC, INK, a), anchor="lm")
    for i in range(3):
        xx = x1-40-i*50
        d.line([(xx-10, y0+30), (xx+10, y0+30)], fill=lc(BGC, INK2, a), width=3) if i == 2 else None
    d.line([(x1-50, y0+20), (x1-30, y0+40)], fill=lc(BGC, INK2, a), width=3); d.line([(x1-30, y0+20), (x1-50, y0+40)], fill=lc(BGC, INK2, a), width=3)
    if a < 1: return
    # sidebar
    d.rectangle([x0, y0+60, x0+200, y1-24], fill=INK); rr(d, [x0, y1-60, x0+200, y1], 24, fill=INK); d.rectangle([x0+100, y1-60, x0+200, y1], fill=INK)
    for i, lbl in enumerate(["Inicio", "Productos", "Ventas", "Clientes", "Reportes"]):
        k = eo(P(t, 1.0+i*0.08, 0.4))
        yy = y0+120+i*80
        if i == 1: rr(d, [x0+14, yy-30, x0+186, yy+30], 14, fill=lc(INK, BLUE, k))
        d.text((x0+34, yy), lbl, font=F("is", 26), fill=lc(INK, WHITE if i == 1 else MUTED, k), anchor="lm")
    # stats
    cx0 = x0+230
    vals = [("Productos", 1284, BLUE), ("Ventas hoy", 86, GREEN), ("Por agotarse", 7, ORANGE)]
    cw = (x1-30-cx0-40)/3
    for i, (lbl, v, col) in enumerate(vals):
        k = eo(P(t, 1.3+i*0.12, 0.6))
        bx = cx0 + i*(cw+20); by = y0+90 + (1-k)*30
        rr(d, [bx, by, bx+cw, by+130], 18, fill=lc(SURF, WHITE, k), outline=lc(SURF, LINE, k), width=2)
        rr(d, [bx, by, bx+8, by+130], 4, fill=lc(SURF, col, k))
        d.text((bx+26, by+40), lbl, font=F("im", 22), fill=lc(SURF, INK2, k), anchor="lm")
        n = int(v * eo(P(t, 1.5, 1.4)))
        d.text((bx+26, by+90), f"{n:,}", font=F("ib", 42), fill=lc(SURF, INK, k), anchor="lm")
    # table
    ty = y0+250
    d.text((cx0, ty+20), "Producto", font=F("ib", 24), fill=INK2, anchor="lm")
    d.text((cx0+340, ty+20), "Stock", font=F("ib", 24), fill=INK2, anchor="lm")
    d.text((cx0+500, ty+20), "Precio", font=F("ib", 24), fill=INK2, anchor="lm")
    rows = [("Cuaderno profesional", 140, "$45"), ("Plumas azules (12)", 62, "$78"), ("Folder tamaño carta", 5, "$4"), ("Calculadora científica", 18, "$320"), ("Marcatextos neón", 3, "$22")]
    for i, (n, s, p) in enumerate(rows):
        k = eo(P(t, 2.0+i*0.15, 0.5))
        yy = ty+60+i*70 + (1-k)*20
        if i % 2 == 0: d.rectangle([cx0-10, yy-4, x1-30, yy+60], fill=lc(SURF, hx("EEF1FA"), k))
        d.text((cx0, yy+28), n, font=F("im", 25), fill=lc(SURF, INK, k), anchor="lm")
        low = s < 10
        rr(d, [cx0+330, yy+8, cx0+430, yy+48], 20, fill=lc(SURF, lc(ORANGE if low else GREEN, WHITE, .75), k))
        d.text((cx0+380, yy+28), str(s), font=F("ib", 24), fill=lc(SURF, ORANGE if low else hx("059669"), k), anchor="mm")
        d.text((cx0+500, yy+28), p, font=F("is", 25), fill=lc(SURF, INK, k), anchor="lm")
    # alert
    k = back(P(t, 3.6, 0.5))
    if k > 0:
        ax0, ay0 = cx0, y1-110
        rr(d, [ax0, ay0, ax0+(x1-30-ax0)*min(1, k), ay0+76], 20, fill=hx("FFF1E6"), outline=ORANGE, width=2)
        if k > .8: d.text((ax0+26, ay0+38), "⚠"[0:0] + "Aviso: 2 productos por agotarse", font=F("is", 26), fill=hx("C2410C"), anchor="lm")
    k = eo(P(t, 4.4, 0.6))
    if k > 0:
        tc(d, (W/2, 1600 + (1-k)*20), "Windows  ·  macOS  ·  Linux", F("ib", 40), lc(BGC, GREEN, k))
        tc(d, (W/2, 1665 + (1-k)*20), "Funciona incluso sin internet", F("im", 32), lc(BGC, MUTED, k))

def s_webapp(img, d, t):
    header(d, t, 5, "Apps web", "Con bases de datos seguras en la nube", PINK); footer(d, t)
    a = eo(P(t, 0.4, 0.8))
    x0, x1 = 80, 1000; y0 = 620 + (1-a)*80; y1 = y0 + 640
    shadow(img, (x0, y0, x1, y1), 28)
    rr(d, [x0, y0, x1, y1], 28, fill=lc(BGC, hx("111735"), a), outline=lc(BGC, hx("2B3670"), a), width=2)
    if a < 1: return
    d.text((x0+40, y0+55), "Panel de ventas", font=F("pb", 38), fill=WHITE, anchor="lm")
    rr(d, [x1-210, y0+30, x1-40, y0+80], 25, fill=hx("1F2A5C")); d.text((x1-125, y0+55), "Este mes", font=F("is", 24), fill=MUTED, anchor="mm")
    kp = [("Ingresos", 48250, "$", GREEN), ("Clientes", 1284, "", CYAN), ("Pedidos", 392, "", ORANGE)]
    cw = (x1-x0-80-40)/3
    for i, (lbl, v, pre, col) in enumerate(kp):
        k = eo(P(t, 1.0+i*0.12, 0.5))
        bx = x0+40+i*(cw+20); by = y0+110 + (1-k)*20
        rr(d, [bx, by, bx+cw, by+130], 20, fill=lc(hx("111735"), hx("1A2350"), k))
        d.text((bx+24, by+38), lbl, font=F("im", 24), fill=lc(hx("111735"), MUTED, k), anchor="lm")
        n = int(v*eo(P(t, 1.2, 1.5)))
        d.text((bx+24, by+90), f"{pre}{n:,}", font=F("ib", 40), fill=lc(hx("111735"), WHITE, k), anchor="lm")
        d.text((bx+cw-24, by+38), "▲"[0:0] + "+12%", font=F("ib", 22), fill=lc(hx("111735"), col, k), anchor="rm")
    # line chart
    gx0, gy0, gx1, gy1 = x0+40, y0+280, x1-40, y1-40
    for i in range(4):
        yy = gy0 + i*(gy1-gy0)/3
        d.line([(gx0, yy), (gx1, yy)], fill=hx("222C5E"), width=2)
    data = [0.2, 0.35, 0.3, 0.5, 0.45, 0.62, 0.58, 0.75, 0.7, 0.88, 0.95]
    pts = [(gx0 + i*(gx1-gx0)/(len(data)-1), gy1 - v*(gy1-gy0)) for i, v in enumerate(data)]
    pr = eio(P(t, 1.4, 1.8)) * (len(pts)-1)
    nfull = int(pr)
    seg = pts[:nfull+1]
    if nfull < len(pts)-1:
        f = pr - nfull; p0, p1 = pts[nfull], pts[nfull+1]
        seg = seg + [(lerp(p0[0], p1[0], f), lerp(p0[1], p1[1], f))]
    if len(seg) > 1:
        poly = seg + [(seg[-1][0], gy1), (seg[0][0], gy1)]
        fl = Image.new("L", (W, H), 0); ImageDraw.Draw(fl).polygon(poly, fill=70)
        img.paste(PINK, (0, 0), fl)
        d.line(seg, fill=PINK, width=7, joint="curve")
        ex, ey = seg[-1]; d.ellipse([ex-12, ey-12, ex+12, ey+12], fill=WHITE, outline=PINK, width=5)
    # database row
    k = eo(P(t, 2.6, 0.6))
    by = 1420
    nodes = [(220, "Base de datos", BLUE), (540, "Servidor", PINK), (860, "Respaldo", GREEN)]
    for i, (nx, lbl, col) in enumerate(nodes):
        kk = back(P(t, 2.6+i*0.15, 0.5))
        if kk <= 0: continue
        s = 70*kk
        # cylinder
        d.rectangle([nx-s, by-s*0.6, nx+s, by+s*0.6], fill=lc(BGC, col, .85))
        d.ellipse([nx-s, by+s*0.6-s*0.35, nx+s, by+s*0.6+s*0.35], fill=lc(BGC, col, .85))
        d.ellipse([nx-s, by-s*0.6-s*0.35, nx+s, by-s*0.6+s*0.35], fill=lc(col, WHITE, .35))
        d.arc([nx-s, by-s*0.1-s*0.35, nx+s, by-s*0.1+s*0.35], 0, 180, fill=lc(col, WHITE, .3), width=3)
        tc(d, (nx, by+120), lbl, F("is", 30), lc(BGC, WHITE, min(1, kk)))
    if t > 3.2:
        for j in range(2):
            ax, bx2 = nodes[j][0]+80, nodes[j+1][0]-80
            d.line([(ax, by), (bx2, by)], fill=hx("33407A"), width=4)
            for q in range(3):
                ph = ((t*0.9 + q/3) % 1)
                px = lerp(ax, bx2, ph)
                d.ellipse([px-8, by-8, px+8, by+8], fill=CYAN)
    k = eo(P(t, 4.3, 0.6))
    if k > 0:
        tc(d, (W/2, 1650 + (1-k)*20), "Accede desde cualquier lugar", F("ib", 40), lc(BGC, PINK, k))

def qr_matrix(n=25, seed=7):
    rnd = random.Random(seed); m = [[rnd.random() < 0.48 for _ in range(n)] for _ in range(n)]
    def finder(r0, c0):
        for r in range(-1, 8):
            for c in range(-1, 8):
                rr_, cc = r0+r, c0+c
                if 0 <= rr_ < n and 0 <= cc < n:
                    on = (0 <= r <= 6 and 0 <= c <= 6) and (r in (0, 6) or c in (0, 6) or (2 <= r <= 4 and 2 <= c <= 4))
                    m[rr_][cc] = on
    finder(0, 0); finder(0, n-7); finder(n-7, 0)
    return m
QR = qr_matrix()

def s_qr(img, d, t):
    header(d, t, 6, "Menús QR", "Escanea, elige y pide", YEL); footer(d, t)
    # table tent card left
    a = eo(P(t, 0.4, 0.7))
    cx0, cy0 = 90, 760 + (1-a)*60
    shadow(img, (cx0, cy0, cx0+420, cy0+560), 30)
    rr(d, [cx0, cy0, cx0+420, cy0+560], 30, fill=lc(BGC, WHITE, a))
    tc(d, (cx0+210, cy0+60), "Escanea el menú", F("ib", 32), lc(WHITE, INK, a) if a >= 1 else lc(BGC, INK, a))
    n = len(QR); cell = 13; qx0 = cx0+210 - n*cell/2; qy0 = cy0+110
    reveal = eo(P(t, 0.9, 1.0))
    for r in range(n):
        for c in range(n):
            if QR[r][c] and (r + c) / (2*n) <= reveal:
                d.rectangle([qx0+c*cell, qy0+r*cell, qx0+c*cell+cell-1, qy0+r*cell+cell-1], fill=INK)
    tc(d, (cx0+210, cy0+490), "Mesa 4", F("is", 28), lc(BGC, INK2, a))
    # phone right
    b = eo(P(t, 1.4, 0.7))
    sx0, sy0, sx1, sy1 = phone(img, d, 760 + (1-b)*300, 1100, 440, 860, screen_fill=hx("1C1712"))
    d = ImageDraw.Draw(img)
    scan = P(t, 2.1, 0.9)
    if scan < 1 and b > 0.9:
        # camera viewfinder
        fx0, fy0, fx1, fy1 = sx0+50, sy0+200, sx1-50, sy0+200+(sx1-sx0-100)
        for (ax, ay, dx, dy) in [(fx0, fy0, 1, 1), (fx1, fy0, -1, 1), (fx0, fy1, 1, -1), (fx1, fy1, -1, -1)]:
            d.line([(ax, ay), (ax+40*dx, ay)], fill=YEL, width=6); d.line([(ax, ay), (ax, ay+40*dy)], fill=YEL, width=6)
        ly = lerp(fy0, fy1, (math.sin(scan*math.pi*2 - math.pi/2)+1)/2)
        d.line([(fx0+10, ly), (fx1-10, ly)], fill=CYAN, width=4)
        tc(d, ((sx0+sx1)/2, fy1+60), "Escaneando…", F("is", 28), WHITE)
        # beam from phone to qr
        d.line([(sx0, (fy0+fy1)/2), (cx0+420, cy0+280)], fill=lc(BGC, CYAN, .35), width=3)
    elif t >= 3.0:
        k = eo(P(t, 3.0, 0.5))
        d.text((sx0+34, sy0+100), "La Cocina", font=F("pb", 40), fill=lc(hx("1C1712"), YEL, k), anchor="lm")
        d.text((sx0+34, sy0+145), "de Doña Mary", font=F("im", 26), fill=lc(hx("1C1712"), MUTED, k), anchor="lm")
        items = [("Tacos al pastor", "$18"), ("Gringa", "$45"), ("Quesadilla", "$35"), ("Agua jamaica", "$25"), ("Flan casero", "$30")]
        for i, (nm, pr) in enumerate(items):
            kk = eo(P(t, 3.2+i*0.12, 0.4))
            yy = sy0+210+i*105 + (1-kk)*20
            rr(d, [sx0+24, yy, sx1-24, yy+88], 18, fill=lc(hx("1C1712"), hx("2A221A"), kk))
            d.ellipse([sx0+40, yy+16, sx0+96, yy+72], fill=lc(hx("1C1712"), [ORANGE, YEL, GREEN, PINK, BLUE][i], kk))
            d.text((sx0+112, yy+44), nm, font=F("is", 26), fill=lc(hx("1C1712"), WHITE, kk), anchor="lm")
            d.text((sx1-44, yy+44), pr, font=F("ib", 28), fill=lc(hx("1C1712"), YEL, kk), anchor="rm")
        k2 = back(P(t, 4.2, 0.4))
        if k2 > 0:
            mid = (sx0+sx1)/2
            rr(d, [mid-150*k2, sy1-110, mid+150*k2, sy1-40], 35, fill=YEL)
            if k2 > .8: tc(d, (mid, sy1-75), "Pedir a mesa", F("ib", 28), INK)
    k = eo(P(t, 4.5, 0.6))
    if k > 0:
        tc(d, (W/2, 1640 + (1-k)*20), "Cambia precios cuando quieras, sin reimprimir", F("is", 32), lc(BGC, YEL, k))

def s_social(img, d, t):
    header(d, t, 7, "Redes sociales", "Perfil listo, menú y promos", PINK); footer(d, t)
    a = eo(P(t, 0.4, 0.8))
    cy = 1120 + (1-a)*120
    sx0, sy0, sx1, sy1 = phone(img, d, W/2, cy, 580, 1040)
    sw = sx1-sx0; mid = (sx0+sx1)/2
    # profile top
    k = back(P(t, 0.9, 0.5))
    ax, ay = sx0+95, sy0+170
    if k > 0.15:
        r = 60*k
        d.ellipse([ax-r-6, ay-r-6, ax+r+6, ay+r+6], fill=ORANGE)
        d.ellipse([ax-r, ay-r, ax+r, ay+r], fill=WHITE)
        d.ellipse([ax-r+8, ay-r+8, ax+r-8, ay+r-8], fill=hx("1B2142"))
        if k > .7: tc(d, (ax, ay), "DP", F("pb", int(44*k)), YEL)
    stats = [("Posts", 24), ("Seguidores", 1530), ("Siguiendo", 180)]
    for i, (lbl, v) in enumerate(stats):
        kk = eo(P(t, 1.1+i*0.1, 0.4))
        x = sx0+175 + i*((sw-185)/3) + (sw-185)/6
        n = int(v*eo(P(t, 1.2, 2.8))) if lbl != "Siguiendo" else v
        if lbl == "Posts": n = sum(1 for j in range(9) if t > 2.0+j*0.18)
        tc(d, (x, ay-14), f"{n:,}", F("ib", 32), lc(SURF, INK, kk))
        tc(d, (x, ay+24), lbl, F("im", 19), lc(SURF, INK2, kk))
    kb = eo(P(t, 1.4, 0.5))
    d.text((sx0+40, sy0+285), "Tacos Don Pepe", font=F("ib", 30), fill=lc(SURF, INK, kb), anchor="lm")
    d.text((sx0+40, sy0+325), "Taquería · Tulancingo · Abierto 6–11 pm", font=F("im", 22), fill=lc(SURF, INK2, kb), anchor="lm")
    d.text((sx0+40, sy0+358), "Pedidos por WhatsApp", font=F("im", 22), fill=lc(SURF, BLUE, kb), anchor="lm")
    rr(d, [sx0+30, sy0+390, mid-8, sy0+446], 14, fill=lc(SURF, BLUE, kb))
    tc(d, ((sx0+30+mid-8)/2, sy0+418), "Seguir", F("ib", 26), lc(SURF, WHITE, kb))
    rr(d, [mid+8, sy0+390, sx1-30, sy0+446], 14, fill=lc(SURF, hx("E3E7F5"), kb))
    tc(d, ((mid+8+sx1-30)/2, sy0+418), "Mensaje", F("ib", 26), lc(SURF, INK, kb))
    # highlights
    for i, (lbl, col) in enumerate([("Menú", ORANGE), ("Promos", PINK), ("Horario", GREEN), ("Ubicación", BLUE)]):
        kk = back(P(t, 1.6+i*0.1, 0.4))
        hxc = sx0+80 + i*((sw-60)/4); hyc = sy0+520
        if kk > 0.12:
            r = 40*kk
            d.ellipse([hxc-r-4, hyc-r-4, hxc+r+4, hyc+r+4], outline=col, width=4)
            d.ellipse([hxc-r+3, hyc-r+3, hxc+r-3, hyc+r-3], fill=lc(col, WHITE, .6))
            tc(d, (hxc, hyc+66), lbl, F("im", 20), lc(SURF, INK, min(1, kk)))
    # grid
    gy0 = sy0+620; gs = (sw-8)/3
    posts = [("MENÚ", ORANGE), ("2x1", PINK), ("NUEVO", BLUE), ("HORARIO", GREEN), ("PROMO", YEL), ("ENVÍOS", CYAN),
             ("COMBO", hx("A78BFA")), ("HOY", ORANGE), ("GRACIAS", PINK)]
    for j, (txt, col) in enumerate(posts):
        kk = back(P(t, 2.0+j*0.18, 0.4))
        r_, c_ = divmod(j, 3)
        x = sx0 + c_*(gs+4); y = gy0 + r_*(gs+4)
        if y > sy1-10: continue
        if kk <= 0: continue
        s = gs*min(1, kk)
        cxp, cyp = x+gs/2, y+gs/2
        yb = min(cyp+s/2, sy1-40)
        if yb <= cyp-s/2: continue
        d.rectangle([cxp-s/2, cyp-s/2, cxp+s/2, yb], fill=col)
        if kk > .8 and cyp < sy1-60:
            tc(d, (cxp, cyp), txt, F("pb", 34 if len(txt) < 6 else 26), WHITE)
    # floating hearts
    for i in range(6):
        st = 3.0 + i*0.35
        p = P(t, st, 1.4)
        if 0 < p < 1:
            hx_ = sx1-30 + 20*math.sin(i*1.7 + p*6); hy = sy1-200 - p*420
            s = 22*(1-p*0.3); col = lc(PINK, BGC, p*0.7) if hx_ > sx1 else lc(PINK, SURF, p*0.6)
            d.ellipse([hx_-s, hy-s, hx_, hy], fill=col); d.ellipse([hx_, hy-s, hx_+s, hy], fill=col)
            d.polygon([(hx_-s, hy-s/2), (hx_+s, hy-s/2), (hx_, hy+s)], fill=col)
    k = eo(P(t, 4.6, 0.6))
    if k > 0:
        tc(d, (W/2, 1700 + (1-k)*20), "Facebook  ·  Instagram  ·  TikTok", F("ib", 38), lc(BGC, PINK, k))

def s_outro(img, d, t):
    a = eo(P(t, 0.1, 0.6)); b = eo(P(t, 0.5, 0.6)); c = back(P(t, 1.1, 0.6)); e = eo(P(t, 1.5, 0.6))
    tc(d, (W/2, 500+(1-a)*30), "¿Tienes una idea", F("pb", 80), lc(BGC, WHITE, a))
    tc(d, (W/2, 605+(1-a)*30), "para tu negocio?", F("pb", 80), lc(BGC, WHITE, a))
    tc(d, (W/2, 720+(1-b)*20), "Platiquemos, sin compromiso.", F("pm", 46), lc(BGC, MUTED, b))
    f = F("pb", 110); w1 = d.textlength("Digi", font=f); w2 = d.textlength("Pyme", font=f)
    x = W/2-(w1+w2)/2
    d.text((x, 900+(1-b)*30), "Digi", font=f, fill=lc(BGC, WHITE, b), anchor="lm")
    d.text((x+w1, 900+(1-b)*30), "Pyme", font=f, fill=lc(BGC, CYAN, b), anchor="lm")
    if c > 0:
        bw = 380*c; by = 1110
        rr(d, [W/2-bw, by-60, W/2+bw, by+60], 60, fill=hx("25D366"))
        if c > .85:
            d.ellipse([W/2-bw+40, by-30, W/2-bw+100, by+30], outline=WHITE, width=6)
            d.polygon([(W/2-bw+46, by+22), (W/2-bw+38, by+40), (W/2-bw+60, by+30)], fill=WHITE)
            tc(d, (W/2+30, by), "Escríbeme por WhatsApp", F("ib", 42), WHITE)
    tc(d, (W/2, 1260+(1-e)*20), "775 360 2078", F("ix", 64), lc(BGC, WHITE, e))
    items = ["Te explico todo con calma", "Proyectos a tu medida", "El código es tuyo"]
    for i, it in enumerate(items):
        k = eo(P(t, 2.0+i*0.2, 0.5))
        yy = 1430 + i*80
        f2 = F("is", 38); tw = d.textlength(it, font=f2)
        x0 = W/2 - (tw+60)/2
        if k > 0: check(d, x0+20, yy, 20, lc(BGC, GREEN, k))
        d.text((x0+60, yy), it, font=f2, fill=lc(BGC, WHITE, k), anchor="lm")

SCENES = [
    ("00_intro", s_intro, 3.6),
    ("01_web", s_web, 6.0),
    ("02_tienda", s_store, 6.0),
    ("03_movil", s_mobile, 6.0),
    ("04_escritorio", s_desktop, 6.0),
    ("05_webapp_bd", s_webapp, 6.0),
    ("06_menu_qr", s_qr, 6.0),
    ("07_redes", s_social, 6.0),
    ("08_cierre", s_outro, 5.5),
]

def frame(fn, t, dur):
    img = BGIMG.copy(); d = ImageDraw.Draw(img)
    fn(img, d, t)
    fi, fo = 0.25, 0.3
    k = min(clamp(t / fi), clamp((dur - t) / fo))
    if k < 1: img = Image.blend(BGIMG, img, k)
    return img

def render(name, fn, dur):
    tmp = os.path.join(OUT, f".{name}.tmp.mp4"); final = os.path.join(OUT, f"{name}.mp4")
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
                          "-pix_fmt", "yuv420p", "-r", str(FPS), tmp], stdin=subprocess.PIPE)
    for i in range(int(round(dur*FPS))):
        p.stdin.write(frame(fn, i/FPS, dur).tobytes())
    p.stdin.close()
    if p.wait() == 0: os.replace(tmp, final)
    else: sys.exit(f"fallo {name}")

if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "stills":
        for name, fn, dur in SCENES:
            for tt in ([float(x) for x in os.environ.get("TT","").split(",")] if os.environ.get("TT") else [dur*0.85]):
                frame(fn, tt, dur).save(os.path.join(OUT, f"still_{name}_{tt:.1f}.jpg"), quality=85)
    else:
        names = sys.argv[2:] or [s[0] for s in SCENES]
        for name, fn, dur in SCENES:
            if name in names: render(name, fn, dur)
