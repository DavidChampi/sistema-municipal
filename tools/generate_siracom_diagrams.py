from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import textwrap


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output" / "diagramas_siracom"
OUT.mkdir(parents=True, exist_ok=True)


def font(size=24, bold=False):
    candidates = [
        "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
        "C:/Windows/Fonts/calibrib.ttf" if bold else "C:/Windows/Fonts/calibri.ttf",
    ]
    for candidate in candidates:
        if Path(candidate).exists():
            return ImageFont.truetype(candidate, size=size)
    return ImageFont.load_default()


F_TITLE = font(36, True)
F_SUBTITLE = font(25, True)
F_TEXT = font(22)
F_SMALL = font(19)
F_BOLD = font(22, True)

BLUE = "#244C9A"
DARK_BLUE = "#17315F"
LIGHT_BLUE = "#EAF1FF"
GREEN = "#2E7D5B"
LIGHT_GREEN = "#EAF8F0"
ORANGE = "#B96B22"
LIGHT_ORANGE = "#FFF2E4"
GRAY = "#4B5563"
LINE_GRAY = "#A9B2C3"
LIGHT_GRAY = "#F6F7F9"
BLACK = "#1F2937"


def text_center(draw, box, text, fill=BLACK, fnt=F_TEXT, max_chars=28, line_gap=4):
    x1, y1, x2, y2 = box
    lines = []
    for part in str(text).split("\n"):
        lines.extend(textwrap.wrap(part, width=max_chars) or [""])
    heights = []
    widths = []
    for line in lines:
        bbox = draw.textbbox((0, 0), line, font=fnt)
        widths.append(bbox[2] - bbox[0])
        heights.append(bbox[3] - bbox[1])
    total_h = sum(heights) + line_gap * (len(lines) - 1)
    y = y1 + ((y2 - y1) - total_h) / 2
    for line, w, h in zip(lines, widths, heights):
        draw.text((x1 + ((x2 - x1) - w) / 2, y), line, fill=fill, font=fnt)
        y += h + line_gap


def title(draw, text, width):
    bbox = draw.textbbox((0, 0), text, font=F_TITLE)
    draw.text(((width - (bbox[2] - bbox[0])) / 2, 35), text, fill=DARK_BLUE, font=F_TITLE)


def rounded(draw, box, fill, outline=BLUE, width=3, radius=18):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def ellipse(draw, box, text, fill=LIGHT_BLUE, outline=BLUE, fnt=F_SMALL):
    draw.ellipse(box, fill=fill, outline=outline, width=3)
    text_center(draw, box, text, fnt=fnt, max_chars=22)


def arrow(draw, start, end, fill=GRAY, width=3):
    draw.line([start, end], fill=fill, width=width)
    x1, y1 = start
    x2, y2 = end
    dx, dy = x2 - x1, y2 - y1
    length = max((dx * dx + dy * dy) ** 0.5, 1)
    ux, uy = dx / length, dy / length
    px, py = -uy, ux
    size = 12
    p1 = (x2, y2)
    p2 = (x2 - ux * size + px * size * 0.55, y2 - uy * size + py * size * 0.55)
    p3 = (x2 - ux * size - px * size * 0.55, y2 - uy * size - py * size * 0.55)
    draw.polygon([p1, p2, p3], fill=fill)


def actor(draw, x, y, label):
    draw.ellipse((x - 18, y, x + 18, y + 36), outline=BLACK, width=3)
    draw.line((x, y + 36, x, y + 100), fill=BLACK, width=3)
    draw.line((x - 38, y + 58, x + 38, y + 58), fill=BLACK, width=3)
    draw.line((x, y + 100, x - 35, y + 150), fill=BLACK, width=3)
    draw.line((x, y + 100, x + 35, y + 150), fill=BLACK, width=3)
    text_center(draw, (x - 90, y + 158, x + 90, y + 220), label, fnt=F_SMALL, max_chars=18)


def draw_use_case():
    w, h = 1800, 1150
    img = Image.new("RGB", (w, h), "white")
    d = ImageDraw.Draw(img)
    title(d, "Diagrama de Casos de Uso - SIRACOM", w)

    system = (430, 125, 1385, 1040)
    rounded(d, system, "#FBFCFF", DARK_BLUE, 4, 22)
    text_center(d, (system[0], 135, system[2], 185), "Sistema SIRACOM", fill=DARK_BLUE, fnt=F_SUBTITLE)

    actor(d, 185, 225, "Visitante")
    actor(d, 185, 620, "Ciudadano")
    actor(d, 1595, 215, "Personal municipal")
    actor(d, 1595, 640, "Administrador")

    cases = {
        "portal": (525, 220, 810, 315, "Consultar portal público"),
        "campanas_publicas": (920, 220, 1220, 315, "Ver campañas y publicaciones"),
        "registro": (525, 375, 810, 470, "Registrarse e iniciar sesión"),
        "animal": (525, 535, 810, 630, "Registrar animal de compañía"),
        "carnet": (525, 695, 810, 790, "Consultar carnet e historial"),
        "usuarios": (940, 375, 1240, 470, "Gestionar usuarios, roles y permisos"),
        "campanas": (940, 535, 1240, 630, "Gestionar campañas municipales"),
        "salud": (940, 695, 1240, 790, "Registrar vacunas y procedimientos"),
        "casos": (930, 850, 1260, 945, "Gestionar adopciones, perdidos y callejeros"),
        "reportes": (650, 860, 880, 950, "Generar reportes"),
    }
    links = [
        ((275, 295), (525, 268)),
        ((275, 295), (920, 268)),
        ((275, 690), (525, 423)),
        ((275, 690), (525, 583)),
        ((275, 690), (525, 743)),
        ((1505, 285), (940, 583)),
        ((1505, 285), (940, 743)),
        ((1505, 285), (930, 898)),
        ((1505, 710), (940, 423)),
        ((1505, 710), (650, 905)),
    ]
    for start, end in links:
        d.line([start, end], fill=LINE_GRAY, width=3)

    for box in cases.values():
        ellipse(d, box[:4], box[4])

    img.save(OUT / "01_casos_de_uso_siracom.png", quality=95)


def flow_box(draw, box, text, fill=LIGHT_BLUE, outline=BLUE):
    rounded(draw, box, fill, outline, 3, 16)
    text_center(draw, box, text, fnt=F_TEXT, max_chars=26)


def decision(draw, cx, cy, w, h, text):
    points = [(cx, cy - h / 2), (cx + w / 2, cy), (cx, cy + h / 2), (cx - w / 2, cy)]
    draw.polygon(points, fill=LIGHT_ORANGE, outline=ORANGE)
    draw.line(points + [points[0]], fill=ORANGE, width=3)
    text_center(draw, (cx - w / 2 + 18, cy - h / 2 + 12, cx + w / 2 - 18, cy + h / 2 - 12), text, fnt=F_SMALL)


def draw_swimlane_base(draw, w, h, heading, lane_titles):
    left, top, right, bottom = 35, 35, w - 35, h - 35
    header_h = 68
    lane_header_h = 52
    draw.rectangle((left, top, right, bottom), fill="white", outline=BLACK, width=4)
    draw.rectangle((left, top, right, top + header_h), fill="#07585A", outline=BLACK, width=3)
    draw.text((left + 20, top + 18), heading, fill="white", font=font(26, True))
    draw.rectangle((left, top + header_h, right, top + header_h + lane_header_h), fill="#F0C85A", outline=BLACK, width=3)

    lane_w = (right - left) / len(lane_titles)
    lanes = []
    for idx, lane_title in enumerate(lane_titles):
        x1 = left + idx * lane_w
        x2 = left + (idx + 1) * lane_w
        draw.line((x1, top + header_h, x1, bottom), fill=BLACK, width=3)
        text_center(
            draw,
            (x1 + 6, top + header_h + 3, x2 - 6, top + header_h + lane_header_h - 3),
            lane_title,
            fill=BLACK,
            fnt=font(20, True),
            max_chars=22,
        )
        lanes.append((x1, x2))
    draw.line((right, top + header_h, right, bottom), fill=BLACK, width=3)
    return lanes


def lane_center(lanes, index):
    return (lanes[index][0] + lanes[index][1]) / 2


def lane_box(lanes, index, y, width, height):
    cx = lane_center(lanes, index)
    return (cx - width / 2, y, cx + width / 2, y + height)


def process(draw, box, text):
    draw.rectangle(box, fill="#07585A", outline="#043D3F", width=3)
    text_center(draw, box, text, fill="white", fnt=font(19), max_chars=20)
    return box


def terminator(draw, box, text):
    rounded(draw, box, "#F5D366", "#F5D366", 2, 20)
    text_center(draw, box, text, fill=BLACK, fnt=font(19), max_chars=16)
    return box


def decision_lane(draw, cx, cy, width, height, text):
    box = (cx - width / 2, cy - height / 2, cx + width / 2, cy + height / 2)
    decision(draw, cx, cy, width, height, text)
    return box


def left_mid(box):
    x1, y1, x2, y2 = box
    return (x1, (y1 + y2) / 2)


def right_mid(box):
    x1, y1, x2, y2 = box
    return (x2, (y1 + y2) / 2)


def top_mid(box):
    x1, y1, x2, y2 = box
    return ((x1 + x2) / 2, y1)


def bottom_mid(box):
    x1, y1, x2, y2 = box
    return ((x1 + x2) / 2, y2)


def draw_flow_registration():
    w, h = 1700, 1200
    img = Image.new("RGB", (w, h), "white")
    d = ImageDraw.Draw(img)
    lanes = draw_swimlane_base(d, w, h, "Flujo funcional: Registro de Usuario y Animal", ["Ciudadano", "Portal SIRACOM", "Sistema", "Base de datos"])

    start = terminator(d, lane_box(lanes, 0, 235, 180, 70), "Inicio")
    p1 = process(d, lane_box(lanes, 1, 235, 220, 90), "Ingresa al portal")
    p2 = process(d, lane_box(lanes, 1, 390, 220, 90), "Completa registro o inicia sesión")
    dec = decision_lane(d, lane_center(lanes, 2), 535, 260, 120, "¿Datos correctos?")
    p3 = process(d, lane_box(lanes, 1, 680, 220, 90), "Corrige datos")
    p4 = process(d, lane_box(lanes, 0, 680, 220, 90), "Registra datos del animal")
    p5 = process(d, lane_box(lanes, 2, 680, 220, 90), "Valida y procesa información")
    p6 = process(d, lane_box(lanes, 3, 835, 220, 90), "Guarda registro")
    p7 = process(d, lane_box(lanes, 2, 985, 220, 90), "Genera código, carnet e historial")
    end = terminator(d, lane_box(lanes, 0, 985, 180, 70), "Fin")

    arrow(d, right_mid(start), left_mid(p1))
    arrow(d, bottom_mid(p1), top_mid(p2))
    arrow(d, right_mid(p2), left_mid(dec))
    arrow(d, bottom_mid(dec), top_mid(p5))
    d.text((lane_center(lanes, 2) + 145, 565), "Sí", fill=GREEN, font=F_BOLD)
    arrow(d, left_mid(dec), right_mid(p3), fill=ORANGE)
    d.text((lane_center(lanes, 1) + 95, 565), "No", fill=ORANGE, font=F_BOLD)
    arrow(d, bottom_mid(p3), top_mid(p4), fill=ORANGE)
    arrow(d, right_mid(p4), left_mid(p5))
    arrow(d, right_mid(p5), left_mid(p6))
    arrow(d, bottom_mid(p6), (lane_center(lanes, 3), 1030))
    arrow(d, (lane_center(lanes, 3), 1030), right_mid(p7))
    arrow(d, left_mid(p7), right_mid(end))

    img.save(OUT / "02_flujo_registro_usuario_animal.png", quality=95)


def draw_flow_campaign():
    w, h = 1700, 1200
    img = Image.new("RGB", (w, h), "white")
    d = ImageDraw.Draw(img)
    lanes = draw_swimlane_base(d, w, h, "Flujo funcional: Gestión de Campañas Municipales", ["Coordinador", "Sistema", "Portal público", "Personal municipal"])

    start = terminator(d, lane_box(lanes, 0, 235, 180, 70), "Inicio")
    p1 = process(d, lane_box(lanes, 0, 390, 220, 90), "Registra campaña municipal")
    p2 = process(d, lane_box(lanes, 1, 390, 220, 90), "Define fecha, lugar, cupos y responsable")
    dec = decision_lane(d, lane_center(lanes, 1), 565, 270, 120, "¿Campaña aprobada?")
    p3 = process(d, lane_box(lanes, 0, 700, 220, 90), "Ajusta datos de campaña")
    p4 = process(d, lane_box(lanes, 2, 700, 220, 90), "Publica campaña en el portal")
    p5 = process(d, lane_box(lanes, 2, 855, 220, 90), "Ciudadanos visualizan o se inscriben")
    p6 = process(d, lane_box(lanes, 3, 855, 220, 90), "Registra asistencia y acciones")
    end = terminator(d, lane_box(lanes, 0, 1010, 180, 70), "Fin")

    arrow(d, bottom_mid(start), top_mid(p1))
    arrow(d, right_mid(p1), left_mid(p2))
    arrow(d, bottom_mid(p2), top_mid(dec))
    arrow(d, right_mid(dec), left_mid(p4))
    d.text((lane_center(lanes, 1) + 145, 590), "Sí", fill=GREEN, font=F_BOLD)
    arrow(d, left_mid(dec), right_mid(p3), fill=ORANGE)
    d.text((lane_center(lanes, 0) + 120, 590), "No", fill=ORANGE, font=F_BOLD)
    arrow(d, top_mid(p3), bottom_mid(p1), fill=ORANGE)
    arrow(d, bottom_mid(p4), top_mid(p5))
    arrow(d, right_mid(p5), left_mid(p6))
    arrow(d, bottom_mid(p6), (lane_center(lanes, 3), 1045))
    arrow(d, (lane_center(lanes, 3), 1045), right_mid(end))

    img.save(OUT / "03_flujo_gestion_campanas.png", quality=95)


def draw_flow_admin():
    w, h = 1800, 1200
    img = Image.new("RGB", (w, h), "white")
    d = ImageDraw.Draw(img)
    lanes = draw_swimlane_base(d, w, h, "Flujo funcional: Atención y Seguimiento Municipal", ["Personal municipal", "Módulo SIRACOM", "Sistema", "Reportes y notificaciones"])

    start = terminator(d, lane_box(lanes, 0, 235, 180, 70), "Inicio")
    p1 = process(d, lane_box(lanes, 0, 390, 230, 90), "Inicia sesión")
    p2 = process(d, lane_box(lanes, 1, 390, 230, 90), "Selecciona módulo de trabajo")
    p3 = process(d, lane_box(lanes, 1, 560, 230, 90), "Consulta o registra información")
    dec = decision_lane(d, lane_center(lanes, 2), 560, 280, 120, "¿Información válida?")
    p4 = process(d, lane_box(lanes, 1, 735, 230, 90), "Corrige o completa datos")
    p5 = process(d, lane_box(lanes, 2, 735, 230, 90), "Guarda cambios y actualiza historial")
    p6 = process(d, lane_box(lanes, 3, 735, 230, 90), "Genera reporte o notificación")
    p7 = process(d, lane_box(lanes, 0, 930, 230, 90), "Revisa resultado")
    end = terminator(d, lane_box(lanes, 0, 1060, 180, 70), "Fin")

    arrow(d, bottom_mid(start), top_mid(p1))
    arrow(d, right_mid(p1), left_mid(p2))
    arrow(d, bottom_mid(p2), top_mid(p3))
    arrow(d, right_mid(p3), left_mid(dec))
    arrow(d, bottom_mid(dec), top_mid(p5))
    d.text((lane_center(lanes, 2) + 150, 590), "Sí", fill=GREEN, font=F_BOLD)
    arrow(d, left_mid(dec), right_mid(p4), fill=ORANGE)
    d.text((lane_center(lanes, 1) + 135, 590), "No", fill=ORANGE, font=F_BOLD)
    arrow(d, top_mid(p4), (lane_center(lanes, 1), 605), fill=ORANGE)
    arrow(d, (lane_center(lanes, 1), 605), left_mid(dec), fill=ORANGE)
    arrow(d, right_mid(p5), left_mid(p6))
    arrow(d, bottom_mid(p6), (lane_center(lanes, 3), 975))
    arrow(d, (lane_center(lanes, 3), 975), right_mid(p7))
    arrow(d, bottom_mid(p7), top_mid(end))

    img.save(OUT / "04_flujo_atencion_seguimiento_municipal.png", quality=95)


def main():
    draw_use_case()
    draw_flow_registration()
    draw_flow_campaign()
    draw_flow_admin()
    for path in sorted(OUT.glob("*.png")):
        print(path)


if __name__ == "__main__":
    main()
