# Auditoría de colores e interfaz del Laboratorio Anatómico 3D

## Alcance comprobado

- Base: entrega del tutor de preguntas fijas.
- Se revisaron los atributos `data-palette` (verde/azul/naranja), `data-mode` (día/noche) y los selectores CSS efectivos.
- Prueba de estilos calculados en Chromium con un conjunto de componentes representativos del HTML. Se desactivaron transiciones durante la medición para evitar colores intermedios.
- Se revisó sintaxis de todos los módulos JavaScript y la hoja CSS.
- **No** equivale a comprobar el funcionamiento completo del visor WebGL en Windows.

## Errores detectados y corregidos

1. La acción principal del modo **Aprender**, `practica-primary`, permanecía gris: estaba anulada por una regla global de mayor especificidad. Ahora sigue el color activo.
2. Las variables `--accent`, `--accent-2` y `--accent-line` conservaban el verde en componentes secundarios, a pesar de elegir otra paleta. Ahora corresponden a la paleta elegida.
3. Se oscureció el naranja activo a `#b45309`, ya que el anterior `#d97706` ofrecía bajo contraste con letras blancas (aprox. 3,19:1). El naranja nuevo alcanza aprox. 5,02:1.
4. Se alinearon los colores de texto en las fichas y el resaltado de preguntas con la paleta seleccionada.
5. El README tenía instrucciones del antiguo chat médico que no corresponden al tutor actual; se aclaró la función vigente.

## Resultado automatizado

Se comprobaron **seis** combinaciones (tres colores × dos modos), y en cada combinación nueve tipos de controles activos: Aprender, Explorar, módulo matemático, levitación, pestaña de Anatomía, pregunta de tutor, Leer ficha, Comprobar en Aprender y Cortes 3D. Los controles inactivos permanecieron neutros. El contraste de letras blancas sobre fondos activos es >= 4,5:1 en los tres colores.

## Mejoras recomendadas, no aplicadas

- Separar en el CSS los estilos de **base**, **componentes**, **temas** y **accesibilidad** (actualmente hay 12 segmentos históricos dentro de un único archivo). Mantener un CSS compilado para distribución, sin crear dependencias nuevas en el navegador.
- Conservar **Ficha, Estudio y Aprender** con responsabilidades diferenciadas; eliminar solo los accesos duplicados después de verificar sus manejadores.
- Mover ajustes de **Calidad** y herramientas avanzadas al menú ☰ si el espacio de la barra superior resulta insuficiente.
- Si se decide eliminar definitivamente la API médica antigua, primero sustituir `INICIAR_LABORATORIO.bat` por un servidor estático sencillo y probar rutas, CORS y bibliotecas. No borrar `servidor_medico.py` de forma aislada.
- Ocultar o retirar textos técnicos del visor anatómico (vértices, proyecciones y términos de malla); mantenerlos exclusivamente en **Matemáticas**.
- Mejorar la cobertura individual de fichas anatómicas y comprobar el modelo femenino, el sistema respiratorio y las subestructuras pequeñas; los registros generales no equivalen a validación científica individual.
- Añadir una prueba de regresión que abra el laboratorio real en Live Server y verifique visualmente los seis temas, todos los botones activos y el contraste en paneles desplegados.
