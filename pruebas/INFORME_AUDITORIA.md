# Informe de auditoría y pruebas — Laboratorio Anatómico 3D

## Alcance y resultados realmente comprobados

- Proyecto base: paquete consolidado con consultas médicas.
- **39 módulos JavaScript**: todos superaron `node --check`.
- **254 identificadores HTML**: sin duplicados.
- **110 botones HTML**: revisión estática de existencia y posibles manejadores. Dos controles usan eventos delegados; no se consideraron botones inutilizados solo por no tener un `onclick` explícito.
- **15 bloques anatómicos GZIP**: descomprimibles. **2234 registros** de malla en el manifiesto.
- **Importaciones JavaScript relativas**: todos los archivos referenciados existen.
- **API médica local**: siete pruebas controladas del servidor y sus respuestas; no verifican el servicio externo en producción.
- **Interfaz aislada en Chromium**: se comprobó apertura de Explorar; activación del callback de sistema; selección que conserva abierto el panel; sincronización de selección externa; controles de cortes; transición Explorar ↔ Aprender; resaltado y restitución de color al cerrar.
- **Práctica anatómica**: respuestas izquierda/derecha, alias y correspondencia de sistemas comprobadas mediante Node.
- **Referencias 2D**: las ecuaciones se movieron a Matemáticas; el visor 2D muestra información visual y atribuciones, sin presentar una proyección como radiografía.

## Correcciones específicas

1. `Explorar`: ahora solicita un cambio de sistema al visor y no solamente actualiza un catálogo. El panel permanece abierto al elegir una pieza, para facilitar navegación continua.
2. Estado inicial de `Explorar`: solicita elegir un sistema, evitando mostrar Cardiovascular como si estuviera ya activado.
3. `Ficha / Estudio / Aprender`: se evitan superposiciones entre Explorar y Aprender; se conserva el panel anatómico para consulta normal.
4. `Aprender`: respuestas con lateralidad obligatoria y restauración del color temporal.
5. `Referencias 2D`: se retiraron fórmulas visibles de la sección de imágenes y se trasladaron al panel Matemáticas.
6. `Cortes`: etiquetas expresadas en unidades de escena, no en centímetros clínicos inexistentes; se restablece un corte anterior al cambiar de sistema.

## Límites que no deben confundirse con pruebas superadas

- **No se ejecutó el visor WebGL real** ni se confirmó la reproducción de audio en Windows. El navegador de este entorno bloquea `127.0.0.1` para navegación completa. Las pruebas DOM sustituyen Three.js por un atlas simulado; comprueban interacciones del panel, no la renderización 3D.
- **No se descargó el GLB femenino externo**. Debe instalarse y validarse en Windows usando el instalador incluido; no lo consideramos integrado sin conexión.
- **No se comprobó la API pública de MedlinePlus en vivo**. Los siete tests utilizan respuestas simuladas, controlan errores y muestran fuentes.
- **No se midieron FPS, GPU, memoria ni latencias**. No se afirma rendimiento garantizado.
- **No se verificó individualmente el contenido científico de las 2234 fichas**. Algunas contienen información general de su sistema.
- **Las láminas de Wikimedia Commons son imágenes relacionadas por búsqueda**, no ilustraciones curadas manualmente para cada subestructura.
- Los planos de corte de Three.js **recortan superficies pero no generan secciones internas clínicamente completas**.

## Pruebas que deben ejecutarse en la computadora de exposición

1. `INICIAR_LABORATORIO.bat`, inspeccionar consola y confirmar que el cuerpo completo aparece.
2. Explorar: Respiratorio → Vías respiratorias → Tráquea. Confirmar cambio real del sistema, foco y ficha.
3. Repetir con Cardiovascular y Digestivo. Comprobar que no permanecen cortes de otro sistema.
4. Seleccionar una pieza y pasar por Ficha, Estudio, Aprender y Matemáticas; revisar coherencia de nombres.
5. Abrir referencias 2D; comprobar que las fórmulas están solo en Matemáticas.
6. Probar sagital, coronal y transversal, invertir, desplazar y restaurar.
7. Cambiar masculino/femenino cuando el GLB esté instalado, verificar contenido y selección.
8. Activar voz española y enviar una consulta médica con internet; revisar enlaces y errores de red.
9. Importar un GLB de prueba, volver al cuerpo y medir el uso de memoria; repetir la secuencia.
10. Repetir en modo Día/Noche y paletas Verde/Azul/Naranja con monitor de escritorio y pantalla pequeña.

**Criterio de aceptación:** no declarar terminado para uso docente sin registrar evidencias en Windows de WebGL, voz, cambios de sistema y pruebas de rendimiento.
