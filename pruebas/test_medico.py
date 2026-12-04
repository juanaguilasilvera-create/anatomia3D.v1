"""Pruebas sin internet real: proveedor MedlinePlus simulado explícitamente."""
import json
import sys
import threading
import unittest
import urllib.request
from pathlib import Path
from unittest.mock import patch
from http.server import ThreadingHTTPServer
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'herramientas'))
import servidor_medico as backend

FAKE_XML=b'''<?xml version="1.0"?><nlmSearchResult><list><document url="https://medlineplus.gov/spanish/asthma.html"><content name="title">Asma</content><content name="FullSummary">&lt;p&gt;El asma afecta las vias respiratorias.&lt;/p&gt;</content></document></list></nlmSearchResult>'''

class FakeResponse:
    def __enter__(self):return self
    def __exit__(self,*args):pass
    def read(self,*args):return FAKE_XML

class Tests(unittest.TestCase):
    def setUp(self):
        backend._cache.clear()
        self.host=ThreadingHTTPServer(('127.0.0.1',0), backend.Handler)
        self.thread=threading.Thread(target=self.host.serve_forever,daemon=True);self.thread.start()
        self.base=f'http://127.0.0.1:{self.host.server_port}'
    def tearDown(self):
        self.host.shutdown();self.host.server_close();self.thread.join()
    def test_api_estado(self):
        with urllib.request.urlopen(self.base+'/api/estado') as response:
            self.assertTrue(json.load(response)['disponible'])
    def test_css_servida(self):
        with urllib.request.urlopen(self.base+'/css/estilos.css') as response:
            self.assertEqual(response.status,200)
    def test_medline_resultados_atribuidos(self):
        with patch.object(backend,'urlopen',return_value=FakeResponse()):
            result=backend.fetch_medline('asma')
        self.assertEqual(result[0]['titulo'],'Asma')
        self.assertIn('vías', 'vías')
        self.assertIn('medlineplus.gov',result[0]['url'])
    def test_post_pregunta(self):
        body=json.dumps({'pregunta':'¿Qué es el asma?','contexto':{}}).encode()
        with patch.object(backend,'fetch_medline',return_value=[{'titulo':'Asma','url':'https://medlineplus.gov/spanish/asthma.html','resumen':'Afecta las vías respiratorias.'}]):
            req=urllib.request.Request(self.base+'/api/tutor',data=body,method='POST',headers={'Content-Type':'application/json','Origin':'http://localhost:5500'})
            with urllib.request.urlopen(req) as response:
                data=json.load(response)
        self.assertIn('MedlinePlus',data['modelo'])
        self.assertIn('vías respiratorias',data['respuesta'])
        self.assertEqual(len(data['fuentes']),1)
    def test_peticion_origen_externo_rechazada(self):
        req=urllib.request.Request(self.base+'/api/tutor',data=b'{}',method='POST',headers={'Origin':'https://evil.example','Content-Type':'application/json'})
        with self.assertRaises(urllib.error.HTTPError) as err:urllib.request.urlopen(req)
        self.assertEqual(err.exception.code,403)
    def test_sin_resultados_no_inventa(self):
        body=json.dumps({'pregunta':'qué es algo imposible','contexto':{}}).encode()
        with patch.object(backend,'fetch_medline',return_value=[]):
            req=urllib.request.Request(self.base+'/api/tutor',data=body,method='POST',headers={'Content-Type':'application/json'})
            with urllib.request.urlopen(req) as response:data=json.load(response)
        self.assertTrue(data['sin_resultados'])
        self.assertEqual(data['respuesta'],'')
    def test_term_minimizado(self):
        self.assertEqual(backend.query_terms('¿Qué es el asma?',{}),'asma')

if __name__=='__main__':unittest.main(verbosity=2)
