import subprocess, os, sys
from sfx import mix
OUT = "out"; V2 = "out/v2"; FIN = "out/final"; os.makedirs(FIN, exist_ok=True)
def rng(st, step, n, snd): return [(st+i*step, snd) for i in range(n)]
SC = {
 "intro": [(0.15, "hit"), (0.85, "whoosh"), (1.2, "sparkle")] + rng(1.9, 0.12, 5, "softpop"),
 "web": [(0.0, "swoosh"), (0.4, "pop")] + rng(0.9, 0.06, 12, "tick") + [(1.5, "softpop"), (1.8, "pop")] + rng(2.3, 0.15, 3, "softpop") + [(4.4, "click"), (4.6, "ding")],
 "tienda": [(0.0, "swoosh"), (0.4, "pop")] + rng(0.9, 0.15, 4, "softpop") + [(2.0, "click"), (2.35, "blip"), (2.9, "click"), (3.25, "blip"), (3.8, "click"), (4.15, "blip"), (4.3, "pop"), (4.9, "cash")],
 "movil": [(0.0, "swoosh"), (0.4, "pop")] + rng(1.0, 0.12, 4, "softpop") + [(1.8, "chime"), (2.85, "swoosh"), (4.0, "click"), (4.3, "pop"), (4.8, "ding")],
 "escritorio": [(0.0, "swoosh"), (0.4, "pop")] + rng(1.3, 0.12, 3, "softpop") + rng(2.0, 0.15, 5, "tick") + [(3.6, "blip"), (4.4, "ding")],
 "webapp": [(0.0, "swoosh"), (0.4, "pop")] + rng(1.0, 0.12, 3, "softpop") + [(1.4, "rise")] + rng(2.6, 0.15, 3, "pop") + [(4.3, "ding")],
 "qr": [(0.0, "swoosh"), (0.4, "pop")] + rng(0.9, 0.08, 12, "tick") + [(1.4, "whoosh"), (2.2, "beep"), (2.6, "beep"), (3.0, "ding")] + rng(3.2, 0.12, 5, "softpop") + [(4.2, "pop")],
 "redes": [(0.0, "swoosh"), (0.4, "pop"), (0.9, "pop")] + rng(2.0, 0.18, 9, "softpop") + rng(3.0, 0.35, 6, "blip") + [(4.6, "ding")],
 "cierre": [(0.05, "whoosh"), (0.5, "hit"), (1.1, "pop"), (1.5, "sparkle")] + rng(2.0, 0.2, 3, "softpop"),
 "hook": [(0.0, "whoosh"), (0.12, "hit"), (0.5, "softpop"), (0.75, "softpop")],
 "menu": [(0.0, "swoosh"), (0.4, "pop"), (0.9, "scribble"), (2.25, "sparkle"), (2.35, "bigwhoosh"), (2.7, "hit")] + rng(3.0, 0.12, 10, "softpop") + rng(5.6, 0.15, 3, "pop"),
 "agenda": [(0.0, "swoosh"), (0.4, "pop"), (1.0, "pop")] + rng(1.2, 0.22, 17, "softpop") + [(2.6, "chime"), (4.4, "chime"), (6.4, "ding")],
 "spot": [(0.0, "swoosh"), (0.4, "pop"), (0.9, "rise"), (1.2, "bigwhoosh"), (1.5, "hit"), (1.9, "swoosh"), (2.4, "pop"), (2.6, "sparkle"), (2.65, "cash")],
 "brand": [(0.0, "swoosh"), (0.5, "softpop"), (0.9, "scribble"), (2.0, "ding")] + rng(2.7, 0.12, 4, "pop") + [(3.6, "swoosh"), (3.9, "whoosh"), (4.6, "ding")] + rng(5.1, 0.15, 3, "pop"),
 "system": [(0.0, "swoosh")] + rng(0.5, 0.15, 7, "swoosh") + rng(1.6, 0.2, 3, "bonk") + [(2.8, "bigwhoosh"), (3.3, "ding")] + rng(3.7, 0.1, 12, "tick") + rng(4.0, 0.08, 7, "softpop") + [(5.2, "pop"), (5.8, "ding")],
}
def dur(f): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f]))
def build(name, parts):
    cues=[]; t=0; lst=f"{FIN}/{name}.txt"
    with open(lst,"w") as fh:
        for path, key in parts:
            fh.write(f"file '{os.path.abspath(path)}'\n"); cues += [(t+a, s) for a,s in SC[key]]; t += dur(path)
    silent=f"{FIN}/.{name}.v.mp4"; wav=f"{FIN}/.{name}.wav"; tmp=f"{FIN}/.{name}.tmp.mp4"
    subprocess.run(["ffmpeg","-y","-loglevel","error","-f","concat","-safe","0","-i",lst,"-c","copy",silent],check=True)
    mix(cues, t, wav)
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",silent,"-i",wav,"-map","0:v","-map","1:a","-c:v","copy","-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart",tmp],check=True)
    os.replace(tmp, f"{FIN}/{name}.mp4"); os.remove(lst); os.remove(silent); os.remove(wav)
    print(name, round(t,1))
orig=[("00_intro","intro"),("01_web","web"),("02_tienda","tienda"),("03_movil","movil"),("04_escritorio","escritorio"),("05_webapp_bd","webapp"),("06_menu_qr","qr"),("07_redes","redes"),("08_cierre","cierre")]
if __name__=="__main__": build("00_DigiPyme_todos_los_servicios", [(f"{OUT}/{a}.mp4",b) for a,b in orig])
demo={"V1_restaurantes_menu":"menu","V2_barberias_consultorios_agenda":"agenda","V3_comercios_spots":"spot","V4_emprendedores_marca":"brand","V5_negocios_sistema":"system"}
if __name__=="__main__":
  for i,(v,k) in enumerate(demo.items(),1):
      build(f"0{i}_{v.split('_',1)[1]}", [(f"{V2}/{v}__hook.mp4","hook"),(f"{V2}/{v}__demo.mp4",k),(f"{V2}/{v}__cierre.mp4","cierre")])
