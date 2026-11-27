"""Actualiza la copia académica sin modificar el PowerPoint original."""
import argparse
import copy
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE, MSO_SHAPE_TYPE
from pptx.util import Inches, Pt

ROOT = Path(__file__).resolve().parents[1]
MATERIAL = ROOT / 'public' / 'material'
INK, GREEN, LIME, MUTED, WHITE, BG = '142737', '086D59', 'C8F5B5', '536B7A', 'FFFFFF', 'F2F5F7'


def cambiar(slide, anterior, nuevo):
    shape = next(s for s in slide.shapes if s.has_text_frame and s.text == anterior)
    paragraphs = shape.text_frame.paragraphs
    lines = nuevo.split('\n')
    for i, line in enumerate(lines):
        paragraph = paragraphs[i] if i < len(paragraphs) else shape.text_frame.add_paragraph()
        if paragraph.runs:
            paragraph.runs[0].text = line
            for run in paragraph.runs[1:]:
                run.text = ''
        else:
            paragraph.text = line
    for paragraph in list(shape.text_frame.paragraphs)[len(lines):]:
        paragraph._p.getparent().remove(paragraph._p)


def texto(slide, content, x, y, w, h, size=18, color=INK, bold=False, mono=False):
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    frame = box.text_frame
    frame.word_wrap = True
    frame.margin_left = frame.margin_right = 0
    frame.margin_top = frame.margin_bottom = 0
    for i, line in enumerate(content.split('\n')):
        p = frame.paragraphs[0] if i == 0 else frame.add_paragraph()
        p.text = line
        p.font.name = 'Courier New' if mono else 'Calibri'
        p.font.size = Pt(size)
        p.font.bold = bold
        p.font.color.rgb = RGBColor.from_string(color)
        p.space_after = Pt(8)
    return box


def caja(slide, x, y, w, h, color):
    sh = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
    sh.fill.solid()
    sh.fill.fore_color.rgb = RGBColor.from_string(color)
    sh.line.fill.background()
    return sh


def nueva(pres, fuente, titulo, seccion, numero):
    slide = pres.slides.add_slide(fuente.slide_layout)
    for placeholder in list(slide.placeholders):
        placeholder.element.getparent().remove(placeholder.element)
    slide.background.fill.solid()
    slide.background.fill.fore_color.rgb = RGBColor.from_string(BG)
    # Mantiene el logo y el pie repetidos de la plantilla.
    for shape in fuente.shapes:
        if (shape.top < Inches(1) and shape.left > Inches(10)) or shape.top > Inches(7.08):
            if shape.has_text_frame and shape.text.strip().isdigit():
                continue
            slide.shapes._spTree.insert_element_before(copy.deepcopy(shape.element), 'p:extLst')
    texto(slide, seccion, .6, .43, 10, .3, 13, GREEN, True)
    texto(slide, titulo, .6, .86, 11.8, .7, 36, INK, True)
    texto(slide, str(numero), 12.45, 7.05, .3, .2, 10, MUTED)
    return slide


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('original', type=Path)
    args = parser.parse_args()
    pres = Presentation(args.original)
    if len(pres.slides) != 8:
        raise ValueError('Se espera la presentación original de ocho diapositivas.')
    cambiar(pres.slides[1], 'Andrés necesita el carro para trabajar mañana. El taller reorganiza la agenda para atenderlo primero.', 'Una urgencia puede justificar atención prioritaria. Esta API aplica el recargo; no reordena la agenda.')
    cambiar(pres.slides[3], 'RESPUESTA · HTTP 201', 'RESPUESTA · 201 · EXTRACTO')
    cambiar(pres.slides[3], '{\n  "id": 3,\n  "placa": "HJK456",\n  "totalPagar": 511000\n  …\n}', '{\n  "id": 3,\n  "placa": "HJK456",\n  "totalPagar": 511000\n}')
    cambiar(pres.slides[4], 'RESPUESTA · 200 OK', 'RESPUESTA · 200 · EXTRACTO')
    cambiar(pres.slides[4], 'Cómo se escriben los datos: claves y valores entre llaves.', 'Formato de datos: objetos, arreglos y valores.')

    demo = pres.slides[6]
    cambiar(demo, 'Consultar el id 99', 'Consultar el id no-existe')
    # Las animaciones de las capturas eliminadas ya no pueden apuntar a esos objetos.
    for timing in demo.element.xpath('./p:timing'):
        timing.getparent().remove(timing)
    for shape in list(demo.shapes):
        if shape.shape_type == MSO_SHAPE_TYPE.PICTURE or shape.shape_id in {12, 13, 20, 27, 28, 35}:
            shape.element.getparent().remove(shape.element)
    # Sustituye capturas antiguas por indicaciones que coinciden con la versión actual.
    for content, x, y in [
        ('FORMULARIO → SERVIDOR\nPOST /api/turnos\n201 · HJK456 · total 511000', .95, 2.65),
        ('ENTRADA → CAPA → SALIDA\nCambia ambos paneles por paso.\nEl intercambio real se conserva.', 7.12, 2.65),
        ('VALIDACIÓN → 400\nTres detalles en el formulario.\nServicio omitido: no se guarda.', .95, 5.38),
        ('BÚSQUEDA → 404\nEl servicio sí busca el turno.\nSin coincidencia: responde error.', 7.12, 5.38),
    ]:
        texto(demo, content, x, y, 5.15, 1.35, 18, GREEN)

    cierre = pres.slides[7]
    cambiar(cierre, '07 · CIERRE', '09 · CIERRE')
    cambiar(cierre, '25', '4')
    cambiar(cierre, 'casos de la API', 'estados HTTP')
    cambiar(cierre, 'todos pasaron (200 · 201 · 400 · 404)', '200 · 201 · 400 · 404')
    cambiar(cierre, '13', '3')
    cambiar(cierre, 'comprobaciones del frontend', 'clientes de una API')
    cambiar(cierre, 'formulario, recorrido, errores y móvil', 'Navegador · Postman · Swagger UI')

    postman = nueva(pres, pres.slides[4], 'La misma API desde Postman', '07 · OTRO CLIENTE HTTP', 8)
    for i, (title, desc) in enumerate([
        ('1 · Importar', 'Colección del proyecto\nbaseUrl: localhost:3000'),
        ('2 · Crear y consultar', 'POST → 201\nGuardar y consultar el id real'),
        ('3 · Provocar errores', '400: cuatro detalles o JSON roto\n404: id no-existe'),
    ]):
        x = .6 + i * 4.16
        caja(postman, x, 1.95, 3.96, 1.9, WHITE)
        texto(postman, title, x + .22, 2.15, 3.52, .4, 22, GREEN, True)
        texto(postman, desc, x + .22, 2.75, 3.52, .85, 17)
    caja(postman, .6, 4.18, 7.5, 2.42, INK)
    texto(postman, 'PRUEBAS AUTOMÁTICAS', .88, 4.4, 6.9, .4, 14, LIME, True)
    texto(postman, '10 peticiones en orden\nTarifa y placa · estados HTTP\nErrores sin registros ni ids nuevos', .88, 5.02, 6.9, 1.38, 22, WHITE)
    texto(postman, 'Postman → HTTP → Express\n\nActualizar el navegador muestra\nel turno creado desde otro cliente.', 8.55, 4.55, 4.12, 1.9, 21, GREEN, True)

    swagger = nueva(pres, pres.slides[4], 'Contrato y pruebas con Swagger UI', '08 · DOCUMENTAR Y EJECUTAR', 9)
    for x, title, description, color in [
        (.6, 'OpenAPI', 'Describe rutas, esquemas,\nejemplos y respuestas.\n\n/openapi.json', WHITE),
        (4.77, 'Swagger UI', 'Presenta el contrato\ny envía peticiones HTTP.\n\n/api-docs/', LIME),
        (8.94, 'Servidor', 'Valida en el controlador.\nCalcula en el servicio.\n\nLa misma API REST.', WHITE),
    ]:
        caja(swagger, x, 2.05, 3.8, 2.9, color)
        texto(swagger, title, x + .25, 2.32, 3.3, .45, 26, GREEN, True)
        texto(swagger, description, x + .25, 3.08, 3.3, 1.65, 20)
    caja(swagger, .6, 5.35, 12.15, 1.1, INK)
    texto(swagger, 'Try it out → Execute → Server response', .9, 5.58, 11.55, .5, 27, WHITE, True)
    texto(swagger, 'El contrato documenta; el código del backend ejecuta y valida.', .9, 6.67, 11.5, .35, 18, MUTED)

    # Inserta las dos diapositivas nuevas antes del cierre, sin duplicar partes del paquete.
    ids = pres.slides._sldIdLst
    ultimo = list(ids)[7]
    ids.remove(ultimo)
    ids.append(ultimo)
    for slide in pres.slides:
        if slide.has_notes_slide:
            slide.notes_slide.notes_text_frame.clear()
    MATERIAL.mkdir(exist_ok=True)
    destino = MATERIAL / 'Del_formulario_al_servidor_revisada.pptx'
    pres.save(destino)
    print(f'Presentación de {len(pres.slides)} diapositivas: {destino}')


if __name__ == '__main__':
    main()
