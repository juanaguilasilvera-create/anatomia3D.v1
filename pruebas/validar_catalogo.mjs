import fs from 'node:fs';
import assert from 'node:assert/strict';
import {SISTEMAS_CLINICOS,PATOLOGIAS,localizarPiezas,buscarTema} from '../js/clinicaDatos.js';
const parts=JSON.parse(fs.readFileSync('./modelos/atlas.json')).parts;
assert.equal(parts.length,2234);
const ids=new Set();let total=0,conModelo=0,sinModelo=[];
for(const s of SISTEMAS_CLINICOS){
 assert(!ids.has(s.id));ids.add(s.id);assert(s.regiones.length);
 for(const r of s.regiones){
  assert(r.piezas.length);
  for(const p of r.piezas){
   assert(p.descripcion&&p.ubicacion&&p.funcion&&p.relaciones);
   assert.equal(buscarTema(s.id,r.id,p.id).tema,p);
   const encontrados=localizarPiezas(parts,p);
   total++;if(encontrados.length)conModelo++;else sinModelo.push(s.nombre+' > '+r.nombre+' > '+p.nombre);
   if(p.id==='occipital-ven'||p.id==='occipital-ner')assert.equal(encontrados.length,0);
  }
 }
 for(const id of s.patologias)assert(PATOLOGIAS[id]);
}
assert.equal(ids.size,8);
assert(conModelo>20);
console.log(JSON.stringify({sistemas:ids.size,subtemas:total,conModelo,sinModelo:sinModelo.length,patologias:Object.keys(PATOLOGIAS).length,ejemplosSinModelo:sinModelo.slice(0,10)},null,2));
