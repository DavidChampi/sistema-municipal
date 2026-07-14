from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


OUT = Path("docs/informe_final_practicas_siracom")
OUT.mkdir(parents=True, exist_ok=True)


def font(size, bold=False):
    candidates = [
        "C:/Windows/Fonts/consolab.ttf" if bold else "C:/Windows/Fonts/consola.ttf",
        "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
    ]
    for candidate in candidates:
        if Path(candidate).exists():
            return ImageFont.truetype(candidate, size)
    return ImageFont.load_default()


FONT_TITLE = font(30, True)
FONT_HEADER = font(18, True)
FONT_TEXT = font(15)
FONT_SMALL = font(13)

COL_BG = (246, 249, 252)
COL_TABLE = (255, 255, 255)
COL_HEADER = (126, 177, 213)
COL_BORDER = (74, 104, 129)
COL_LINE = (69, 89, 107)
COL_PK = (247, 204, 82)
COL_FK = (139, 190, 232)
COL_TEXT = (28, 38, 48)


def draw_table(draw, x, y, w, title, rows):
    row_h = 24
    header_h = 34
    h = header_h + row_h * len(rows) + 10
    draw.rounded_rectangle((x, y, x + w, y + h), radius=5, fill=COL_TABLE, outline=COL_BORDER, width=2)
    draw.rounded_rectangle((x, y, x + w, y + header_h), radius=5, fill=COL_HEADER, outline=COL_BORDER, width=2)
    draw.rectangle((x, y + header_h - 6, x + w, y + header_h), fill=COL_HEADER)
    draw.text((x + 10, y + 7), title, fill=(255, 255, 255), font=FONT_HEADER)

    cy = y + header_h + 6
    for kind, text in rows:
        if kind == "pk":
            draw.ellipse((x + 10, cy + 5, x + 20, cy + 15), fill=COL_PK, outline=COL_BORDER)
        elif kind == "fk":
            draw.rectangle((x + 10, cy + 5, x + 20, cy + 15), fill=COL_FK, outline=COL_BORDER)
        else:
            draw.ellipse((x + 12, cy + 7, x + 18, cy + 13), fill=(210, 218, 226), outline=COL_BORDER)
        draw.text((x + 28, cy + 1), text, fill=COL_TEXT, font=FONT_TEXT)
        cy += row_h
    return (x, y, x + w, y + h)


def anchor(box, side):
    x1, y1, x2, y2 = box
    if side == "left":
        return (x1, (y1 + y2) // 2)
    if side == "right":
        return (x2, (y1 + y2) // 2)
    if side == "top":
        return ((x1 + x2) // 2, y1)
    return ((x1 + x2) // 2, y2)


def orthogonal(draw, p1, p2, via=None):
    x1, y1 = p1
    x2, y2 = p2
    if via is None:
        mid = (x1 + x2) // 2
        pts = [(x1, y1), (mid, y1), (mid, y2), (x2, y2)]
    else:
        pts = [(x1, y1), (via[0], y1), via, (via[0], y2), (x2, y2)]
    draw.line(pts, fill=COL_LINE, width=2)
    # Simple crow-foot hint at child side.
    draw.line((x2, y2, x2 - 8 if x2 > x1 else x2 + 8, y2 - 6), fill=COL_LINE, width=2)
    draw.line((x2, y2, x2 - 8 if x2 > x1 else x2 + 8, y2 + 6), fill=COL_LINE, width=2)


def polyline(draw, pts):
    draw.line(pts, fill=COL_LINE, width=2)
    x1, y1 = pts[-2]
    x2, y2 = pts[-1]
    if abs(x2 - x1) >= abs(y2 - y1):
        s = -1 if x2 > x1 else 1
        draw.line((x2, y2, x2 + 9 * s, y2 - 6), fill=COL_LINE, width=2)
        draw.line((x2, y2, x2 + 9 * s, y2 + 6), fill=COL_LINE, width=2)
    else:
        s = -1 if y2 > y1 else 1
        draw.line((x2, y2, x2 - 6, y2 + 9 * s), fill=COL_LINE, width=2)
        draw.line((x2, y2, x2 + 6, y2 + 9 * s), fill=COL_LINE, width=2)


def diagram_principal():
    img = Image.new("RGB", (1800, 1220), COL_BG)
    draw = ImageDraw.Draw(img)
    draw.text((50, 28), "SIRACOM - Modelo relacional principal", font=FONT_TITLE, fill=COL_TEXT)
    draw.text((50, 68), "Registro de ciudadanos, animales, salud animal y campanas municipales", font=FONT_SMALL, fill=(75, 88, 100))

    boxes = {}
    boxes["users"] = draw_table(draw, 720, 120, 360, "users", [
        ("pk", "id BIGINT"),
        ("", "name VARCHAR"),
        ("", "document_number VARCHAR"),
        ("", "email VARCHAR"),
        ("", "phone VARCHAR"),
        ("", "address TEXT"),
        ("", "status VARCHAR"),
    ])
    boxes["animals"] = draw_table(draw, 720, 410, 360, "animals", [
        ("pk", "id BIGINT"),
        ("fk", "user_id BIGINT"),
        ("fk", "species_id BIGINT"),
        ("fk", "breed_id BIGINT"),
        ("", "municipal_code VARCHAR"),
        ("", "name VARCHAR"),
        ("", "status VARCHAR"),
        ("", "condition VARCHAR"),
    ])
    boxes["species"] = draw_table(draw, 90, 190, 300, "species", [
        ("pk", "id BIGINT"),
        ("", "name VARCHAR"),
        ("", "description TEXT"),
    ])
    boxes["breeds"] = draw_table(draw, 90, 410, 300, "breeds", [
        ("pk", "id BIGINT"),
        ("fk", "species_id BIGINT"),
        ("", "name VARCHAR"),
    ])
    boxes["animal_photos"] = draw_table(draw, 90, 690, 320, "animal_photos", [
        ("pk", "id BIGINT"),
        ("fk", "animal_id BIGINT"),
        ("", "path VARCHAR"),
        ("", "is_primary BOOLEAN"),
    ])
    boxes["animal_history"] = draw_table(draw, 720, 760, 360, "animal_history", [
        ("pk", "id BIGINT"),
        ("fk", "animal_id BIGINT"),
        ("fk", "user_id BIGINT"),
        ("", "event_type VARCHAR"),
        ("", "description TEXT"),
    ])
    boxes["vaccinations"] = draw_table(draw, 1240, 160, 350, "vaccinations", [
        ("pk", "id BIGINT"),
        ("fk", "animal_id BIGINT"),
        ("fk", "vaccine_catalog_id BIGINT"),
        ("fk", "user_id BIGINT"),
        ("", "applied_at DATE"),
        ("", "next_due_at DATE"),
    ])
    boxes["health_procedures"] = draw_table(draw, 1240, 450, 370, "health_procedures", [
        ("pk", "id BIGINT"),
        ("fk", "animal_id BIGINT"),
        ("fk", "procedure_type_id BIGINT"),
        ("fk", "user_id BIGINT"),
        ("", "procedure_date DATE"),
        ("", "description TEXT"),
    ])
    boxes["campaigns"] = draw_table(draw, 1240, 760, 350, "campaigns", [
        ("pk", "id BIGINT"),
        ("fk", "campaign_type_id BIGINT"),
        ("", "title VARCHAR"),
        ("", "start_date DATE"),
        ("", "place VARCHAR"),
        ("", "status VARCHAR"),
    ])
    boxes["campaign_participants"] = draw_table(draw, 720, 1020, 380, "campaign_participants", [
        ("pk", "id BIGINT"),
        ("fk", "campaign_id BIGINT"),
        ("fk", "user_id BIGINT"),
        ("fk", "animal_id BIGINT"),
        ("", "attendance_status VARCHAR"),
    ])
    boxes["campaign_actions"] = draw_table(draw, 1240, 1020, 350, "campaign_actions", [
        ("pk", "id BIGINT"),
        ("fk", "campaign_id BIGINT"),
        ("fk", "animal_id BIGINT"),
        ("fk", "user_id BIGINT"),
        ("", "action_type VARCHAR"),
    ])

    # Conexiones por espacios libres. No atraviesan cuadros.
    polyline(draw, [(900, 332), (900, 410)])  # users -> animals
    polyline(draw, [(240, 346), (240, 410)])  # species -> breeds
    polyline(draw, [(390, 250), (600, 250), (600, 470), (720, 470)])  # species -> animals
    polyline(draw, [(390, 500), (620, 500), (620, 515), (720, 515)])  # breeds -> animals
    polyline(draw, [(410, 765), (620, 765), (620, 570), (720, 570)])  # photos -> animals
    polyline(draw, [(900, 636), (900, 760)])  # animals -> history
    polyline(draw, [(1080, 485), (1160, 485), (1160, 255), (1240, 255)])  # animals -> vaccinations
    polyline(draw, [(1080, 535), (1160, 535), (1160, 540), (1240, 540)])  # animals -> procedures
    polyline(draw, [(1590, 920), (1590, 975), (910, 975), (910, 1020)])  # campaigns -> participants
    polyline(draw, [(1415, 916), (1415, 1020)])  # campaigns -> actions

    draw.text((50, 1170), "Nota: diagrama resumido para informe. Se muestran las tablas principales y relaciones sin saturar la imagen.", font=FONT_SMALL, fill=(75, 88, 100))
    path = OUT / "BaseDatosSIRACOM.png"
    img.save(path, quality=95)
    return path


def diagram_complementario():
    img = Image.new("RGB", (1700, 1120), COL_BG)
    draw = ImageDraw.Draw(img)
    draw.text((50, 28), "SIRACOM - Modelo relacional complementario", font=FONT_TITLE, fill=COL_TEXT)
    draw.text((50, 68), "Publicaciones, avisos, notificaciones, seguridad y auditoria", font=FONT_SMALL, fill=(75, 88, 100))

    boxes = {}
    boxes["users"] = draw_table(draw, 90, 130, 330, "users", [
        ("pk", "id BIGINT"),
        ("", "name VARCHAR"),
        ("", "document_number VARCHAR"),
        ("", "email VARCHAR"),
        ("", "status VARCHAR"),
    ])
    boxes["animals"] = draw_table(draw, 90, 450, 330, "animals", [
        ("pk", "id BIGINT"),
        ("fk", "user_id BIGINT"),
        ("", "municipal_code VARCHAR"),
        ("", "name VARCHAR"),
        ("", "condition VARCHAR"),
    ])
    boxes["posts"] = draw_table(draw, 620, 130, 340, "posts", [
        ("pk", "id BIGINT"),
        ("fk", "user_id BIGINT"),
        ("fk", "post_type_id BIGINT"),
        ("", "title VARCHAR"),
        ("", "content TEXT"),
        ("", "visibility VARCHAR"),
    ])
    boxes["post_photos"] = draw_table(draw, 1170, 120, 310, "post_photos", [
        ("pk", "id BIGINT"),
        ("fk", "post_id BIGINT"),
        ("", "path VARCHAR"),
    ])
    boxes["comments"] = draw_table(draw, 1170, 340, 330, "comments", [
        ("pk", "id BIGINT"),
        ("fk", "post_id BIGINT"),
        ("fk", "user_id BIGINT"),
        ("", "content TEXT"),
        ("", "status VARCHAR"),
    ])
    boxes["lost_notices"] = draw_table(draw, 620, 455, 350, "lost_notices", [
        ("pk", "id BIGINT"),
        ("fk", "animal_id BIGINT"),
        ("fk", "user_id BIGINT"),
        ("fk", "post_id BIGINT"),
        ("", "lost_date DATE"),
        ("", "lost_place VARCHAR"),
    ])
    boxes["notifications"] = draw_table(draw, 1170, 620, 360, "notifications", [
        ("pk", "id BIGINT"),
        ("fk", "user_id BIGINT"),
        ("", "title VARCHAR"),
        ("", "message TEXT"),
        ("", "read_at DATETIME"),
    ])
    boxes["audit_logs"] = draw_table(draw, 620, 800, 360, "audit_logs", [
        ("pk", "id BIGINT"),
        ("fk", "user_id BIGINT"),
        ("", "action VARCHAR"),
        ("", "table_name VARCHAR"),
        ("", "record_id BIGINT"),
    ])
    boxes["roles_permissions"] = draw_table(draw, 90, 835, 360, "roles / permissions", [
        ("pk", "roles.id BIGINT"),
        ("pk", "permissions.id BIGINT"),
        ("fk", "model_has_roles.model_id"),
        ("fk", "role_has_permissions.role_id"),
    ])

    boxes["adoptions"] = draw_table(draw, 1170, 840, 330, "adoptions", [
        ("pk", "id BIGINT"),
        ("fk", "animal_id BIGINT"),
        ("fk", "user_id BIGINT"),
        ("", "status VARCHAR"),
        ("", "description TEXT"),
    ])

    # Rutas limpias por espacios libres.
    polyline(draw, [(420, 210), (620, 210)])  # users -> posts
    polyline(draw, [(960, 185), (1170, 185)])  # posts -> photos
    polyline(draw, [(960, 270), (1080, 270), (1080, 420), (1170, 420)])  # posts -> comments
    polyline(draw, [(790, 310), (790, 455)])  # posts -> lost notices
    polyline(draw, [(420, 540), (620, 540)])  # animals -> lost notices
    polyline(draw, [(420, 585), (520, 585), (520, 905), (620, 905)])  # animals -> audit
    polyline(draw, [(420, 250), (520, 250), (520, 705), (1170, 705)])  # users -> notifications
    polyline(draw, [(255, 294), (50, 294), (50, 905), (90, 905)])  # users -> roles
    polyline(draw, [(420, 600), (520, 600), (520, 700), (1040, 700), (1040, 925), (1170, 925)])  # animals -> adoptions

    draw.text((50, 1060), "Nota: diagrama complementario para mostrar modulos de comunicacion, seguridad, adopciones y trazabilidad.", font=FONT_SMALL, fill=(75, 88, 100))
    path = OUT / "BaseDatosSIRACOM_complementario.png"
    img.save(path, quality=95)
    return path


if __name__ == "__main__":
    print(diagram_principal())
    print(diagram_complementario())
