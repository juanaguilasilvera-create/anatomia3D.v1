#!/usr/bin/env python3
"""Auditoría reproducible y conservadora del proyecto.
No elimina controles cuyo uso esté asociado a eventos delegados o a cargas tardías.
"""
from pathlib import Path
from bs4 import BeautifulSoup
import gzip, json, re, sys
ROOT = Path(__file__).resolve().parents[1]
html = (ROOT/'index.html').read_text(encoding='utf-8')
soup = BeautifulSoup(html, 'html.parser')
failures = []
checks = []
def check(label, condition):
    checks.append((label, bool(condition)))
    if not condition: failures.append(label)
ids = [tag.get('id') for tag in soup.select('[id]')]
check('IDs HTML sin duplicados', len(ids) == len(set(ids)))
check('Solo un CSS consolidado', len(soup.select('link[rel=stylesheet]')) == 1 and (ROOT/'css/estilos.css').exists())
for link in soup.select('link[rel=stylesheet]'):
    check('Hoja CSS referenciada existente', (ROOT/link.get('href').lstrip('./')).exists())
check('Tutor de preguntas y voz integrado', all(soup.select_one('#'+name) for name in ('tutorDock','tutorHerramientas','tutorPreguntas','tutorPreguntaContexto','tutorRespuesta','explicarSeleccionDirecto','tutorSilencio')))
check('Sin controles antiguos de chat en el tutor', not any(soup.select_one('#'+name) for name in ('tutorTexto','tutorEnviar','tutorMicro','tutorRecorridoIniciar','tutorRecorridoSiguiente')))
check('El tutor no necesita API remota', 'fetch(' not in (ROOT/'js/tutorVoz.js').read_text(encoding='utf-8'))
check('Menú de colores único', len(soup.select('#alternarDia')) == 1 and {t.get('data-paleta') for t in soup.select('[data-paleta]')} == {'real','azul','naranja'})
check('Control masculino/femenino único', len(soup.select('#swapGender')) == 1)
check('Panel matemático independiente', len(soup.select('#abrirMatematicas'))==1 and len(soup.select('#mathDisplay'))==1)
check('Cortes 3D disponibles', all(soup.select_one('#'+x) for x in ('btnCut','cutAxis','cutOffset','cutInvert')))
check('Exploración clínica disponible', len(soup.select('#abrirExploracionClinica'))==1)
check('Inicio de aplicación importado', "import('./js/main.js')" in html)
check('Servidor médico incluido', (ROOT/'herramientas/servidor_medico.py').exists())
model_files=sorted((ROOT/'modelos').glob('body-*.bin.gz'))
check('15 bloques del modelo conservados', len(model_files)==15)
for model in model_files:
    try:
        with gzip.open(model,'rb') as f:
            while f.read(1024*1024): pass
    except Exception:
        failures.append('Bloque corrupto '+model.name)
try:
    catalog=json.loads((ROOT/'modelos/atlas.json').read_text(encoding='utf-8'))
    check('Manifiesto anatómico JSON válido', isinstance(catalog,(dict,list)))
except Exception:
    failures.append('Manifiesto anatómico JSON inválido')
js_files=list((ROOT/'js').glob('*.js'))
check('Módulos JS presentes',len(js_files)>=35)
check('Estilos no históricos',not any((ROOT/'css').glob('v[0-9]*.css')))
# Los botones con atributos data-* pueden tener delegación global. No son botones muertos.
buttons=soup.select('button')
known_ids=[t.get('id') for t in buttons if t.get('id')]
js='\n'.join(f.read_text(encoding='utf-8') for f in js_files)
not_direct=[]
for identifier in known_ids:
    if identifier not in js and identifier not in html[html.find('<script'):]:
        not_direct.append(identifier)
print('RESULTADOS DE AUDITORÍA')
for label, passed in checks:
    print(('OK' if passed else 'FALLO')+' | '+label)
print('Botones HTML:',len(buttons),'IDs con JS no encontrado textualmente:',len(not_direct))
print('ATENCIÓN (pueden tener delegación o CSS):', ', '.join(not_direct) if not_direct else 'ninguno')
print('IMPORTANTE: la auditoría estática no certifica ejecución WebGL ni voz en Windows')
sys.exit(1 if failures else 0)
