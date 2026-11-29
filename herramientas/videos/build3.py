import os
import build as B
from build import rng
B.SC.update({
 "gym": [(0.0,"swoosh"),(0.4,"pop"),(0.9,"softpop"),(1.4,"softpop"),(1.6,"rise")] + rng(2.1,0.12,4,"softpop") + rng(3.0,0.45,4,"blip") + [(5.0,"chime"),(5.6,"ding")],
 "courses": [(0.0,"swoosh"),(0.4,"pop")] + rng(1.0,0.1,6,"tick") + [(1.0,"pop"),(1.4,"click")] + rng(2.4,0.25,3,"blip") + [(5.0,"blip"),(5.4,"hit"),(5.5,"sparkle"),(6.0,"ding")],
 "taller": [(0.0,"swoosh"),(0.4,"pop"),(1.0,"blip"),(1.8,"blip"),(2.6,"blip")] + rng(3.0,0.12,3,"softpop") + [(3.8,"ding"),(4.3,"chime"),(5.2,"ding")],
 "inmo": [(0.0,"swoosh"),(0.4,"pop")] + rng(0.9,0.08,4,"tick") + rng(1.2,0.15,4,"softpop") + [(2.2,"click"),(3.0,"blip")] + rng(3.6,0.15,4,"pop") + [(4.8,"pop"),(5.0,"ding")],
 "evento": [(0.0,"swoosh"),(0.4,"pop"),(0.9,"sparkle"),(1.8,"softpop"),(2.2,"softpop"),(2.6,"pop"),(3.6,"click"),(3.7,"chime"),(3.9,"rise"),(5.4,"ding")],
 "reparto": [(0.0,"swoosh"),(0.4,"pop")] + rng(0.9,0.12,4,"softpop") + [(1.5,"swoosh"),(2.2,"blip"),(3.4,"blip"),(4.1,"blip"),(5.4,"blip"),(5.6,"cash")],
})
V3="out/v3"
demo={"06_gimnasios":"gym","07_cursos_en_linea":"courses","08_talleres_y_reparaciones":"taller","09_inmobiliarias":"inmo","10_eventos_invitaciones":"evento","11_reparto_a_domicilio":"reparto"}
for v,k in demo.items():
    B.build(v, [(f"{V3}/{v}__hook.mp4","hook"),(f"{V3}/{v}__demo.mp4",k),(f"{V3}/{v}__cierre.mp4","cierre")])
