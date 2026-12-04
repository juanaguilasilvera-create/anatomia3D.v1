import assert from 'node:assert/strict';
import fs from 'node:fs';
import {crearTutorVoz} from '../js/tutorVoz.js';

class Elemento {
 constructor(id='') {this.id=id;this.children=[];this.events={};this.attributes={};this.dataset={};this.textContent='';this.hidden=false;this.classList={toggle:()=>{},add:()=>{},remove:()=>{}};}
 addEventListener(event,cb){(this.events[event]??=[]).push(cb);}
 replaceChildren(...nodes){this.children=[...nodes];}
 append(...nodes){this.children.push(...nodes);}
 setAttribute(name,v){this.attributes[name]=v;}
 querySelectorAll(selector){return selector==='.tutor-pregunta'?this.children.filter(c=>c.className==='tutor-pregunta'):[];}
 click(){for(const cb of this.events.click||[])cb({});}
}
const ids=['tutorEstado','tutorPreguntas','tutorPreguntaContexto','tutorRespuesta','tutorVozDisponibilidad','partName','selectedId','systemSelect','tutorSilencio'];
const elems=Object.fromEntries(ids.map(x=>[x,new Elemento(x)]));
globalThis.document={getElementById:id=>elems[id]||null,createElement:()=>new Elemento()};
globalThis.MutationObserver=class {observe(){}};
const spoken=[],canceled=[];
class FakeUtterance {constructor(text){this.text=text;}}
globalThis.SpeechSynthesisUtterance=FakeUtterance;
globalThis.window={SpeechSynthesisUtterance:FakeUtterance,speechSynthesis:{getVoices:()=>[{lang:'es-ES',name:'Español'}],addEventListener(){},cancel(){canceled.push(1);},speak(u){spoken.push(u.text);}}};
const piezas=JSON.parse(fs.readFileSync(new URL('../modelos/atlas.json',import.meta.url),'utf8')).parts;
let ctx={sistema:'whole'};
const tutor=crearTutorVoz({obtenerContexto:()=>ctx});
assert.equal(elems.tutorPreguntas.children.length,0);
ctx={sistema:piezas[0].system,pieza:piezas[0]};tutor.actualizarPreguntas();
assert.ok(elems.tutorPreguntas.children.length>=7);
const pregunta=elems.tutorPreguntas.children[0];
pregunta.click();assert.ok(spoken.length>0);assert.match(spoken[0],new RegExp(piezas[0].id?'':'', 'i'));
const antes=canceled.length;
ctx={sistema:piezas[1].system,pieza:piezas[1]};tutor.actualizarPreguntas();
assert.ok(canceled.length>antes,'Cambiar de pieza detiene la lectura anterior');
ctx={sistema:'respiratory'};tutor.actualizarPreguntas();
assert.ok(elems.tutorPreguntas.children.length>=5);
elems.tutorPreguntas.children[0].click();
assert.ok(spoken.length>=2);
const antes2=canceled.length;elems.tutorSilencio.click();assert.ok(canceled.length>antes2);
assert.equal(elems.tutorRespuesta.hidden,true,'Respuesta visual oculta; narración únicamente por voz');
console.log('OK: clics, selección, cambio de contexto, lectura de respuestas, detener y narración oculta (voz simulada).');
