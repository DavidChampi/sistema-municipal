from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import textwrap


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output" / "diagramas_siracom"
OUT.mkdir(parents=True, exist_ok=True)
OUTPUT = OUT / "06_diagrama_base_datos_siracom.png"
OUTPUT_SIMPLE = OUT / "06_diagrama_base_datos_siracom_resumido.png"
OUTPUT_CLEAN = OUT / "06_diagrama_base_datos_siracom_limpio.png"


def font(size=22, bold=False):
    candidates = [
        "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
        "C:/Windows/Fonts/calibrib.ttf" if bold else "C:/Windows/Fonts/calibri.ttf",
    ]
    for candidate in candidates:
        if Path(candidate).exists():
            return ImageFont.truetype(candidate, size=size)
    return ImageFont.load_default()


TITLE = font(42, True)
GROUP = font(24, True)
TABLE = font(21, True)
FIELD = font(18)
SMALL = font(15)

NAVY = "#17315F"
BLUE = "#244C9A"
LIGHT_BLUE = "#EEF4FF"
GREEN = "#0B5B55"
LIGHT_GREEN = "#E9F7F3"
YELLOW = "#FFF4D8"
ORANGE = "#B66A1E"
GRAY = "#6B7280"
LINE = "#8793A6"
BLACK = "#1F2937"
WHITE = "#FFFFFF"


def draw_text_center(draw, box, text, fnt, fill=BLACK, max_chars=26, gap=3):
    x1, y1, x2, y2 = box
    lines = []
    for part in str(text).split("\n"):
        lines.extend(textwrap.wrap(part, width=max_chars) or [""])
    sizes = [draw.textbbox((0, 0), line, font=fnt) for line in lines]
    heights = [b[3] - b[1] for b in sizes]
    total_h = sum(heights) + gap * max(len(lines) - 1, 0)
    y = y1 + ((y2 - y1) - total_h) / 2
    for line, bbox, height in zip(lines, sizes, heights):
        tw = bbox[2] - bbox[0]
        draw.text((x1 + ((x2 - x1) - tw) / 2, y), line, font=fnt, fill=fill)
        y += height + gap


def draw_group(draw, box, title, fill):
    draw.rounded_rectangle(box, radius=18, fill=fill, outline="#CFD8E8", width=3)
    draw.text((box[0] + 18, box[1] + 12), title, font=GROUP, fill=NAVY)


def table(draw, x, y, w, name, fields, header=GREEN):
    row_h = 28
    head_h = 42
    h = head_h + row_h * len(fields) + 14
    box = (x, y, x + w, y + h)
    draw.rounded_rectangle(box, radius=10, fill=WHITE, outline=BLUE, width=3)
    draw.rounded_rectangle((x, y, x + w, y + head_h), radius=10, fill=header, outline=BLUE, width=3)
    draw.rectangle((x, y + head_h - 10, x + w, y + head_h), fill=header)
    draw_text_center(draw, (x + 6, y + 4, x + w - 6, y + head_h - 3), name, TABLE, WHITE, max_chars=28)
    yy = y + head_h + 8
    for field in fields:
        color = BLACK
        prefix = ""
        if field.startswith("PK "):
            color = NAVY
            prefix = "PK "
            field = field[3:]
        elif field.startswith("FK "):
            color = ORANGE
            prefix = "FK "
            field = field[3:]
        draw.text((x + 14, yy), prefix + field, font=FIELD, fill=color)
        yy += row_h
    return box


def mid(box):
    x1, y1, x2, y2 = box
    return ((x1 + x2) / 2, (y1 + y2) / 2)


def left(box):
    x1, y1, x2, y2 = box
    return (x1, (y1 + y2) / 2)


def right(box):
    x1, y1, x2, y2 = box
    return (x2, (y1 + y2) / 2)


def top(box):
    x1, y1, x2, y2 = box
    return ((x1 + x2) / 2, y1)


def bottom(box):
    x1, y1, x2, y2 = box
    return ((x1 + x2) / 2, y2)


def connect(draw, start, end, label="1:N", color=LINE):
    sx, sy = start
    ex, ey = end
    mx = (sx + ex) / 2
    draw.line((sx, sy, mx, sy, mx, ey, ex, ey), fill=color, width=3)
    draw.ellipse((ex - 5, ey - 5, ex + 5, ey + 5), fill=color)
    if label:
        draw.rectangle((mx - 18, (sy + ey) / 2 - 11, mx + 22, (sy + ey) / 2 + 12), fill=WHITE)
        draw.text((mx - 15, (sy + ey) / 2 - 10), label, font=SMALL, fill=GRAY)


def main():
    w, h = 2500, 1750
    img = Image.new("RGB", (w, h), "white")
    draw = ImageDraw.Draw(img)

    title = "Diagrama Entidad-Relación General - Base de Datos SIRACOM"
    tb = draw.textbbox((0, 0), title, font=TITLE)
    draw.text(((w - (tb[2] - tb[0])) / 2, 35), title, font=TITLE, fill=NAVY)
    draw.text((80, 105), "Resumen de tablas principales para el informe. PK = clave primaria, FK = clave foránea.", font=FIELD, fill=GRAY)

    draw_group(draw, (60, 160, 730, 870), "Usuarios y animales", LIGHT_BLUE)
    draw_group(draw, (780, 160, 1420, 870), "Catálogos", YELLOW)
    draw_group(draw, (1470, 160, 2440, 870), "Campañas y salud", LIGHT_GREEN)
    draw_group(draw, (60, 930, 1220, 1685), "Publicaciones y casos", LIGHT_BLUE)
    draw_group(draw, (1290, 930, 2440, 1685), "Seguimiento y control", LIGHT_GREEN)

    t = {}
    t["users"] = table(draw, 110, 245, 260, "users", [
        "PK id", "first_name", "last_name", "identity_document", "email", "status"
    ])
    t["animals"] = table(draw, 420, 245, 270, "animals", [
        "PK id", "municipal_code", "FK user_id", "FK species_id", "FK breed_id", "name", "status"
    ])
    t["animal_history"] = table(draw, 420, 560, 270, "animal_history", [
        "PK id", "FK animal_id", "FK user_id", "event_type", "description"
    ])

    t["species"] = table(draw, 830, 245, 235, "species", ["PK id", "name", "description"])
    t["breeds"] = table(draw, 1120, 245, 235, "breeds", ["PK id", "FK species_id", "name"])
    t["vacc_cat"] = table(draw, 830, 480, 235, "vaccine_catalogs", ["PK id", "FK species_id", "name", "description"])
    t["proc_types"] = table(draw, 1120, 480, 235, "procedure_types", ["PK id", "name", "description"])
    t["campaign_types"] = table(draw, 975, 680, 235, "campaign_types", ["PK id", "name", "description"])

    t["campaigns"] = table(draw, 1530, 245, 285, "campaigns", [
        "PK id", "FK campaign_type_id", "FK created_by", "title", "scheduled_at", "status"
    ])
    t["participants"] = table(draw, 1870, 245, 285, "campaign_participants", [
        "PK id", "FK campaign_id", "FK user_id", "FK animal_id", "attended"
    ])
    t["vaccinations"] = table(draw, 1530, 560, 285, "vaccinations", [
        "PK id", "FK animal_id", "FK vaccine_id", "FK registered_by", "FK campaign_id", "applied_at"
    ])
    t["procedures"] = table(draw, 1870, 560, 285, "health_procedures", [
        "PK id", "FK animal_id", "FK procedure_type_id", "FK registered_by", "FK campaign_id", "performed_at"
    ])
    t["actions"] = table(draw, 2180, 405, 230, "campaign_actions", [
        "PK id", "FK campaign_id", "FK animal_id", "FK procedure_type_id"
    ])

    t["posts"] = table(draw, 110, 1030, 260, "posts", [
        "PK id", "FK post_type_id", "FK author_id", "title", "status"
    ])
    t["post_types"] = table(draw, 110, 1305, 260, "post_types", ["PK id", "name", "description"])
    t["comments"] = table(draw, 420, 1030, 260, "comments", [
        "PK id", "FK post_id", "FK user_id", "content", "status"
    ])
    t["lost"] = table(draw, 730, 1030, 260, "lost_notices", [
        "PK id", "FK post_id", "FK animal_id", "lost_at", "status"
    ])
    t["adoptions"] = table(draw, 730, 1335, 260, "adoptions", [
        "PK id", "FK animal_id", "FK reviewed_by", "FK adopted_by", "status"
    ])

    t["strays"] = table(draw, 1340, 1030, 275, "stray_animals", [
        "PK id", "code", "FK species_id", "FK breed_id", "FK reported_by", "status"
    ])
    t["stray_hist"] = table(draw, 1660, 1030, 275, "stray_animal_history", [
        "PK id", "FK stray_animal_id", "FK registered_by", "status", "notes"
    ])
    t["notifications"] = table(draw, 1990, 1030, 245, "notifications", [
        "PK id", "FK user_id", "title", "message", "read_at"
    ])
    t["audit"] = table(draw, 1990, 1305, 245, "audit_logs", [
        "PK id", "FK user_id", "action", "table_name", "record_id"
    ])
    t["roles"] = table(draw, 1340, 1335, 275, "roles / permissions", [
        "PK id", "name", "guard_name", "model_has_roles", "role_has_permissions"
    ])

    # Relaciones principales
    connect(draw, right(t["users"]), left(t["animals"]))
    connect(draw, right(t["animals"]), left(t["animal_history"]))
    connect(draw, right(t["species"]), left(t["breeds"]))
    connect(draw, right(t["species"]), left(t["animals"]))
    connect(draw, right(t["breeds"]), left(t["animals"]))
    connect(draw, right(t["species"]), left(t["vacc_cat"]))

    connect(draw, right(t["campaign_types"]), left(t["campaigns"]))
    connect(draw, right(t["users"]), left(t["campaigns"]))
    connect(draw, right(t["campaigns"]), left(t["participants"]))
    connect(draw, right(t["animals"]), left(t["participants"]))
    connect(draw, right(t["campaigns"]), left(t["vaccinations"]))
    connect(draw, right(t["animals"]), left(t["vaccinations"]))
    connect(draw, right(t["vacc_cat"]), left(t["vaccinations"]))
    connect(draw, right(t["campaigns"]), left(t["procedures"]))
    connect(draw, right(t["animals"]), left(t["procedures"]))
    connect(draw, right(t["proc_types"]), left(t["procedures"]))
    connect(draw, right(t["campaigns"]), left(t["actions"]))
    connect(draw, right(t["proc_types"]), left(t["actions"]))

    connect(draw, right(t["post_types"]), left(t["posts"]))
    connect(draw, right(t["users"]), left(t["posts"]))
    connect(draw, right(t["posts"]), left(t["comments"]))
    connect(draw, right(t["posts"]), left(t["lost"]))
    connect(draw, right(t["animals"]), left(t["lost"]))
    connect(draw, right(t["animals"]), left(t["adoptions"]))

    connect(draw, right(t["species"]), left(t["strays"]))
    connect(draw, right(t["breeds"]), left(t["strays"]))
    connect(draw, right(t["strays"]), left(t["stray_hist"]))
    connect(draw, right(t["users"]), left(t["strays"]))
    connect(draw, right(t["users"]), left(t["notifications"]))
    connect(draw, right(t["users"]), left(t["audit"]))
    connect(draw, right(t["roles"]), left(t["users"]), "N:M")

    draw.text((80, h - 50), "Nota: Se omiten tablas técnicas de Laravel como sessions, cache, jobs y personal_access_tokens para mejorar la lectura del informe.", font=SMALL, fill=GRAY)

    img.save(OUTPUT, quality=95)
    print(OUTPUT)
    draw_simple()


def connect_simple(draw, a, b, label="1:N"):
    sx, sy = right(a)
    ex, ey = left(b)
    mx = (sx + ex) / 2
    draw.line((sx, sy, mx, sy, mx, ey, ex, ey), fill=LINE, width=3)
    draw.ellipse((ex - 5, ey - 5, ex + 5, ey + 5), fill=LINE)
    draw.rectangle((mx - 18, (sy + ey) / 2 - 11, mx + 22, (sy + ey) / 2 + 12), fill=WHITE)
    draw.text((mx - 15, (sy + ey) / 2 - 10), label, font=SMALL, fill=GRAY)


def draw_simple():
    w, h = 2200, 1450
    img = Image.new("RGB", (w, h), "white")
    draw = ImageDraw.Draw(img)

    title = "Diagrama de Base de Datos Resumido - SIRACOM"
    tb = draw.textbbox((0, 0), title, font=TITLE)
    draw.text(((w - (tb[2] - tb[0])) / 2, 35), title, font=TITLE, fill=NAVY)
    draw.text((85, 105), "Modelo ER resumido con las entidades principales del sistema.", font=FIELD, fill=GRAY)

    t = {}
    t["users"] = table(draw, 90, 245, 285, "users", [
        "PK id", "identity_document", "email", "status"
    ])
    t["roles"] = table(draw, 90, 565, 285, "roles / permissions", [
        "PK id", "name", "model_has_roles"
    ])
    t["animals"] = table(draw, 470, 245, 305, "animals", [
        "PK id", "municipal_code", "FK user_id", "FK species_id", "FK breed_id", "name", "status"
    ])
    t["species"] = table(draw, 470, 620, 230, "species", ["PK id", "name"])
    t["breeds"] = table(draw, 760, 620, 230, "breeds", ["PK id", "FK species_id", "name"])

    t["campaigns"] = table(draw, 900, 185, 310, "campaigns", [
        "PK id", "FK campaign_type_id", "FK created_by", "title", "scheduled_at", "status"
    ])
    t["participants"] = table(draw, 1300, 185, 315, "campaign_participants", [
        "PK id", "FK campaign_id", "FK user_id", "FK animal_id", "attended"
    ])
    t["vaccinations"] = table(draw, 900, 520, 310, "vaccinations", [
        "PK id", "FK animal_id", "FK vaccine_id", "FK registered_by", "FK campaign_id"
    ])
    t["procedures"] = table(draw, 1300, 520, 315, "health_procedures", [
        "PK id", "FK animal_id", "FK procedure_type_id", "FK registered_by", "FK campaign_id"
    ])
    t["catalogs"] = table(draw, 1710, 520, 315, "catálogos de salud", [
        "vaccine_catalogs", "procedure_types", "campaign_types"
    ])

    t["posts"] = table(draw, 470, 980, 285, "posts", [
        "PK id", "FK post_type_id", "FK author_id", "title", "status"
    ])
    t["lost"] = table(draw, 845, 980, 285, "lost_notices", [
        "PK id", "FK post_id", "FK animal_id", "status"
    ])
    t["adoptions"] = table(draw, 1220, 980, 285, "adoptions", [
        "PK id", "FK animal_id", "FK adopted_by", "status"
    ])
    t["strays"] = table(draw, 1595, 980, 300, "stray_animals", [
        "PK id", "code", "FK species_id", "FK breed_id", "FK reported_by", "status"
    ])

    # Relaciones principales, menos cargadas para anexos.
    connect_simple(draw, t["users"], t["animals"])
    connect_simple(draw, t["roles"], t["users"], "N:M")
    connect_simple(draw, t["species"], t["breeds"])
    connect(draw, top(t["animals"]), top(t["species"]), "1:N")
    connect(draw, bottom(t["animals"]), top(t["breeds"]), "1:N")

    connect_simple(draw, t["campaigns"], t["participants"])
    connect(draw, right(t["animals"]), left(t["participants"]), "1:N")
    connect(draw, bottom(t["campaigns"]), top(t["vaccinations"]), "1:N")
    connect_simple(draw, t["vaccinations"], t["procedures"], "")
    connect_simple(draw, t["procedures"], t["catalogs"], "N:1")
    connect(draw, right(t["animals"]), left(t["vaccinations"]), "1:N")
    connect(draw, right(t["animals"]), left(t["procedures"]), "1:N")

    connect_simple(draw, t["posts"], t["lost"])
    connect_simple(draw, t["lost"], t["adoptions"], "")
    connect(draw, bottom(t["animals"]), top(t["lost"]), "1:N")
    connect(draw, bottom(t["animals"]), top(t["adoptions"]), "1:N")
    connect(draw, right(t["species"]), left(t["strays"]), "1:N")
    connect(draw, right(t["breeds"]), left(t["strays"]), "1:N")
    connect(draw, right(t["users"]), left(t["strays"]), "1:N")

    draw.text((85, h - 55), "Nota: versión resumida recomendada para anexos; el modelo completo incluye además historial, auditoría, comentarios, notificaciones y tablas técnicas.", font=SMALL, fill=GRAY)
    img.save(OUTPUT_SIMPLE, quality=95)
    print(OUTPUT_SIMPLE)
    draw_clean()


def straight(draw, a, b, label="", color=LINE):
    sx, sy = a
    ex, ey = b
    draw.line((sx, sy, ex, ey), fill=color, width=3)
    draw.ellipse((ex - 5, ey - 5, ex + 5, ey + 5), fill=color)
    if label:
        lx = (sx + ex) / 2
        ly = (sy + ey) / 2
        draw.rectangle((lx - 18, ly - 11, lx + 24, ly + 12), fill=WHITE)
        draw.text((lx - 14, ly - 10), label, font=SMALL, fill=GRAY)


def draw_clean():
    w, h = 2300, 1500
    img = Image.new("RGB", (w, h), "white")
    draw = ImageDraw.Draw(img)

    title = "Diagrama de Base de Datos Principal - SIRACOM"
    tb = draw.textbbox((0, 0), title, font=TITLE)
    draw.text(((w - (tb[2] - tb[0])) / 2, 35), title, font=TITLE, fill=NAVY)
    t = {}
    t["roles"] = table(draw, 90, 205, 285, "roles / permissions", ["PK id", "name", "model_has_roles"])
    t["users"] = table(draw, 90, 500, 285, "users", ["PK id", "identity_document", "email", "status"])
    t["species"] = table(draw, 500, 180, 245, "species", ["PK id", "name"])
    t["breeds"] = table(draw, 820, 180, 245, "breeds", ["PK id", "FK species_id", "name"])
    t["animals"] = table(draw, 600, 500, 315, "animals", [
        "PK id", "municipal_code", "FK user_id", "FK species_id", "FK breed_id", "name", "status"
    ])

    t["campaigns"] = table(draw, 1160, 250, 310, "campaigns", [
        "PK id", "FK campaign_type_id", "FK created_by", "title", "scheduled_at", "status"
    ])
    t["participants"] = table(draw, 1590, 250, 315, "campaign_participants", [
        "PK id", "FK campaign_id", "FK user_id", "FK animal_id", "attended"
    ])
    t["vaccinations"] = table(draw, 1160, 610, 310, "vaccinations", [
        "PK id", "FK animal_id", "FK vaccine_id", "FK campaign_id", "applied_at"
    ])
    t["procedures"] = table(draw, 1590, 610, 315, "health_procedures", [
        "PK id", "FK animal_id", "FK procedure_type_id", "FK campaign_id", "performed_at"
    ])
    t["catalogs"] = table(draw, 1980, 610, 245, "catálogos", [
        "campaign_types", "vaccine_catalogs", "procedure_types"
    ])

    t["posts"] = table(draw, 430, 1040, 285, "posts", [
        "PK id", "FK post_type_id", "FK author_id", "title", "status"
    ])
    t["lost"] = table(draw, 800, 1040, 285, "lost_notices", ["PK id", "FK post_id", "FK animal_id", "status"])
    t["adoptions"] = table(draw, 1170, 1040, 285, "adoptions", ["PK id", "FK animal_id", "FK adopted_by", "status"])
    t["strays"] = table(draw, 1540, 1040, 310, "stray_animals", [
        "PK id", "code", "FK species_id", "FK breed_id", "FK reported_by", "status"
    ])

    # Relaciones principales con rutas simples.
    straight(draw, bottom(t["roles"]), top(t["users"]), "N:M")
    straight(draw, right(t["users"]), left(t["animals"]), "1:N")
    straight(draw, bottom(t["species"]), top(t["animals"]), "1:N")
    straight(draw, bottom(t["breeds"]), top(t["animals"]), "1:N")
    straight(draw, right(t["species"]), left(t["breeds"]), "1:N")

    straight(draw, right(t["campaigns"]), left(t["participants"]), "1:N")
    straight(draw, bottom(t["campaigns"]), top(t["vaccinations"]), "1:N")
    straight(draw, bottom(t["campaigns"]), top(t["procedures"]), "1:N")
    straight(draw, right(t["animals"]), left(t["vaccinations"]), "1:N")
    straight(draw, right(t["animals"]), left(t["procedures"]), "1:N")
    straight(draw, left(t["catalogs"]), right(t["vaccinations"]), "N:1")
    straight(draw, left(t["catalogs"]), right(t["procedures"]), "N:1")

    straight(draw, right(t["posts"]), left(t["lost"]), "1:1")
    straight(draw, right(t["lost"]), left(t["adoptions"]), "")
    straight(draw, bottom(t["animals"]), top(t["lost"]), "1:N")
    straight(draw, bottom(t["animals"]), top(t["adoptions"]), "1:N")

    # Leyenda visual breve.
    legend = (80, 1325, 980, 1425)
    draw.rounded_rectangle(legend, radius=14, fill="#F8FAFC", outline="#CBD5E1", width=2)
    draw.text((105, 1342), "Leyenda:", font=GROUP, fill=NAVY)
    draw.text((250, 1348), "PK = clave primaria", font=FIELD, fill=GRAY)
    draw.text((500, 1348), "FK = clave foránea", font=FIELD, fill=GRAY)
    draw.text((745, 1348), "1:N = relación uno a muchos", font=FIELD, fill=GRAY)
    draw.text((105, 1388), "N:M = relación muchos a muchos", font=FIELD, fill=GRAY)
    draw.text((80, h - 45), "Nota: se omiten tablas técnicas y auxiliares para mantener legibilidad en el informe.", font=SMALL, fill=GRAY)

    img.save(OUTPUT_CLEAN, quality=95)
    print(OUTPUT_CLEAN)


if __name__ == "__main__":
    main()
