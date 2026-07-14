# Esquema del informe SIRACOM para Overleaf

Este esquema toma como referencia la estructura del informe de practicas proporcionado y la adapta al proyecto SIRACOM. La idea es trabajar el informe por partes, usando archivos separados en Overleaf para que sea mas facil avanzar, corregir y ampliar.

## Formato aplicado

El archivo `main.tex` ya incluye el formato solicitado para todo el documento:

- Papel A4.
- Letra Courier de 11 puntos.
- Interlineado 1.5.
- Margen izquierdo de 3 cm.
- Margen derecho de 2.5 cm.
- Margen superior de 2.5 cm.
- Margen inferior de 2.5 cm.
- Numeracion de pagina en la parte inferior derecha.
- Parrafos justificados.

## Esquema final obligatorio

```text
1. Titulo de la Practica
2. Datos generales de la institucion
3. Area donde realiza las practicas
4. Planteamiento del problema
5. Justificacion
6. Objetivos
   a. Objetivo general
   b. Objetivos especificos
7. Marco Teorico de la Practica
   a. Antecedentes
   b. Bases teoricas
8. Metodologia de desarrollo de la practica
9. Desarrollo de la practica
10. Conclusiones
11. Bibliografia
```

Los anexos pueden agregarse al final solo si son solicitados o necesarios como evidencia, pero no deben aparecer como una seccion numerada del esquema principal.

## Archivos del proyecto Overleaf

```text
main.tex
sections/
  01_portada_indice.tex
  02_contexto_institucional.tex
  03_problema_objetivos.tex
  04_marco_teorico.tex
  05_metodologia.tex
  06_desarrollo_sistema.tex
  07_pruebas_resultados.tex
  08_conclusiones_recomendaciones.tex
  09_bibliografia.tex
  10_anexos.tex
```

## Portada e indice

Incluye:

- Escudo de la Universidad en el lado izquierdo.
- Nombre de la Universidad en la parte superior central.
- Nombre de la Facultad.
- Nombre de la Escuela Profesional.
- Escudo de la Escuela Profesional en el centro.
- Titulo del informe en el centro.
- Nombre de la entidad y/o institucion.
- Autor en la parte derecha inferior.
- Texto: Informe de Practicas Pre Profesionales realizado en la organizacion.
- Semestre.
- Fecha en la parte central inferior.
- Indice automatico.

Archivo sugerido: `sections/01_portada_indice.tex`

## Secciones 1, 2 y 3: Contexto institucional

Equivale a las primeras secciones del informe de referencia.

Incluye:

- Titulo de la practica.
- Datos generales de la institucion.
- Nombre, RUC, direccion, representante, correo y pagina web.
- Mision y vision institucional.
- Area donde se realizaron las practicas.
- Descripcion breve de la Oficina de Tecnologias de la Informacion y su relacion con la Unidad de Zoonosis y Tenencia Responsable.

Archivo sugerido: `sections/02_contexto_institucional.tex`

## Secciones 4, 5 y 6: Problema, justificacion y objetivos

Esta parte explica por que se desarrollo SIRACOM.

Incluye:

- Planteamiento del problema.
- Limitaciones del proceso anterior.
- Necesidad de centralizar informacion de ciudadanos, animales, campanas, vacunaciones, adopciones, animales callejeros y reportes.
- Justificacion tecnica, institucional y social.
- Objetivo general.
- Objetivos especificos.

Archivo sugerido: `sections/03_problema_objetivos.tex`

## Seccion 7: Marco teorico

Debe explicar los conceptos que sustentan el proyecto.

Incluye:

- Antecedentes del registro municipal de animales de compania.
- Sistemas de informacion.
- Base de datos relacional.
- Arquitectura web.
- Aplicaciones SPA.
- API REST.
- Autenticacion y control de acceso.
- Tenencia responsable de animales de compania.
- Trazabilidad de informacion.
- Tecnologias usadas: Laravel, React, TypeScript, MySQL, Docker, Nginx, FastAPI y YOLO.

Archivo sugerido: `sections/04_marco_teorico.tex`

## Seccion 8: Metodologia de desarrollo

Debe mostrar como se organizo el trabajo.

Incluye:

- Metodologia agil incremental basada en XP.
- Planificacion.
- Roles o actores del sistema.
- Requerimientos funcionales.
- Requerimientos no funcionales.
- Historias de usuario.
- Plan de iteraciones.
- Cronograma de actividades.
- Entregables generados.

Archivo sugerido: `sections/05_metodologia.tex`

## Seccion 9: Desarrollo de la practica

Es la parte mas amplia del informe. Describe que se construyo.

Incluye:

- Analisis de requerimientos.
- Arquitectura general del sistema.
- Diseno de base de datos.
- Modulo de autenticacion y roles.
- Portal publico de visitantes.
- Portal ciudadano.
- Modulo de animales de compania.
- Codigo municipal unico y carnet animal.
- Modulo de salud animal.
- Modulo de campanas municipales.
- Modulo de adopciones.
- Modulo de animales callejeros.
- Publicaciones, comentarios y notificaciones.
- Reportes.
- Servicio de vision artificial, si se incluye en el alcance final.
- Despliegue con Docker, Nginx, backend, frontend y base de datos.

Archivo sugerido: `sections/06_desarrollo_sistema.tex`

## Subseccion dentro de la seccion 9: Pruebas y resultados

Debe evidenciar que el sistema funciona.

Incluye:

- Pruebas de autenticacion.
- Pruebas de registro de usuarios.
- Pruebas de registro y edicion de animales.
- Pruebas de carnet y codigo animal.
- Pruebas de campanas.
- Pruebas de publicaciones.
- Pruebas de permisos por rol.
- Pruebas de reportes.
- Observaciones encontradas.
- Ajustes realizados.
- Resultados obtenidos.

Archivo sugerido: `sections/07_pruebas_resultados.tex`

Importante: este archivo debe mantener `\subsection{Pruebas y resultados}` para no crear una seccion numerada adicional.

## Seccion 10: Conclusiones

Incluye:

- Conclusiones alineadas a los objetivos.
- Aportes del sistema a la municipalidad.

Archivo sugerido: `sections/08_conclusiones_recomendaciones.tex`

## Seccion 11: Bibliografia

Incluye fuentes sobre:

- Sistemas de informacion.
- Ingenieria de software.
- Laravel.
- React.
- MySQL.
- Desarrollo web.
- Tenencia responsable o registro municipal de animales.

Archivo sugerido: `sections/09_bibliografia.tex`

## Anexos opcionales, sin numeracion

Incluye:

- Capturas del sistema.
- Tablas de requerimientos.
- Historias de usuario.
- Cronograma.
- Evidencias de despliegue.
- Manual breve de uso, si lo solicitan.
- Documentos institucionales, si corresponde.

Archivo sugerido: `sections/10_anexos.tex`

## Orden recomendado de trabajo

1. Completar datos reales de portada e institucion.
2. Redactar problema, justificacion y objetivos.
3. Completar metodologia con iteraciones e historias de usuario.
4. Desarrollar la seccion tecnica por modulos.
5. Insertar capturas como evidencias.
6. Agregar pruebas y resultados.
7. Cerrar con conclusiones, bibliografia y anexos opcionales.
