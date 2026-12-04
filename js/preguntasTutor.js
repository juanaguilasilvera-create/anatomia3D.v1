/* Preguntas predefinidas asociadas a la selección real del visor.
   Las fichas son la única fuente de contenido; NO se utiliza una IA ni se
   inventan irrigaciones, inervaciones, funciones particulares o enfermedades.
   Disponible para cada registro local BodyParts3D, incluso subestructuras. */
import {fichaComponente} from './fichasComponentes.js';
import {infoSistema} from './catalogo.js';
import {GUIAS} from './anatomia.js';
import {detallePorNombre} from './narracionAnatomica.js';
import {fichaAnatomicaIdentificada} from './fichasVerificadas.js';
import {PATOLOGIAS,SISTEMAS_CLINICOS} from './clinicaDatos.js';

const limpio=t=>String(t||'').replace(/\s+/g,' ').replace(/\s+([.,;:])/g,'$1').replace(/\.{2,}/g,'.').trim();
const valido=t=>Boolean(limpio(t)&&!/^(no especificada|no documentad[ao]|sin datos)$/i.test(limpio(t)));
const sinGeometria=t=>limpio(limpio(t).replace(/\ben (?:una|la) malla macrosc[oó]pica\b/gi,'').replace(/\b(?:representad[ao]s?|dibujad[ao]s?) (?:por|mediante|como) (?:una )?malla\b/gi,'').replace(/\b(?:en|dentro de) (?:el )?modelo (?:3d|tridimensional)\b/gi,'').replace(/[^.!?]+\b(?:mallas?|v[eé]rtices|tri[aá]ngulos|p[ií]xeles|geometr[ií]a digital)\b[^.!?]*[.!?]?/gi,''));
const recortar=(t,n=370)=>{const s=sinGeometria(t);return s.length>n?s.slice(0,n).replace(/\s+\S*$/,'')+'.':s;};
const item=(id,pregunta,respuesta)=>({id,pregunta,respuesta:sinGeometria(respuesta)});
function avisoDeCalidad(f){
 return f.nivel==='general de categoría'||f.nivel==='síntesis de región'
  ?'Esta explicación es general del tipo de estructura o de la región; no está verificada individualmente para esta subestructura.'
  :'';
}
function patologiasSistema(id){
 const buscar={cardiac:'cardiovascular',arterial:'cardiovascular',venous:'cardiovascular',respiratory:'respiratory',digestive:'digestive',nervous:'nervous',sensory:'sensory',urinary:'urinary',reproductive:'reproductive'};
 const s=SISTEMAS_CLINICOS.find(x=>x.id===(buscar[id]||id));
 const temas=(s?.patologias||[]).map(k=>PATOLOGIAS[k]).filter(Boolean);
 if(!temas.length)return '';
 return `Como temas de estudio del sistema ${s.nombre} se incluyen: ${temas.slice(0,3).map(x=>`${x.nombre}: ${x.explicacion}`).join(' ')} Estas patologías pertenecen al estudio general del sistema y no deben atribuirse automáticamente a la estructura seleccionada.`;
}
function individuo(p){
 const f=fichaComponente(p);if(!f)return [];
 const n=f.nombre||p.name||'Estructura anatómica', grupo=f.grupo||infoSistema(p.system).name;
 const nota=avisoDeCalidad(f),ubic=valido(f.ubicacion)?f.ubicacion:'La ubicación individual no está documentada en la ficha local.';
 const lado=f.lado&&!/no indicad/i.test(f.lado)?`Lateralidad: ${f.lado}.`:'';
 const funcion=valido(f.funcion)?recortar(f.funcion,440):'No se dispone de una función individual documentada para esta pieza.';
 const descripcion=valido(f.descripcion)&&recortar(f.descripcion,420)?recortar(f.descripcion,420):'No hay una descripción individual documentada.';
 const estructura=valido(f.estructura)&&recortar(f.estructura,390)?recortar(f.estructura,390):'La ficha no enumera subdivisiones anatómicas de esta pieza.';
 const relaciones=valido(f.relaciones)?recortar(f.relaciones,420):`No se han documentado relaciones individuales para esta pieza en el catálogo local. Pertenece al grupo ${grupo}.`;
 const q=[
  item('que','¿Qué estructura estoy observando?',`${n}. ${f.tipo||'Estructura anatómica'}. ${descripcion} ${nota}`),
  item('donde','¿Dónde se encuentra?',`${n}. ${ubic}. ${lado}`),
  item('funcion','¿Cuál es su función?',`${n}. ${funcion} ${nota}`),
  item('partes','¿Cómo está formada o qué partes tiene?',`${n}. ${estructura} ${nota}`),
  item('relaciones','¿Con qué estructuras se relaciona?',`${n}. ${relaciones}`),
  item('sistema','¿A qué sistema pertenece?',`${n} pertenece a ${grupo}. ${recortar(GUIAS[p.system]?.resumen||infoSistema(p.system).description,290)}`),
  item('enfermeria','¿Qué debo recordar para Enfermería?',`Reconoce esta estructura como ${n}, ubicada en ${ubic}. ${funcion} ${nota}`)
 ];
 // Los apartados especializados solo aparecen si la fuente los menciona;
 // nunca se inventan vasos ni nervios para rellenar botones.
 const detalle=fichaAnatomicaIdentificada(f.original)||detallePorNombre(f.original)||{};
 const texto=limpio([detalle.descripcion,detalle.relaciones,detalle.funcion,f.relaciones].join(' '));
 const frases=texto.match(/[^.!?]+[.!?]?/g)||[];
 const vasculares=frases.filter(x=>/\b(irrigaci[oó]n|arterias?|venas?|vascular|sangu[ií]ne)/i.test(x));
 const nerviosas=frases.filter(x=>/\b(inervaci[oó]n|nervios?|nervioso)/i.test(x));
 if(vasculares.length)q.push(item('vasos','¿Qué información vascular se conoce?',`${n}. ${recortar(vasculares.join(' '),500)}`));
 if(nerviosas.length)q.push(item('nervios','¿Qué información nerviosa se conoce?',`${n}. ${recortar(nerviosas.join(' '),500)}`));
 const patologias=patologiasSistema(p.system);
 if(patologias)q.push(item('patologias','¿Qué patologías se estudian en este sistema?',patologias));
 return q;
}
function sistema(id){
 const g=GUIAS[id]||null;
 const nombre=g?.titulo||infoSistema(id).name;
 const funciones=(g?.funciones||[]).join(' ');
 const q=[
  item('que','¿Qué sistema estoy observando?',`${nombre}. ${g?.resumen||infoSistema(id).description}`),
  item('donde','¿Qué regiones y estructuras comprende?',`${nombre}. ${g?.recorrido||'Explora las estructuras disponibles de este sistema desde el visor.'}`),
  item('funcion','¿Cuáles son sus funciones principales?',`${nombre}. ${funciones||g?.resumen||'La función no está especificada.'}`),
  item('relaciones','¿Cómo se relaciona con otros sistemas?',`${nombre}. ${g?.relaciones||'No se han documentado relaciones adicionales para este grupo.'}`),
  item('enfermeria','¿Qué debo estudiar para Enfermería?',`Reconoce las estructuras que realmente están disponibles del ${nombre}. ${recortar(g?.resumen||'Revisa su ubicación, función y relaciones.',360)}`)
 ];
 const pat=patologiasSistema(id);if(pat)q.push(item('patologias','¿Qué patologías se estudian en este sistema?',pat));
 return q;
}
function externo(ctx){
 const e=ctx.profesional||ctx.especie;
 const n=limpio(e?.nombreEs||e?.nombre||e?.seleccion||e?.especie)||'Modelo seleccionado';
 const f=fichaAnatomicaIdentificada(e?.nombre||n)||detallePorNombre(e?.nombre||n);
 const r=[item('que','¿Qué estructura estoy observando?',`${n}. ${f?.descripcion||'El archivo externo no garantiza la identidad anatómica ni aporta una descripción individual validada.'}`)];
 if(f?.ubicacion)r.push(item('donde','¿Dónde se encuentra?',`${n}. ${f.ubicacion}`));
 if(f?.funcion)r.push(item('funcion','¿Cuál es su función?',`${n}. ${f.funcion}`));
 if(f?.relaciones)r.push(item('relaciones','¿Con qué estructuras se relaciona?',`${n}. ${f.relaciones}`));
 return r;
}
export function preguntasDeContexto(ctx={}){
 if(ctx.profesional||ctx.especie?.seleccion)return externo(ctx);
 if(ctx.pieza)return individuo(ctx.pieza);
 if(ctx.sistema&&ctx.sistema!=='whole')return sistema(ctx.sistema);
 return [];
}
