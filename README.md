# Tutor de preguntas fijas (sin IA ni servicios externos)

Al seleccionar un sistema, órgano o pieza, despliega **Preguntas sobre la selección** en la ficha. Pulsa una pregunta: el tutor reproduce solamente la respuesta mediante la voz española disponible en Windows/Chrome/Edge. **Leer ficha** sigue narrando la explicación completa; **Detener** cancela la reproducción.

Los botones se generan usando el identificador real de cada estructura local, incluidas subestructuras pequeñas. Usa las 2.234 fichas del catálogo, que incluyen datos de distinta profundidad. Si la información es general, se indica explícitamente; no se inventan nervios, irrigación o patologías individuales. Los modelos importados sin correspondencia anatómica verificable tienen únicamente la pregunta de identificación.

No necesita servidor médico, ninguna clave de API, Kokoro ni eSpeak NG. Para el visor se sigue usando Live Server y Three.js según las instrucciones existentes.

---

# Laboratorio Anatómico 3D Interactivo

Herramienta educativa para explorar sistemas anatómicos con Three.js/WebGL, selección de estructuras, tutor en español, búsqueda, levitación, planos de corte, comparación, modo Aprender y visualización de modelos externos.

## 1. Inicio en Windows

**Opción recomendada — un solo acceso:**

1. Instala Python 3.10 o posterior (activa la opción *Add Python to PATH*).
2. Extrae todos los archivos del ZIP.
3. Haz doble clic en `INICIAR_LABORATORIO.bat`. Se abrirán el servidor privado y el navegador en `http://127.0.0.1:8765/`.
4. Mantén abierta la consola del servidor mientras utilizas el laboratorio.
5. Si Three.js no carga y aparece un mensaje de bibliotecas 3D, ejecuta una sola vez `INSTALAR_DEPENDENCIAS_WINDOWS.bat` con internet y vuelve a iniciar el laboratorio.

**Alternativa Live Server:** abre `index.html` con Live Server. Las preguntas fijas del tutor funcionan sin API ni servidor médico adicional.

### Datos anatómicos y modelos

- El modelo masculino de BodyParts3D está incluido con sus 15 bloques `modelos/body-*.bin.gz` y `modelos/atlas.json`.
- El modelo femenino de HuBMAP / Femora Atlas **no está incluido** en el ZIP. Descárgalo una vez usando `DESCARGAR_MODELO_FEMENINO.bat`; sin conexión no podrá abrirse por primera vez.
- Los modelos profesionales externos se instalan opcionalmente desde `INSTALAR_MODELOS_ANATOMICOS.bat`. Los enlaces externos requieren internet.
- Conservamos el visor, los paneles, las fichas y sus herramientas matemáticas. El botón superior **Matemáticas** es independiente del panel de anatomía.

## 2. Tutor de preguntas fijas y voz española

El tutor de esta entrega **no tiene chat ni preguntas libres**. Al seleccionar un sistema o pieza, abre **Preguntas sobre la selección** y pulsa una de las preguntas mostradas. La respuesta se genera con los datos locales y se lee usando una voz española del navegador. **Leer ficha** reproduce la descripción disponible y **Detener** interrumpe el audio.

Para esta función no necesitas OpenAI, MedlinePlus ni una clave API. El archivo `herramientas/servidor_medico.py` continúa incluido porque `INICIAR_LABORATORIO.bat` lo utiliza para servir la aplicación local; su funcionalidad médica antigua **no está conectada con el nuevo tutor de preguntas fijas**. Eliminarlo sin reemplazar primero el servidor de inicio rompería ese acceso.

Los registros que carecen de detalles individuales se identifican como información general. El programa es un recurso educativo de anatomía, no una herramienta clínica.

## 3. Estructura reducida del proyecto

```text
Laboratorio_Anatomico_3D/
├── index.html                       Página de la aplicación
├── INICIAR_LABORATORIO.bat          Abre servidor local y navegador
├── INSTALAR_DEPENDENCIAS_WINDOWS.bat  Instalación opcional de Three.js
├── INSTALAR_MODELOS_ANATOMICOS.bat   Modelos profesionales opcionales
├── DESCARGAR_MODELO_FEMENINO.bat     Modelo femenino externo opcional
├── DESCARGAR_MODELO_FEMENINO.ps1     Descarga utilizada por el .bat
├── css/estilos.css                  Hoja de estilos consolidada
├── js/                              39 módulos funcionales
├── modelos/                         Datos anatómicos y modelos externos
├── herramientas/servidor_medico.py  Servidor web local; API médica antigua opcional
├── herramientas/servidor_modelos.py Carga opcional de modelos
├── herramientas/instalar_*.py       Instaladores opcionales
├── pruebas/                         Comprobaciones automatizadas
└── creditos/                         Atribución y licencias
```

**Nota de mantenimiento:** se consolidaron las hojas CSS históricas y se retiró documentación obsoleta. Los módulos JavaScript mantienen sus nombres originales porque cambiar sus rutas podría romper dependencias, importaciones y funciones útiles. Los identificadores internos de compatibilidad no constituyen versiones de distribución.

## 4. Pruebas y limitaciones

Ejecuta:

```powershell
py -3 pruebas\verificar_proyecto.py
py -3 pruebas\test_medico.py  # opcional: pruebas del servidor médico antiguo
```

Para comprobar sintaxis de JavaScript, instala Node.js y ejecuta `node --check js/main.js` y los demás archivos de `js/`. El informe de esta entrega está en `pruebas/INFORME_AUDITORIA.md`.

**Pendiente de verificar en Windows:** renderizado WebGL completo, voz audible, selección real de mallas, modelo femenino descargado y pruebas de extremo a extremo. La API médica antigua no es necesaria para el tutor actual.

## 5. Fuentes y permisos

- BodyParts3D: [fuente y licencia](creditos/ATTRIBUTION.md).
- Modelo femenino y atribución: [procedencia del repositorio](creditos/MODELO_FEMENINO_GITHUB.md).
- Otras mallas y recursos 2D: [fuentes externas](creditos/FUENTES_EXTERNAS.md) y [láminas](creditos/LAMINAS_2D.md).
- Información de salud: [MedlinePlus, NLM/NIH](https://medlineplus.gov/spanish/).

No uses modelos o textos externos sin respetar sus condiciones de atribución y licencias.

## Correcciones y pruebas de integración

Consulta `pruebas/INFORME_AUDITORIA.md` para conocer lo comprobado y lo pendiente. Los resultados se han separado estrictamente entre pruebas aisladas de interfaz y ejecución WebGL completa. Para verificar los cambios de navegación utiliza Explorar → elige sistema → región → pieza. La proyección matemática está en el panel Matemáticas; las láminas 2D muestran imágenes relacionadas.

Pruebas adicionales: `node pruebas/test_navegacion.mjs` y (opcional, con Playwright/Chromium instalados) `python pruebas/ensayo_ui_chromium.py`.
