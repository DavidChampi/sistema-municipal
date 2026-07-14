from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import textwrap


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output" / "diagramas_siracom" / "flujos_importantes"
OUT.mkdir(parents=True, exist_ok=True)


def font(size=22, bold=False):
    candidates = [
        "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
        "C:/Windows/Fonts/calibrib.ttf" if bold else "C:/Windows/Fonts/calibri.ttf",
    ]
    for candidate in candidates:
        if Path(candidate).exists():
            return ImageFont.truetype(candidate, size=size)
    return ImageFont.load_default()


BLACK = "#1F2937"
TEAL = "#07585A"
TEAL_DARK = "#043D3F"
YELLOW = "#F2CD5D"
YELLOW_LIGHT = "#FFF2D6"
ORANGE = "#BE6B18"
GREEN = "#267B55"
LINE = "#4B5563"


F_HEAD = font(28, True)
F_LANE = font(21, True)
F_BOX = font(20)
F_DECISION = font(19)
F_LABEL = font(22, True)


def center_text(draw, box, text, fnt=F_BOX, fill=BLACK, max_chars=20, gap=4):
    x1, y1, x2, y2 = box
    lines = []
    for part in str(text).split("\n"):
        lines.extend(textwrap.wrap(part, width=max_chars) or [""])
    sizes = [draw.textbbox((0, 0), line, font=fnt) for line in lines]
    heights = [b[3] - b[1] for b in sizes]
    total_h = sum(heights) + gap * max(len(lines) - 1, 0)
    y = y1 + ((y2 - y1) - total_h) / 2
    for line, bbox, height in zip(lines, sizes, heights):
        width = bbox[2] - bbox[0]
        draw.text((x1 + ((x2 - x1) - width) / 2, y), line, font=fnt, fill=fill)
        y += height + gap


def arrow(draw, start, end, fill=LINE, width=3):
    draw.line([start, end], fill=fill, width=width)
    x1, y1 = start
    x2, y2 = end
    dx, dy = x2 - x1, y2 - y1
    length = max((dx * dx + dy * dy) ** 0.5, 1)
    ux, uy = dx / length, dy / length
    px, py = -uy, ux
    size = 13
    p1 = (x2, y2)
    p2 = (x2 - ux * size + px * size * 0.55, y2 - uy * size + py * size * 0.55)
    p3 = (x2 - ux * size - px * size * 0.55, y2 - uy * size - py * size * 0.55)
    draw.polygon([p1, p2, p3], fill=fill)


def base(draw, w, h, title, lanes):
    left, top, right, bottom = 35, 35, w - 35, h - 35
    head_h = 70
    lane_h = 55
    draw.rectangle((left, top, right, bottom), fill="white", outline=BLACK, width=4)
    draw.rectangle((left, top, right, top + head_h), fill=TEAL, outline=BLACK, width=3)
    draw.text((left + 22, top + 19), title, fill="white", font=F_HEAD)
    draw.rectangle((left, top + head_h, right, top + head_h + lane_h), fill=YELLOW, outline=BLACK, width=3)

    lane_w = (right - left) / len(lanes)
    coords = []
    for i, lane in enumerate(lanes):
        x1 = left + i * lane_w
        x2 = left + (i + 1) * lane_w
        draw.line((x1, top + head_h, x1, bottom), fill=BLACK, width=3)
        center_text(draw, (x1 + 8, top + head_h + 3, x2 - 8, top + head_h + lane_h - 3), lane, F_LANE, BLACK, 22)
        coords.append((x1, x2))
    draw.line((right, top + head_h, right, bottom), fill=BLACK, width=3)
    return coords


def lane_center(lanes, i):
    return (lanes[i][0] + lanes[i][1]) / 2


def box(lanes, lane, y, width=230, height=90):
    cx = lane_center(lanes, lane)
    return (cx - width / 2, y, cx + width / 2, y + height)


def process(draw, b, text):
    draw.rectangle(b, fill=TEAL, outline=TEAL_DARK, width=3)
    center_text(draw, b, text, F_BOX, "white", 20)
    return b


def terminator(draw, b, text):
    draw.rounded_rectangle(b, radius=20, fill=YELLOW, outline=YELLOW, width=2)
    center_text(draw, b, text, F_BOX, BLACK, 16)
    return b


def decision(draw, cx, cy, width, height, text):
    points = [(cx, cy - height / 2), (cx + width / 2, cy), (cx, cy + height / 2), (cx - width / 2, cy)]
    draw.polygon(points, fill=YELLOW_LIGHT, outline=ORANGE)
    draw.line(points + [points[0]], fill=ORANGE, width=3)
    b = (cx - width / 2, cy - height / 2, cx + width / 2, cy + height / 2)
    center_text(draw, b, text, F_DECISION, BLACK, 22)
    return b


def left(b):
    x1, y1, x2, y2 = b
    return (x1, (y1 + y2) / 2)


def right(b):
    x1, y1, x2, y2 = b
    return (x2, (y1 + y2) / 2)


def top(b):
    x1, y1, x2, y2 = b
    return ((x1 + x2) / 2, y1)


def bottom(b):
    x1, y1, x2, y2 = b
    return ((x1 + x2) / 2, y2)


def label(draw, xy, text, fill):
    draw.text(xy, text, font=F_LABEL, fill=fill)


def save(img, name):
    path = OUT / name
    img.save(path, quality=95)
    print(path)


def flujo_acceso():
    w, h = 1700, 1180
    img = Image.new("RGB", (w, h), "white")
    d = ImageDraw.Draw(img)
    lanes = base(d, w, h, "Flujo funcional: Acceso y Autenticación", ["Usuario", "Portal SIRACOM", "Sistema", "Base de datos"])

    s = terminator(d, box(lanes, 0, 230, 180, 70), "Inicio")
    p1 = process(d, box(lanes, 1, 230), "Ingresa al portal")
    p2 = process(d, box(lanes, 1, 385), "Elige iniciar sesión o registrarse")
    dec1 = decision(d, lane_center(lanes, 2), 535, 280, 120, "¿Tiene cuenta?")
    p3 = process(d, box(lanes, 1, 690), "Completa formulario de registro")
    p4 = process(d, box(lanes, 2, 690), "Valida credenciales")
    p5 = process(d, box(lanes, 3, 840), "Consulta usuario y permisos")
    dec2 = decision(d, lane_center(lanes, 2), 930, 280, 120, "¿Acceso válido?")
    p_error = process(d, box(lanes, 1, 835), "Muestra mensaje de error")
    p6 = process(d, box(lanes, 1, 1010), "Muestra panel según rol")
    e = terminator(d, box(lanes, 0, 1010, 180, 70), "Fin")

    arrow(d, right(s), left(p1))
    arrow(d, bottom(p1), top(p2))
    arrow(d, right(p2), left(dec1))
    arrow(d, bottom(dec1), top(p4))
    label(d, (lane_center(lanes, 2) + 145, 560), "Sí", GREEN)
    arrow(d, left(dec1), right(p3), ORANGE)
    label(d, (lane_center(lanes, 1) + 95, 560), "No", ORANGE)
    arrow(d, right(p3), left(p4), ORANGE)
    arrow(d, right(p4), left(p5))
    arrow(d, bottom(p5), (lane_center(lanes, 3), 930))
    arrow(d, (lane_center(lanes, 3), 930), right(dec2))
    arrow(d, bottom(dec2), top(p6))
    label(d, (lane_center(lanes, 2) + 145, 955), "Sí", GREEN)
    arrow(d, left(dec2), right(p_error), ORANGE)
    label(d, (lane_center(lanes, 1) + 100, 955), "No", ORANGE)
    arrow(d, left(p6), right(e))
    save(img, "01_flujo_acceso_autenticacion.png")


def flujo_animal():
    w, h = 1700, 1180
    img = Image.new("RGB", (w, h), "white")
    d = ImageDraw.Draw(img)
    lanes = base(d, w, h, "Flujo funcional: Registro de Animal de Compañía", ["Ciudadano", "Portal SIRACOM", "Sistema", "Base de datos"])

    s = terminator(d, box(lanes, 0, 230, 180, 70), "Inicio")
    p1 = process(d, box(lanes, 1, 230), "Selecciona registrar animal")
    p2 = process(d, box(lanes, 0, 385), "Ingresa datos y fotografía")
    p3 = process(d, box(lanes, 2, 385), "Valida campos obligatorios")
    dec1 = decision(d, lane_center(lanes, 2), 555, 280, 120, "¿Datos correctos?")
    p4 = process(d, box(lanes, 0, 700), "Corrige información")
    p5 = process(d, box(lanes, 3, 700), "Guarda animal y propietario")
    p6 = process(d, box(lanes, 2, 870), "Genera código municipal y carnet")
    p7 = process(d, box(lanes, 1, 1010), "Muestra animal registrado")
    e = terminator(d, box(lanes, 0, 1010, 180, 70), "Fin")

    arrow(d, right(s), left(p1))
    arrow(d, left(p1), right(p2))
    arrow(d, right(p2), left(p3))
    arrow(d, bottom(p3), top(dec1))
    arrow(d, right(dec1), left(p5))
    label(d, (lane_center(lanes, 2) + 145, 580), "Sí", GREEN)
    arrow(d, left(dec1), right(p4), ORANGE)
    label(d, (lane_center(lanes, 1) + 110, 580), "No", ORANGE)
    arrow(d, top(p4), (lane_center(lanes, 0), 430), ORANGE)
    arrow(d, (lane_center(lanes, 0), 430), left(p3), ORANGE)
    arrow(d, left(p5), right(p6))
    arrow(d, bottom(p6), top(p7))
    arrow(d, left(p7), right(e))
    save(img, "02_flujo_registro_animal_compania.png")


def flujo_campanas():
    w, h = 1700, 1180
    img = Image.new("RGB", (w, h), "white")
    d = ImageDraw.Draw(img)
    lanes = base(d, w, h, "Flujo funcional: Gestión de Campañas Municipales", ["Coordinador", "Sistema", "Portal público", "Personal municipal"])

    s = terminator(d, box(lanes, 0, 230, 180, 70), "Inicio")
    p1 = process(d, box(lanes, 0, 385), "Registra campaña")
    p2 = process(d, box(lanes, 1, 385), "Valida fecha, lugar y cupos")
    dec1 = decision(d, lane_center(lanes, 1), 555, 285, 120, "¿Campaña aprobada?")
    p3 = process(d, box(lanes, 0, 700), "Ajusta datos")
    p4 = process(d, box(lanes, 2, 700), "Publica campaña")
    p5 = process(d, box(lanes, 2, 855), "Ciudadanos se inscriben")
    p6 = process(d, box(lanes, 3, 855), "Registra asistencia y acciones")
    e = terminator(d, box(lanes, 0, 1010, 180, 70), "Fin")

    arrow(d, bottom(s), top(p1))
    arrow(d, right(p1), left(p2))
    arrow(d, bottom(p2), top(dec1))
    arrow(d, right(dec1), left(p4))
    label(d, (lane_center(lanes, 1) + 145, 580), "Sí", GREEN)
    arrow(d, left(dec1), right(p3), ORANGE)
    label(d, (lane_center(lanes, 0) + 120, 580), "No", ORANGE)
    arrow(d, top(p3), bottom(p1), ORANGE)
    arrow(d, bottom(p4), top(p5))
    arrow(d, right(p5), left(p6))
    arrow(d, bottom(p6), (lane_center(lanes, 3), 1045))
    arrow(d, (lane_center(lanes, 3), 1045), right(e))
    save(img, "03_flujo_gestion_campanas_municipales.png")


def flujo_salud():
    w, h = 1700, 1180
    img = Image.new("RGB", (w, h), "white")
    d = ImageDraw.Draw(img)
    lanes = base(d, w, h, "Flujo funcional: Registro de Vacunas y Procedimientos", ["Veterinario", "Sistema", "Base de datos", "Ciudadano"])

    s = terminator(d, box(lanes, 0, 230, 180, 70), "Inicio")
    p1 = process(d, box(lanes, 0, 385), "Busca animal por código")
    p2 = process(d, box(lanes, 1, 385), "Consulta historial del animal")
    p3 = process(d, box(lanes, 2, 535), "Devuelve datos sanitarios")
    p4 = process(d, box(lanes, 0, 690), "Registra vacuna o procedimiento")
    dec1 = decision(d, lane_center(lanes, 1), 735, 280, 120, "¿Registro válido?")
    p5 = process(d, box(lanes, 2, 870), "Guarda atención en historial")
    p6 = process(d, box(lanes, 3, 870), "Recibe actualización")
    e = terminator(d, box(lanes, 0, 1010, 180, 70), "Fin")

    arrow(d, bottom(s), top(p1))
    arrow(d, right(p1), left(p2))
    arrow(d, right(p2), left(p3))
    arrow(d, left(p3), right(p4))
    arrow(d, right(p4), left(dec1))
    arrow(d, right(dec1), left(p5))
    label(d, (lane_center(lanes, 1) + 145, 760), "Sí", GREEN)
    arrow(d, left(dec1), right(p4), ORANGE)
    label(d, (lane_center(lanes, 0) + 120, 760), "No", ORANGE)
    arrow(d, right(p5), left(p6))
    arrow(d, (lane_center(lanes, 2), 915), (lane_center(lanes, 2), 1045))
    arrow(d, (lane_center(lanes, 2), 1045), right(e))
    save(img, "04_flujo_vacunas_procedimientos.png")


def flujo_reportes():
    w, h = 1700, 1180
    img = Image.new("RGB", (w, h), "white")
    d = ImageDraw.Draw(img)
    lanes = base(d, w, h, "Flujo funcional: Reportes y Seguimiento Administrativo", ["Administrador", "Sistema", "Base de datos", "Documento/Reporte"])

    s = terminator(d, box(lanes, 0, 230, 180, 70), "Inicio")
    p1 = process(d, box(lanes, 0, 385), "Selecciona módulo de reportes")
    p2 = process(d, box(lanes, 1, 385), "Aplica filtros y periodo")
    p3 = process(d, box(lanes, 2, 540), "Consulta registros")
    p4 = process(d, box(lanes, 1, 700), "Procesa indicadores")
    dec1 = decision(d, lane_center(lanes, 1), 870, 280, 120, "¿Exportar reporte?")
    p5 = process(d, box(lanes, 3, 870), "Genera archivo")
    p6 = process(d, box(lanes, 0, 1010), "Revisa resultados")
    e = terminator(d, box(lanes, 3, 1010, 180, 70), "Fin")

    arrow(d, bottom(s), top(p1))
    arrow(d, right(p1), left(p2))
    arrow(d, right(p2), left(p3))
    arrow(d, left(p3), right(p4))
    arrow(d, bottom(p4), top(dec1))
    arrow(d, right(dec1), left(p5))
    label(d, (lane_center(lanes, 1) + 145, 895), "Sí", GREEN)
    arrow(d, left(dec1), right(p6))
    label(d, (lane_center(lanes, 0) + 120, 895), "No", ORANGE)
    arrow(d, bottom(p5), top(e))
    arrow(d, right(p6), left(e))
    save(img, "05_flujo_reportes_seguimiento.png")


def main():
    flujo_acceso()
    flujo_animal()
    flujo_campanas()
    flujo_salud()
    flujo_reportes()


if __name__ == "__main__":
    main()
