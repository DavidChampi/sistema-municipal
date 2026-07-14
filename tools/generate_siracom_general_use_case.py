from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import textwrap


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output" / "diagramas_siracom"
OUT.mkdir(parents=True, exist_ok=True)
OUTPUT = OUT / "01_casos_de_uso_general_siracom.png"


def font(size=24, bold=False):
    fonts = [
        "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
        "C:/Windows/Fonts/calibrib.ttf" if bold else "C:/Windows/Fonts/calibri.ttf",
    ]
    for item in fonts:
        if Path(item).exists():
            return ImageFont.truetype(item, size=size)
    return ImageFont.load_default()


TITLE = font(38, True)
SUBTITLE = font(26, True)
TEXT = font(21)
SMALL = font(18)
BOLD = font(21, True)

NAVY = "#17315F"
BLUE = "#244C9A"
LIGHT_BLUE = "#EEF4FF"
ACTOR = "#1F2937"
LINE = "#9AA6B8"
SYSTEM_FILL = "#FBFCFF"
GROUP_FILL = "#F7FAFF"


def center_text(draw, box, text, fnt=TEXT, fill=ACTOR, width=26, gap=4):
    x1, y1, x2, y2 = box
    lines = []
    for part in str(text).split("\n"):
        lines.extend(textwrap.wrap(part, width=width) or [""])
    sizes = [draw.textbbox((0, 0), line, font=fnt) for line in lines]
    heights = [b[3] - b[1] for b in sizes]
    total_h = sum(heights) + gap * (len(lines) - 1)
    y = y1 + ((y2 - y1) - total_h) / 2
    for line, bbox, h in zip(lines, sizes, heights):
        tw = bbox[2] - bbox[0]
        draw.text((x1 + ((x2 - x1) - tw) / 2, y), line, font=fnt, fill=fill)
        y += h + gap


def actor(draw, x, y, label):
    draw.ellipse((x - 18, y, x + 18, y + 36), outline=ACTOR, width=4)
    draw.line((x, y + 36, x, y + 108), fill=ACTOR, width=4)
    draw.line((x - 44, y + 63, x + 44, y + 63), fill=ACTOR, width=4)
    draw.line((x, y + 108, x - 38, y + 166), fill=ACTOR, width=4)
    draw.line((x, y + 108, x + 38, y + 166), fill=ACTOR, width=4)
    center_text(draw, (x - 125, y + 174, x + 125, y + 242), label, SMALL, width=18)


def use_case(draw, box, text):
    draw.ellipse(box, fill=LIGHT_BLUE, outline=BLUE, width=3)
    center_text(draw, box, text, SMALL, width=22)
    return box


def group_label(draw, box, text):
    x1, y1, x2, y2 = box
    draw.rounded_rectangle(box, radius=16, fill=GROUP_FILL, outline="#D7E2F7", width=2)
    draw.text((x1 + 18, y1 + 12), text, font=BOLD, fill=NAVY)


def line(draw, start, end):
    draw.line((start, end), fill=LINE, width=3)


def mid_left(box):
    x1, y1, x2, y2 = box
    return (x1, (y1 + y2) / 2)


def mid_right(box):
    x1, y1, x2, y2 = box
    return (x2, (y1 + y2) / 2)


def main():
    w, h = 1900, 1250
    img = Image.new("RGB", (w, h), "white")
    d = ImageDraw.Draw(img)

    title = "Diagrama General de Casos de Uso - SIRACOM"
    tb = d.textbbox((0, 0), title, font=TITLE)
    d.text(((w - (tb[2] - tb[0])) / 2, 38), title, font=TITLE, fill=NAVY)

    system = (380, 125, 1520, 1135)
    d.rounded_rectangle(system, radius=24, fill=SYSTEM_FILL, outline=NAVY, width=5)
    center_text(d, (system[0], 138, system[2], 190), "Sistema SIRACOM", SUBTITLE, NAVY)

    actor(d, 170, 230, "Visitante")
    actor(d, 170, 710, "Ciudadano")
    actor(d, 1725, 260, "Personal municipal")
    actor(d, 1725, 745, "Administrador")

    group_label(d, (455, 215, 845, 650), "Acceso ciudadano")
    group_label(d, (455, 710, 845, 1035), "Gestión ciudadana")
    group_label(d, (1000, 215, 1425, 785), "Gestión municipal")
    group_label(d, (1000, 845, 1425, 1035), "Administración")

    cases = {
        "portal": use_case(d, (500, 285, 800, 380), "Consultar portal público"),
        "publicaciones": use_case(d, (500, 430, 800, 525), "Ver campañas y publicaciones"),
        "login": use_case(d, (500, 565, 800, 640), "Registrarse e iniciar sesión"),
        "perfil": use_case(d, (500, 760, 800, 845), "Gestionar perfil ciudadano"),
        "animal": use_case(d, (500, 875, 800, 970), "Registrar animal de compañía"),
        "historial": use_case(d, (500, 990, 800, 1080), "Consultar carnet e historial"),
        "ciudadanos": use_case(d, (1060, 285, 1360, 380), "Gestionar ciudadanos y animales"),
        "campanas": use_case(d, (1060, 430, 1360, 525), "Gestionar campañas municipales"),
        "salud": use_case(d, (1060, 575, 1360, 670), "Registrar vacunas y procedimientos"),
        "casos": use_case(d, (1060, 720, 1360, 815), "Gestionar adopciones, perdidos y callejeros"),
        "reportes": use_case(d, (1060, 875, 1360, 970), "Generar reportes"),
        "roles": use_case(d, (1060, 1000, 1360, 1095), "Administrar usuarios, roles y permisos"),
    }

    # Conexiones de visitante.
    line(d, (270, 310), mid_left(cases["portal"]))
    line(d, (270, 310), mid_left(cases["publicaciones"]))

    # Conexiones de ciudadano.
    line(d, (270, 790), mid_left(cases["login"]))
    line(d, (270, 790), mid_left(cases["perfil"]))
    line(d, (270, 790), mid_left(cases["animal"]))
    line(d, (270, 790), mid_left(cases["historial"]))

    # Conexiones de personal municipal.
    line(d, (1625, 335), mid_right(cases["ciudadanos"]))
    line(d, (1625, 335), mid_right(cases["campanas"]))
    line(d, (1625, 335), mid_right(cases["salud"]))
    line(d, (1625, 335), mid_right(cases["casos"]))
    line(d, (1625, 335), mid_right(cases["reportes"]))

    # Conexiones de administrador.
    line(d, (1625, 820), mid_right(cases["roles"]))
    line(d, (1625, 820), mid_right(cases["reportes"]))
    line(d, (1625, 820), mid_right(cases["ciudadanos"]))

    # Relaciones simples entre casos de uso.
    d.line((800, 602, 1060, 332), fill="#C7D0DF", width=2)
    d.text((865, 445), "<<incluye>>", font=font(16), fill="#65758A")
    d.line((800, 922, 1060, 332), fill="#C7D0DF", width=2)
    d.text((855, 720), "<<consulta>>", font=font(16), fill="#65758A")

    img.save(OUTPUT, quality=95)
    print(OUTPUT)


if __name__ == "__main__":
    main()
