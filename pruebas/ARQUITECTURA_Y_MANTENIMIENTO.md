# Mantenimiento del laboratorio

- `index.html`: estructura de la interfaz (sin duplicar paneles).
- `css/estilos.css`: estilos consolidados; mantener agrupadas las reglas nuevas al final hasta una refactorización comprobada.
- `js/main.js`: orquestador de escena, sistema y selección.
- `js/exploracionClinica.js`: navegación por regiones, patologías educativas y cortes; usa callbacks del orquestador, no crea geometría propia.
- `js/practicaAnatomica.js`: examen y resultados de identificación, independiente de los recursos externos.
- `js/vista2d.js`: vistas ortográficas y referencias relacionadas. Los datos de proyección se muestran en Matemáticas.
- `js/atlas.js`, `js/atlasFemenino.js`, `js/atlasProfesional.js`: las tres fuentes de modelos no tienen la misma cobertura y no deben mezclarse como si compartieran los mismos IDs.
- `herramientas/servidor_medico.py`: servidor local con API de MedlinePlus y opción de IA privada; nunca incrustar claves en HTML o JavaScript.
- `modelos/`: conservar modelos y manifiestos y sus licencias en `creditos/`.
- `pruebas/`: auditoría reproducible y tests; evita borrar un archivo solo porque un nombre parezca antiguo.

## Próxima refactorización segura

Usar un estado central para `modelo`, `sistema`, `region`, `pieza`, `modo`, `corte` y `narracion`, con acciones validadas y pruebas unitarias. Este cambio grande no se ha hecho en esta entrega porque podría romper las herramientas existentes sin una sesión de validación WebGL real.
