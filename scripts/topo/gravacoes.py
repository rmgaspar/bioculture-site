#!/usr/bin/env python3
"""Desenha as gravações do aro «objetiva» do topo (inscrição em arco em cima, escala de focagem em baixo,
lados limpos) e escreve-as, embutidas, em assets/css/biocultura-hero-system.css entre as marcas «gravacoes».
Vão dentro do CSS para aparecerem logo no primeiro desenho. Depois de alterar, subir a versão da folha.
Os valores são decorativos: não descrevem as fotografias.

    python3 scripts/topo/gravacoes.py
"""
import math
import re
import urllib.parse
from pathlib import Path

CSS = Path(__file__).resolve().parents[2] / "assets/css/biocultura-hero-system.css"
C = 126            # centro de um quadrado de 252: as medidas do aro no CSS usam a mesma base
R = 115.2          # raio a meio da faixa gravada
BRANCO, SUAVE = "#eef2ef", "rgba(238,242,239,.55)"
AMBAR = "#e2a066"  # o sol do logótipo


def ponto(r, ang):
    """ângulo em graus: 0 em cima, no sentido dos ponteiros do relógio"""
    a = math.radians(ang)
    return C + r * math.sin(a), C - r * math.cos(a)


def risco(ang, r1, r2, cor=SUAVE, e=0.8):
    (x1, y1), (x2, y2) = ponto(r1, ang), ponto(r2, ang)
    return f'<line x1="{x1:.2f}" y1="{y1:.2f}" x2="{x2:.2f}" y2="{y2:.2f}" stroke="{cor}" stroke-width="{e}"/>'


def rotulo(texto, ang, cor=BRANCO, tam=6.6):
    """centrado no ângulo; na metade de baixo roda mais 180° para se ler direito"""
    x, y = ponto(R, ang)
    roda = ang if -90 <= ang <= 90 else ang - 180
    return (f'<text x="{x:.2f}" y="{y:.2f}" transform="rotate({roda:.2f} {x:.2f} {y:.2f})" text-anchor="middle" '
            f'dominant-baseline="central" font-size="{tam}" font-weight="600" fill="{cor}">{texto}</text>')


def arco(texto, r=R - 2.4, tam=6.6, espaco=1.15):
    return (f'<path id="t" d="M {C - r:.2f} {C} A {r:.2f} {r:.2f} 0 0 1 {C + r:.2f} {C}" fill="none"/>'
            f'<text font-size="{tam}" font-weight="600" letter-spacing="{espaco}" fill="{BRANCO}">'
            f'<textPath href="#t" xlink:href="#t" startOffset="50%" text-anchor="middle">{texto}</textPath></text>')


def desenho(corpo):
    return ('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 252 252" '
            f'width="504" height="504" font-family="Helvetica Neue, Helvetica, Arial, sans-serif">{corpo}</svg>')


def computador():
    s = arco("bioCulture  ·  WIDE ANGLE  24 mm  1:2.8")
    for d, t in [(-54, "∞"), (-36, "5"), (-18, "2"), (0, "1"), (18, "0.7"), (36, "0.5"), (54, "0.3")]:
        s += rotulo(t, 180 - d, AMBAR if t == "1" else BRANCO)
    for d in range(-45, 46, 18):
        s += risco(180 - d, R - 3.2, R + 3.2, e=0.9)
        for k in (-4.5, 4.5):
            s += risco(180 - d + k, R - 1.4, R + 1.4, e=0.6)
    s += rotulo("m", 180 - 63, SUAVE, 5.8)
    return desenho(s)


def telemovel():
    """no telemóvel as letras ficariam ilegíveis: só o índice e os traços, mais grossos"""
    x, y = ponto(115.5, 180)
    s = f'<circle cx="{x:.2f}" cy="{y:.2f}" r="4" fill="{AMBAR}"/>'
    for d in (12, 22, 32):
        for lado in (-1, 1):
            s += risco(180 + lado * d, 111, 120, e=2)
    for d in range(-30, 31, 12):
        s += risco(d, 112, 119, e=2)
    return desenho(s)


def endereco(svg):
    return 'url("data:image/svg+xml,' + urllib.parse.quote(svg) + '")'


bloco = ("/* gravacoes:inicio (gerado por scripts/topo/gravacoes.py — não editar à mão) */\n"
         "html body[data-hero-theme] {\n"
         f"    --lente-gravacao: {endereco(computador())};\n"
         "}\n"
         "@media screen and (max-width: 900px) {\n"
         "    html body[data-hero-theme] {\n"
         f"        --lente-gravacao: {endereco(telemovel())};\n"
         "    }\n"
         "}\n"
         "/* gravacoes:fim */")
css = CSS.read_text(encoding="utf-8")
novo, n = re.subn(r"/\* gravacoes:inicio.*?gravacoes:fim \*/", lambda _: bloco, css, flags=re.S)
CSS.write_text(novo if n else css.rstrip("\n") + "\n\n" + bloco + "\n", encoding="utf-8")
print("gravações escritas:", len(bloco), "caracteres")
