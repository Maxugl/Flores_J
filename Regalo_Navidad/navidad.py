"""Árbol (arriba) y ramo (abajo, con scroll). Pon tu canción como musica.mp3 junto a este archivo."""
from math import sin, cos, pi, hypot, sqrt
from random import random as R
from pathlib import Path
import pygame
import ramo_navidad as ramo

W, H = 560, 760
CW, CH = 7, 10
COLS, ROWS = W // CW, H // CH
TAU = 2 * pi
MENSAJE = "Feliz Navidad 2026"
MUSICA = Path(__file__).with_name("musica.mp3")

def ease(v):
    v = max(0, min(1, v))
    return v * v * (3 - 2 * v)

GR = [(40,170,70), (30,140,60), (70,200,90), (20,110,50)]
GOLD, WHITE, SNOW = (255,205,70), (255,255,255), (245,248,255)
OC = [(255,50,60), (255,200,60), (80,150,255), (255,120,200), (240,240,255)]

def rad(h):
    return 4.3 * (1 - h) * (.5 + .5 * (1 - (h * 6) % 1))

# ---------- árbol ----------
FO = []
for l in range(22):
    h = (l + .5) / 22 + (R() - .5) * .015
    nb, L = round(5 + 11 * (1 - h)), max(.35, rad(h) * 1.05)
    for b in range(nb):
        a = (b + R() * .6) / nb * TAU + l * .7
        c, s = cos(a), sin(a)
        nn = hypot(c, .8, s)
        for j in range(1, 12):
            u = j / 11
            r, y = u * L, h * 10 + .8 - .6 * u * u * (1.25 - h)
            for q in (-1, 0, 1):
                sp = q * (.05 + .13 * u) * (1 + (1 - h) * .6)
                FO.append((c*r - s*sp, y - abs(q)*.05, s*r + c*sp, h, c/nn, (.8-.9*u)/nn, s/nn,
                           len(FO), u > .55 and R() < .35 * (1 - h*.3), u > .82 and q == 0, GR[len(FO) % 4]))
puntas = [p for p in FO if p[9]]
ESFERAS = []
for i in range(110):
    p = puntas[int(R() * len(puntas))]
    ESFERAS.append((p[0], p[1] - .2, p[2], OC[i % 5], 7 + i * .05, R() * 6))
LUCES = []
for k in range(4):
    for i in range(90):
        h = i / 90 * .9
        a = i / 90 * TAU * 3.6 + k * 1.57
        r = rad(h) + .12
        LUCES.append((cos(a)*r, h*10 + .8, sin(a)*r, 5.5 + i/90*2.5, i + k*9, "@=~"[i % 3]))

# ---------- pueblo y regalos ----------
def casa(i):
    w, h = 1.9 + R()*.6, 1.3 + R()*.5
    d, o = 1.4, []
    wc = [(205,75,65), (235,205,150), (95,135,195), (205,155,85), (150,200,165), (215,125,155)][i % 6]
    rc = [(125,45,45), (95,62,52), (62,82,112)][i % 3]
    for sg in (-1, 1):
        for a in range(7):
            for j in range(6):
                u, v = a/6 - .5, j/5
                win = sg > 0 and abs(abs(u) - .27) < .1 and .45 < v < .8
                door = sg > 0 and abs(u) < .09 and v < .5
                o.append((u*w, v*h, sg*d/2, "O" if win else "#%"[(a+j) % 2],
                          (255,215,110) if win else (110,70,40) if door else wc))
                o.append((sg*w/2, v*h, u*d, "#%"[(a+j) % 2], wc))
        for a in range(9):
            for j in range(5):
                x, s = (a/8 - .5) * (w + .3), j / 4
                z, y = sg * (d/2 + .12) * (1 - s), h + .9 * s
                o.append((x, y, z, "^", rc))
                if s > .2 and (a + j) % 2 == 0:
                    o.append((x, y + .06, z, "*", SNOW))
    return o

CASAS = [(i*TAU/8 + .2, casa(i), 7.5 + i*.45) for i in range(8)]

PINOS = []
for i in range(8):
    a, rr = (i + .5)*TAU/8 + .2, 7.2 if i % 2 else 6.3
    bx, bz, pts = cos(a)*rr, sin(a)*rr, []
    for n_y in range(13):
        y = n_y * .14
        n, r = round(3 + 10*(1 - y/2)), .55*(1 - y/2)
        for k in range(n):
            b = k / n * TAU
            pts.append((bx + cos(b)*r, y, bz + sin(b)*r, "^v*"[k % 3], SNOW if y > .5 and k % 3 == 0 else GR[k % 4]))
    PINOS.append((bx, bz, pts, 8 + i*.4))

def regalo(s, c, rc):
    o = []
    for ax in range(3):
        for sg in (-1, 1):
            for i in range(7):
                for j in range(7):
                    u, v, p = i/6 - .5, j/6 - .5, [0, 0, 0]
                    p[ax], p[(ax+1) % 3], p[(ax+2) % 3] = sg*.5, u, v
                    cinta = abs(u) < .09 or abs(v) < .09
                    o.append((p[0]*s, (p[1]+.5)*s, p[2]*s, "=" if cinta else "#", rc if cinta else c))
    for k in range(18):
        a = k / 18 * TAU
        y = s * (1.1 + sin(a)*.1)
        o += [(cos(a)*.3*s, y, 0, "@", rc), (0, y, cos(a)*.3*s, "@", rc)]
    return o

REGALOS = [(x*1.1, z*1.1, regalo(s*1.3, c, rc), 10.5 + i*.75) for i, (x, z, s, c, rc) in enumerate([
    (-3.4,1.6,1.1,(220,40,50),(255,215,80)), (3.1,1.9,1.4,(50,120,235),WHITE),
    (.9,3.9,1,(40,170,90),(255,90,120)), (-1.7,-3.4,1.3,(170,60,220),(255,215,80)),
    (2.8,-3,.9,(255,150,40),(60,200,120)), (-4.7,-.9,.8,(240,70,150),WHITE)])]

def caida(dt):
    if dt < sqrt(32/30):
        return 16 - 15*dt*dt
    d, v = dt - sqrt(32/30), sqrt(960) * .28
    for _ in range(4):
        T = v / 15
        if d < T:
            return v*d - 15*d*d
        d, v = d - T, v * .45
    return 0

COPOS = [[R(), R(), .04 + R()*.08, R()*6] for _ in range(70)]
ESTRELLAS = [(int(R()*COLS), int(R()*ROWS), R()*6) for _ in range(COLS*ROWS//22)]

def arbol(t):
    """Devuelve {(columna, fila): (profundidad, letra, color)}."""
    celdas = {}
    rot = t*.45 + .3
    ca, sa, ct, st = cos(rot), sin(rot), cos(.3), sin(.3)
    escala, cy = min(W*.085, H*.05) * .76, H * .47

    def P(x, y, z, ch, c, br=1.0):
        y -= 6.2
        X, Zr = x*ca + z*sa, -x*sa + z*ca
        Y, Z = y*ct - Zr*st, Zr*ct + y*st
        p = 30 / (30 - Z)
        k = (int((W/2 + X*escala*p) // CW), int((cy - Y*escala*p) // CH))
        if k not in celdas or Z > celdas[k][0]:
            f = max(.35, .78 + Z*.08) * br
            celdas[k] = (Z, ch, (min(255, int(c[0]*f)), min(255, int(c[1]*f)), min(255, int(c[2]*f))))

    for n in range(int(ease(t/.9)*1.2/.09) + 1):      # tronco
        y = n * .09
        for k in range(7):
            a, r = k/7*TAU + y*3, .5 + (1 - y/1.2)*.15
            P(cos(a)*r, y, sin(a)*r, "|" if k % 2 else "#", (150,95,50))
    crece = ease((t - .8) / 5.5)
    for x, y, z, h, nx, ny, nz, k, nieve, _, c in FO:
        if h > crece:
            continue
        g = ease((crece - h) * 5)
        Nx, Nz = nx*ca + nz*sa, -nx*sa + nz*ca
        luz = max(0, min(1, .4 - .3*Nx + .45*(ny*ct - Nz*st) + .65*(Nz*ct + ny*st)))
        blanca = nieve and luz > .4
        ch = "*%"[k & 1] if blanca else "W@&%"[k % 4] if luz > .62 else "x*v#+"[k % 5] if luz > .34 else "^:.v"[k % 4]
        P(x*g, y, z*g, ch, (240,245,255) if blanca else c, .45 + .8*luz)
    for x, y, z, ini, f, ch in LUCES:
        if t >= ini:
            brilla = abs(y - (t*.6 % 1.6)*11) < .6 and t > 9
            P(x, y, z, ch, WHITE if brilla else GOLD, .9 + .5*sin(t*3 + f))
    for x, y, z, c, ini, f in ESFERAS:
        if t >= ini:
            b, c = .85 + .35*sin(t*2 + f), WHITE if t < ini + .7 else c
            P(x, y, z, "O", c, b*1.3)
            P(x, y + .18, z, "o", c, b*1.1)
    if t > 9.3:                                        # estrella de la punta
        pop = ease((t - 9.3) / .8)
        for k in range(10):
            a, r = pi/2 + k*TAU/10, .45 if k % 2 else 1
            for n in range(6):
                lx = cos(a)*r*n/5*pop
                P(lx*ca, 11.7 + sin(a)*r*n/5*pop, lx*sa, "@", GOLD, 1.4)
        for k in range(8):
            if t > 9.6 and sin(t*3 + k*2) >= -.5:
                a = k*TAU/8
                for n in range(4):
                    s = 1.2 + n*.4
                    P(cos(a)*s*ca, 11.7 + sin(a)*s, cos(a)*s*sa, "-/|\\"[k % 4], GOLD, 1 - n*.15)
    for a, pts, ini in CASAS:
        if t < ini:
            continue
        k, c2, s2 = ease((t - ini)/.8), cos(a), sin(a)
        for x, y, z, ch, c in pts:
            x, y, z = x*k, y*k, z*k
            P(c2*6.8 - s2*x + c2*z, y + .1, s2*6.8 + c2*x + s2*z, ch, c, 1.5 if ch == "O" else 1)
    for bx, bz, pts, ini in PINOS:
        if t >= ini:
            k = ease((t - ini)/.8)
            for x, y, z, ch, c in pts:
                P(bx + (x-bx)*k, y*k, bz + (z-bz)*k, ch, c)
    for gx, gz, pts, ini in REGALOS:
        if t >= ini:
            y0 = caida(t - ini)
            for x, y, z, ch, c in pts:
                P(gx + x, y0 + y, gz + z, ch, c)
    return celdas

def main():
    pygame.init()
    win = pygame.display.set_mode((W, H))
    pygame.display.set_caption("Feliz Navidad")
    font = pygame.font.SysFont(ramo.MONO, 11)
    grande = pygame.font.SysFont(ramo.MONO, 22)
    cache = {}

    def letra(surf, ch, color, col, fila):
        color = tuple(v & 0xF0 for v in color)
        if (ch, color) not in cache:
            cache[ch, color] = font.render(ch, True, color)
        surf.blit(cache[ch, color], (col*CW, fila*CH))

    rend = ramo.Renderer(hint=False)
    k = min(W / rend.w, H / rend.h)
    tam_ramo = (int(rend.w*k), int(rend.h*k))
    pag1 = pygame.Surface((W, H))
    boton = pygame.Rect(W//2 - 120, H//2 - 30, 240, 60)
    reloj = pygame.time.Clock()
    iniciado, t, tr, scroll, destino = False, 0.0, 0.0, 0.0, 0.0
    while True:
        dt = min(reloj.tick(30) / 1000, .1)
        for e in pygame.event.get():
            if e.type == pygame.QUIT or (e.type == pygame.KEYDOWN and e.key == pygame.K_ESCAPE):
                pygame.quit()
                return
            clic = e.type == pygame.MOUSEBUTTONDOWN and e.button == 1 and boton.collidepoint(e.pos)
            if not iniciado and (clic or (e.type == pygame.KEYDOWN and e.key == pygame.K_RETURN)):
                iniciado = True
                if MUSICA.exists():
                    pygame.mixer.music.load(str(MUSICA))
                    pygame.mixer.music.play(-1)
            elif iniciado and e.type == pygame.MOUSEWHEEL:
                destino = 0 if e.y > 0 else H
            elif iniciado and e.type == pygame.KEYDOWN and e.key in (pygame.K_UP, pygame.K_DOWN):
                destino = 0 if e.key == pygame.K_UP else H
        win.fill((5, 7, 13))
        if not iniciado:
            pygame.draw.rect(win, (21, 26, 42), boton, border_radius=30)
            texto = grande.render("Presiona aquí", True, (232, 236, 245))
            win.blit(texto, texto.get_rect(center=boton.center))
            pygame.display.flip()
            continue
        t += dt
        scroll += (destino - scroll) * min(1, dt*8)
        if scroll < H - 1:
            pag1.fill((5, 7, 13))
            for col, fila, f in ESTRELLAS:
                v = .5 + .5*sin(t*1.5 + f)
                letra(pag1, "+" if v > .8 else ".", (int(190*v),)*2 + (int(255*v),), col, fila)
            for p in COPOS:
                p[1] = (p[1] + dt*p[2]) % 1
                letra(pag1, "*", (200, 200, 210), int((p[0] + sin(t*.7 + p[3])*.02)*COLS), int(p[1]*ROWS))
            for (col, fila), (_, ch, c) in arbol(t).items():
                letra(pag1, ch, c, col, fila)
            txt = " ".join(MENSAJE.upper())
            for i, ch in enumerate(txt[:max(0, int((t - 12)*10))]):
                c = [(255,90,90), (255,210,90), (110,220,120)][(i//2 + int(t*1.5)) % 3]
                letra(pag1, ch, c, (COLS - len(txt))//2 + i, ROWS - 6)
            letra(pag1, "v", (140, 150, 170), COLS - 3, ROWS - 3)
            win.blit(pag1, (0, -round(scroll)))
        if scroll > 1:
            tr = (tr + dt) % ramo.LOOP
            img = pygame.transform.smoothscale(rend.draw(tr), tam_ramo)
            win.fill((0, 0, 0), (0, H - round(scroll), W, H))
            win.blit(img, ((W - tam_ramo[0])//2, H - round(scroll) + (H - tam_ramo[1])//2))
        else:
            tr = 0.0
        pygame.display.flip()

if __name__ == "__main__":
    main()
