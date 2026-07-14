from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import (
    Image,
    KeepTogether,
    ListFlowable,
    ListItem,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "output" / "pdf"
OUT_DIR.mkdir(parents=True, exist_ok=True)
OUTPUT = OUT_DIR / "informe_siracom_primeras_6_secciones.pdf"

LOGO_UNIVERSIDAD = ROOT / "docs" / "informe_final_practicas_siracom" / "logoutea.jpg"
LOGO_SISTEMAS = Path(r"C:\Users\User\Pictures\SIRACOM\logo sis.jpg")


PAGE_WIDTH, PAGE_HEIGHT = A4
LEFT_MARGIN = 3 * cm
RIGHT_MARGIN = 2.5 * cm
TOP_MARGIN = 2.5 * cm
BOTTOM_MARGIN = 2.5 * cm


def make_styles():
    styles = getSampleStyleSheet()
    base = ParagraphStyle(
        "BaseCourier",
        parent=styles["Normal"],
        fontName="Courier",
        fontSize=11,
        leading=16.5,
        alignment=TA_JUSTIFY,
        spaceAfter=3,
        firstLineIndent=1.2 * cm,
    )
    title = ParagraphStyle(
        "TitleCourier",
        parent=base,
        fontName="Courier-Bold",
        fontSize=11,
        leading=16.5,
        alignment=TA_LEFT,
        firstLineIndent=0,
        spaceBefore=10,
        spaceAfter=8,
    )
    subtitle = ParagraphStyle(
        "SubtitleCourier",
        parent=base,
        fontName="Courier-Bold",
        fontSize=11,
        leading=16.5,
        alignment=TA_LEFT,
        firstLineIndent=0,
        spaceBefore=6,
        spaceAfter=4,
    )
    centered = ParagraphStyle(
        "CenteredCourier",
        parent=base,
        fontName="Courier-Bold",
        fontSize=11,
        leading=16.5,
        alignment=TA_CENTER,
        firstLineIndent=0,
        spaceAfter=7,
    )
    right = ParagraphStyle(
        "RightCourier",
        parent=base,
        fontName="Courier-Bold",
        fontSize=11,
        leading=16.5,
        alignment=TA_RIGHT,
        firstLineIndent=0,
    )
    label = ParagraphStyle(
        "LabelCourier",
        parent=base,
        fontName="Courier-Bold",
        firstLineIndent=0,
        alignment=TA_LEFT,
        spaceAfter=2,
    )
    no_indent = ParagraphStyle(
        "NoIndentCourier",
        parent=base,
        firstLineIndent=0,
        alignment=TA_JUSTIFY,
    )
    return {
        "base": base,
        "title": title,
        "subtitle": subtitle,
        "centered": centered,
        "right": right,
        "label": label,
        "no_indent": no_indent,
    }


def para(text, style):
    return Paragraph(text.replace("\n", "<br/>"), style)


def draw_footer(canvas, doc):
    canvas.saveState()
    page_number = canvas.getPageNumber() - 1
    if page_number >= 1:
        canvas.setFont("Courier", 11)
        canvas.drawRightString(PAGE_WIDTH - RIGHT_MARGIN, 1.25 * cm, str(page_number))
    canvas.restoreState()


def cover(styles):
    story = []
    logo_universidad = Image(str(LOGO_UNIVERSIDAD), width=3.0 * cm, height=3.0 * cm)
    logo_sistemas = Image(str(LOGO_SISTEMAS), width=4.2 * cm, height=4.2 * cm)
    logos = Table(
        [[logo_universidad, logo_sistemas]],
        colWidths=[5.0 * cm, 5.0 * cm],
        hAlign="CENTER",
    )
    logos.setStyle(
        TableStyle(
            [
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                ("TOPPADDING", (0, 0), (-1, -1), 0),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
            ]
        )
    )
    story.append(Spacer(1, 0.9 * cm))
    story.append(logos)
    story.append(Spacer(1, 1.0 * cm))
    story.append(para("ESCUELA PROFESIONAL DE INGENIERÍA DE SISTEMAS E", styles["centered"]))
    story.append(para("INFORMÁTICA", styles["centered"]))
    story.append(Spacer(1, 1.0 * cm))
    story.append(para("PRÁCTICAS PRE PROFESIONALES", styles["centered"]))
    story.append(Spacer(1, 0.8 * cm))
    story.append(
        para(
            "DESARROLLO E IMPLEMENTACIÓN DEL SISTEMA PARA EL REGISTRO Y GESTIÓN "
            "DE ANIMALES DE COMPAÑÍA (SIRACOM) EN LA MUNICIPALIDAD DISTRITAL "
            "DE SAN JERÓNIMO - CUSCO",
            styles["centered"],
        )
    )
    story.append(Spacer(1, 0.8 * cm))
    story.append(para("Municipalidad Distrital de San Jerónimo - Cusco", styles["centered"]))
    story.append(Spacer(1, 0.8 * cm))
    story.append(para("ALUMNO:  QUISPE CHAMPI DAVID", styles["centered"]))
    story.append(Spacer(1, 1.1 * cm))
    story.append(para("CUSCO-PERÚ", styles["centered"]))
    story.append(para("2026", styles["centered"]))
    story.append(PageBreak())
    return story


def bullet_list(items, styles):
    return ListFlowable(
        [ListItem(para(item, styles["no_indent"]), leftIndent=0) for item in items],
        bulletType="bullet",
        start="square",
        leftIndent=1.2 * cm,
        bulletFontName="Courier",
        bulletFontSize=11,
    )


def body(styles):
    story = []
    story.append(para("1. Título de la Práctica", styles["title"]))
    story.append(
        para(
            "Desarrollo e implementación del sistema para el registro y gestión de "
            "animales de compañía (SIRACOM) en la Municipalidad Distrital de San "
            "Jerónimo - Cusco.",
            styles["base"],
        )
    )

    story.append(para("2. Datos generales de la institución", styles["title"]))
    data = [
        ("Nombre:", "Municipalidad Distrital de San Jerónimo - Cusco."),
        ("Área:", "Oficina de Tecnologías de la Información."),
        ("Director:", "Ing. Adrián Valer Bellota."),
        ("RUC:", "20159386253."),
        ("Ubicación:", "San Jerónimo, Cusco - Perú."),
        ("Dirección:", "Plaza de Armas, Distrito de San Jerónimo, Cusco."),
        ("Correo electrónico:", "municipalidad@munisanjeronimocusco.gob.pe."),
        ("Página web:", "https://www.munisanjeronimocusco.gob.pe."),
    ]
    for label, value in data:
        story.append(para(f"<b>{label}</b> {value}", styles["no_indent"]))

    story.append(para("3. Área donde realiza las prácticas", styles["title"]))
    story.append(
        para(
            "Las prácticas preprofesionales se desarrollaron en la Oficina de "
            "Tecnologías de la Información (OTI) de la Municipalidad Distrital de "
            "San Jerónimo, área encargada de la gestión, mantenimiento y soporte "
            "de los sistemas informáticos, redes, servidores y equipos tecnológicos "
            "de la institución.",
            styles["base"],
        )
    )
    story.append(
        para(
            "Asimismo, la OTI cumple un rol fundamental en el desarrollo e "
            "implementación de soluciones tecnológicas que permiten optimizar los "
            "procesos administrativos y mejorar los servicios brindados a la "
            "ciudadanía. En este contexto, se trabajó en coordinación con la Unidad "
            "de Zoonosis y Tenencia Responsable para la mejora del sistema SIRACOM.",
            styles["base"],
        )
    )

    story.append(para("4. Planteamiento del problema", styles["title"]))
    problem_paragraphs = [
        "La Municipalidad Distrital de San Jerónimo cuenta actualmente con una "
        "plataforma destinada al registro e identificación de animales de compañía. "
        "De acuerdo con el sistema existente, sus funcionalidades se encuentran "
        "orientadas principalmente al registro de propietarios y animales, la "
        "generación de una cartilla de identificación, la consulta de mascotas "
        "registradas y la actualización de determinados estados, como el "
        "fallecimiento o la transferencia del animal a otro propietario.",
        "Si bien esta plataforma permitió iniciar la digitalización del registro "
        "municipal de animales de compañía, su alcance resulta insuficiente frente "
        "a las necesidades operativas actuales de la Unidad de Zoonosis y Tenencia "
        "Responsable. El sistema existente se concentra principalmente en el "
        "registro básico realizado por el ciudadano y no proporciona herramientas "
        "suficientes para administrar integralmente la información, realizar el "
        "seguimiento de los animales ni gestionar las actividades desarrolladas por "
        "el personal municipal.",
        "Entre las principales limitaciones identificadas se encuentra la ausencia "
        "de un módulo administrativo completo que permita al personal autorizado "
        "consultar, buscar, filtrar, corregir y gestionar los registros de "
        "ciudadanos y animales. Asimismo, no se dispone de una adecuada gestión de "
        "roles y permisos para diferenciar las funciones correspondientes a "
        "ciudadanos, administradores de zoonosis y otros usuarios autorizados.",
        "El sistema anterior tampoco permite gestionar campañas municipales de "
        "vacunación, esterilización, desparasitación u otras actividades de "
        "zoonosis. Esto impide registrar adecuadamente las fechas, lugares, "
        "responsables, participantes, asistencias y procedimientos realizados "
        "durante cada campaña. Como consecuencia, el seguimiento de estas "
        "actividades y la elaboración de información administrativa requieren "
        "procesos adicionales o registros separados.",
        "Otra limitación importante es la ausencia de un historial integral para "
        "cada animal de compañía. La plataforma no permite conservar de manera "
        "organizada la información relacionada con vacunas, procedimientos de "
        "salud, participaciones en campañas y cambios relevantes en su condición. "
        "Esta situación dificulta la trazabilidad del animal y limita la consulta "
        "de sus antecedentes por parte de los ciudadanos y del personal municipal.",
        "Además, el sistema existente no contempla funcionalidades para gestionar "
        "animales en adopción, publicar avisos de animales perdidos, registrar "
        "animales callejeros ni realizar el seguimiento de los casos atendidos por "
        "la Unidad de Zoonosis. Tampoco dispone de módulos para publicaciones "
        "informativas, comentarios moderados, notificaciones a los usuarios o "
        "comunicación de nuevas campañas municipales.",
        "En el ámbito administrativo, no se evidencia la disponibilidad de reportes "
        "sobre ciudadanos, animales registrados, campañas, vacunas, procedimientos "
        "de salud o animales callejeros. La ausencia de reportes y mecanismos de "
        "exportación limita la obtención de indicadores y dificulta el uso de la "
        "información para la planificación de actividades y la toma de decisiones. "
        "Asimismo, se requiere incorporar mecanismos de auditoría que permitan "
        "conocer las acciones realizadas dentro del sistema.",
        "Por lo expuesto, resulta necesario desarrollar un nuevo sistema web "
        "denominado SIRACOM. Este sistema no constituye una modificación directa "
        "de la plataforma anterior, sino una solución independiente con una nueva "
        "arquitectura, nuevos módulos y una estructura de datos adecuada para la "
        "gestión integral de animales de compañía y las actividades de zoonosis.",
        "Como parte del proceso de implementación, únicamente se reutilizará la "
        "información almacenada en la base de datos del sistema anterior mediante "
        "un proceso de migración. Para ello, los datos existentes deberán ser "
        "revisados, depurados, transformados y adaptados a la estructura de la "
        "nueva base de datos, procurando conservar la información válida de "
        "ciudadanos y animales, evitar duplicidades y garantizar su integridad "
        "durante la transición al nuevo sistema.",
    ]
    for paragraph in problem_paragraphs:
        story.append(para(paragraph, styles["base"]))

    story.append(para("5. Justificación", styles["title"]))
    justification_paragraphs = [
        "El desarrollo de un nuevo Sistema Municipal de Registro de Animales de "
        "Compañía y Zoonosis se justifica por la necesidad de contar con una "
        "solución tecnológica que permita gestionar de manera integral, organizada "
        "y segura la información de los ciudadanos, los animales de compañía y las "
        "actividades realizadas por la Unidad de Zoonosis y Tenencia Responsable "
        "de la Municipalidad Distrital de San Jerónimo.",
        "El sistema existente presenta un alcance limitado, debido a que se "
        "encuentra orientado principalmente al registro básico de propietarios y "
        "animales, la generación de cartillas de identificación y la actualización "
        "de determinados estados. Estas funcionalidades no permiten cubrir "
        "adecuadamente los nuevos requerimientos operativos y administrativos del "
        "área de zoonosis.",
        "Por esta razón, se desarrollará desde cero un nuevo sistema web que "
        "incorpore una arquitectura organizada y módulos destinados a la "
        "administración de usuarios, animales de compañía, campañas municipales, "
        "participación en campañas, salud animal, adopciones, animales perdidos, "
        "animales callejeros, publicaciones, notificaciones y reportes "
        "administrativos.",
        "La implementación del nuevo sistema permitirá centralizar la información, "
        "reducir el uso de registros dispersos, facilitar la búsqueda y "
        "actualización de datos, conservar el historial de cada animal y mejorar "
        "la trazabilidad de las acciones realizadas. Asimismo, permitirá generar "
        "información útil para el seguimiento de los animales y la toma de "
        "decisiones por parte del personal municipal.",
        "El proyecto también contribuirá al proceso de transformación digital de "
        "la Municipalidad Distrital de San Jerónimo, mejorando la atención "
        "brindada a los ciudadanos y fortaleciendo las actividades relacionadas "
        "con el control sanitario, la protección animal y la tenencia responsable.",
        "Finalmente, para conservar la información válida registrada previamente, "
        "se realizará la migración de los datos existentes hacia la nueva base de "
        "datos. Este proceso incluirá la revisión, depuración y adaptación de los "
        "registros, con el propósito de evitar duplicidades, mantener la integridad "
        "de la información y facilitar la transición hacia el nuevo sistema.",
    ]
    for paragraph in justification_paragraphs:
        story.append(para(paragraph, styles["base"]))

    story.append(para("6. Objetivos", styles["title"]))
    story.append(para("6.1. Objetivo general", styles["subtitle"]))
    story.append(
        para(
            "Desarrollar e implementar el sistema SIRACOM para optimizar el "
            "registro, control y gestión de la información relacionada con los "
            "animales de compañía en la Municipalidad Distrital de San Jerónimo.",
            styles["base"],
        )
    )
    story.append(para("6.2. Objetivos específicos", styles["subtitle"]))
    for item in [
        "Implementar funcionalidades para el registro y administración de "
        "ciudadanos y animales de compañía dentro del sistema SIRACOM.",
        "Desarrollar módulos orientados a la gestión de campañas municipales, "
        "publicaciones de animales perdidos y procesos de adopción.",
        "Implementar funcionalidades de historial, consulta y generación de "
        "reportes para facilitar el control y seguimiento de la información.",
        "Aplicar una arquitectura organizada que facilite el mantenimiento, "
        "escalabilidad y actualización continua del sistema.",
    ]:
        story.append(para(item, styles["no_indent"]))
    return story


def main():
    styles = make_styles()
    doc = SimpleDocTemplate(
        str(OUTPUT),
        pagesize=A4,
        rightMargin=RIGHT_MARGIN,
        leftMargin=LEFT_MARGIN,
        topMargin=TOP_MARGIN,
        bottomMargin=BOTTOM_MARGIN,
        title="Informe SIRACOM - Primeras 6 secciones",
        author="Quispe Champi David",
    )
    story = cover(styles) + body(styles)
    doc.build(story, onFirstPage=draw_footer, onLaterPages=draw_footer)
    print(OUTPUT)


if __name__ == "__main__":
    main()
