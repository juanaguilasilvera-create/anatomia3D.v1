import assert from 'node:assert/strict';
import {preguntasDeContexto} from '../js/preguntasTutor.js';
import {SISTEMAS} from '../js/catalogo.js';
import fs from 'node:fs';
const atlas=JSON.parse(fs.readFileSync(new URL('../modelos/atlas.json',import.meta.url),'utf8'));
const piezas=Array.isArray(atlas)?atlas:atlas.parts||atlas.meshes||atlas.objects||[];
assert.equal(piezas.length,2234,'Deben existir 2.234 piezas');
let cuenta=0;
for (const p of piezas){
 const ctx={pieza:p,sistema:p.system};
 const q=preguntasDeContexto(ctx);
 assert.ok(q.length>=7,`Preguntas insuficientes para ${p.id}`);
 for (const v of q){assert.ok(v.pregunta&&v.respuesta,`Texto vacío ${p.id}`);assert.ok(!/\b(mallas?|triángulos?|vértices|píxeles?)\b/i.test(v.respuesta),`Se narra geometría: ${p.id}`);}
 cuenta++;
}
for(const s of SISTEMAS){const q=preguntasDeContexto({sistema:s.id});assert.ok(q.length>=5,s.id);}
assert.deepEqual(preguntasDeContexto({sistema:'whole'}),[]);
console.log(`OK: ${cuenta} piezas, ${SISTEMAS.length} sistemas, voz sin preguntas abiertas.`);
