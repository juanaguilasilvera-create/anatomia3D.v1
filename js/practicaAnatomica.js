/* Práctica de reconocimiento anatómico: módulo independiente, sin servidores ni dependencias nuevas.
   Usa exclusivamente mallas existentes en el visor. No incluye contenidos de Femurize. */
const CLAVE = 'laboratorio3d.practica.v1';
export const TEMARIO = [
 ['Left femur','Fémur izquierdo','skeletal',['femur','fémur']],
 ['Right femur','Fémur derecho','skeletal',['femur','fémur']],
 ['Left humerus','Húmero izquierdo','skeletal',['húmero','humero']],
 ['Right humerus','Húmero derecho','skeletal',['húmero','humero']],
 ['Left radius','Radio izquierdo','skeletal',['radio']],
 ['Right radius','Radio derecho','skeletal',['radio']],
 ['Left clavicle','Clavícula izquierda','skeletal',['clavícula','clavicula']],
 ['Right clavicle','Clavícula derecha','skeletal',['clavícula','clavicula']],
 ['Left patella','Rótula izquierda','skeletal',['rótula','rotula','patela']],
 ['Right patella','Rótula derecha','skeletal',['rótula','rotula','patela']],
 ['Mandible','Mandíbula','skeletal',['mandibula']],
 ['Body of sternum','Cuerpo del esternón','skeletal',['esternón','esternon']],
 ['Trachea','Tráquea','respiratory',['traquea']],
 ['Left main bronchus','Bronquio principal izquierdo','respiratory',['bronquio izquierdo']],
 ['Right main bronchus proper','Bronquio principal derecho','respiratory',['bronquio derecho']],
 ['Diaphragm','Diafragma','muscular',[]],
 ['Right soleus','Sóleo derecho','muscular',['soleo']],
 ['Left soleus','Sóleo izquierdo','muscular',['soleo']],
 ['Stomach','Estómago','digestive',['estomago']],
 ['Pancreas','Páncreas','digestive',['pancreas']],
 ['Left kidney','Riñón izquierdo','urinary',['riñon','rinon']],
 ['Right kidney','Riñón derecho','urinary',['riñon','rinon']],
 ['Spleen','Bazo','lymphatic',[]],
 ['Cerebellum','Cerebelo','nervous',[]],
 ['Left optic nerve','Nervio óptico izquierdo','nervous',['nervio optico']],
 ['Right optic nerve','Nervio óptico derecho','nervous',['nervio optico']],
 ['Left iris','Iris izquierdo','sensory',['iris']],
 ['Right iris','Iris derecho','sensory',['iris']],
 ['Left cornea','Córnea izquierda','sensory',['córnea','cornea']],
 ['Right cornea','Córnea derecha','sensory',['córnea','cornea']],
 ['Left lens','Cristalino izquierdo','sensory',['cristalino']],
 ['Right lens','Cristalino derecho','sensory',['cristalino']],
];
export function normalizarRespuesta(valor) {
 return String(valor??'').toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9ñ\s]/g,' ').replace(/\s+/g,' ').trim();
}
export function construirBancoPractica(parts,disponible=()=>true){
 if(!Array.isArray(parts))return [];
 const lookup = new Map();
 parts.forEach((p,i)=>{if(!lookup.has(p.name)&&disponible(i,p))lookup.set(p.name,i);});
 return TEMARIO.flatMap(([ingles,nombre,sistema,alias])=>{
  const indice=lookup.get(ingles);
  return Number.isInteger(indice)&&parts[indice].system===sistema?[{index:indice,ingles,nombre,sistema,alias}]:[];
 });
}
export function comprobarRespuesta(entrada,item){
 if(!item)return false;
 const respuesta=normalizarRespuesta(entrada);
 if(!respuesta)return false;
 const lateral=normalizarRespuesta(item.nombre).match(/\b(izquierdo|izquierda|derecho|derecha)\b/);
 const palabras=[item.nombre,...(item.alias||[])].map(normalizarRespuesta);
 // Los alias cortos no deben dar por correcta una respuesta sin el lado anatómico.
 if(lateral){
  const lado=lateral[1].startsWith('izquierd')?'izquierd':'derech';
  if(!/\b(izquierdo|izquierda|derecho|derecha)\b/.test(respuesta))return false;
  if(!respuesta.includes(lado))return false;
  const variantes=palabras.flatMap(v=>[v,`${v} ${lateral[1]}`]);
  return variantes.includes(respuesta);
 }
 return palabras.includes(respuesta);
}
function leerProgreso(){try{const x=JSON.parse(localStorage.getItem(CLAVE)||'{}');return {aciertos:Math.max(0,Number(x.aciertos)||0),intentos:Math.max(0,Number(x.intentos)||0),xp:Math.max(0,Number(x.xp)||0)};}catch{return {aciertos:0,intentos:0,xp:0};}}
function guardarProgreso(x){try{localStorage.setItem(CLAVE,JSON.stringify(x));}catch{}}
const SISTEMAS = {todos:'Todos',skeletal:'Huesos',muscular:'Músculos',respiratory:'Respiratorio',digestive:'Digestivo',nervous:'Nervioso',sensory:'Sensorial',urinary:'Urinario',lymphatic:'Linfático'};
const crear = (tag,cls,text) => {const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
export function crearPracticaAnatomica({obtenerAtlas,seleccionarPieza,restaurarCuerpo,alAbrir=()=>{},avisar=()=>{}}){
 const panel=document.getElementById('panelPractica'),boton=document.getElementById('abrirPractica');
 if(!panel||!boton)return {abrir:()=>{},cerrar:()=>{}};
 const $=id=>panel.querySelector('#'+id);
 const progreso=leerProgreso();let preguntas=[],actual=-1,respondida=false,usadaPista=false,aciertosSesion=0,intentosSesion=0,modo='repaso',activo=false;
 const input=$('practicaRespuesta'),status=$('practicaEstado'),pista=$('practicaPista'),mensaje=$('practicaResultado');
 let resaltado=null;
 function restaurarResaltado(){
  if(!resaltado)return;
  const {mesh,color}=resaltado;
  if(mesh?.material?.color&&color)mesh.material.color.copy(color);
  resaltado=null;
 }
 const elegirAleatorio=lista=>lista.map(v=>({v,r:Math.random()})).sort((a,b)=>a.r-b.r).map(x=>x.v);
 function datos(){const atlas=obtenerAtlas();return atlas?construirBancoPractica(atlas.parts,(i)=>Boolean(atlas.pickMeshes?.[i])&&!atlas.ocultosVisuales?.has(i)):[];}
 function iniciar(){
  restaurarResaltado();const atlas=obtenerAtlas();if(!atlas||atlas.sex==='female'){avisar('La práctica requiere el cuerpo anatómico masculino local. Cambia a Masculino.');return;}
  const sistema=$('practicaSistema').value;
  const disponibles=datos().filter(e=>sistema==='todos'||e.sistema===sistema);
  if(!disponibles.length){avisar('No hay estructuras disponibles en esta categoría.');return;}
  preguntas=elegirAleatorio(disponibles).slice(0,Math.min(10,disponibles.length));actual=-1;respondida=false;aciertosSesion=0;intentosSesion=0;
  modo=$('practicaModo').value;
  $('practicaResumen').textContent=`Sesión de ${preguntas.length} estructuras · ${SISTEMAS[sistema]||'Anatomía'}`;
  siguiente();
 }
 function siguiente(){
  restaurarResaltado();if(obtenerAtlas()?.sex!=='male'){avisar('Vuelve al cuerpo masculino local antes de continuar la práctica.');cerrar();return;}
  actual+=1;respondida=false;usadaPista=modo==='guiado';input.value='';pista.textContent='';mensaje.textContent='';mensaje.dataset.estado='';
  if(actual>=preguntas.length){
   $('practicaPregunta').textContent='Sesión terminada';status.textContent=`${aciertosSesion} aciertos de ${intentosSesion} respuestas · ${progreso.xp} XP acumulados`;
   $('practicaProgreso').style.width='100%';$('practicaControles').hidden=true;$('practicaNueva').hidden=false;
   avisar('Práctica terminada. Puedes comenzar otra sesión.');return;
  }
  const item=preguntas[actual];
  status.textContent=`Pregunta ${actual+1} de ${preguntas.length} · ${SISTEMAS[item.sistema]||item.sistema}`;
  $('practicaProgreso').style.width=`${Math.round(100*(actual+1)/preguntas.length)}%`;
  $('practicaPregunta').textContent='¿Cómo se llama la estructura resaltada?';
  $('practicaControles').hidden=false;$('practicaNueva').hidden=true;
  $('practicaComprobar').disabled=false;$('practicaSiguiente').hidden=true;$('practicaMostrar').disabled=false;
  $('practicaPistaBoton').disabled=modo==='examen';
  if(modo==='guiado')pista.textContent=`Pista: comienza con «${item.nombre.slice(0,1)}»`;
  try{
   seleccionarPieza(item.index);const mesh=obtenerAtlas()?.selectionMesh;
   // La escena conserva la selección; el color temporal se restaura en Siguiente/Cerrar.
   if(mesh?.material?.color){resaltado={mesh,color:mesh.material.color.clone()};mesh.material.color.set('#29cb6b');}
  }catch(err){avisar('No se pudo seleccionar la estructura: '+err.message);}
  input.disabled=false;input.focus();
 }
 function registrar(acierto){
  if(respondida)return;
  respondida=true;intentosSesion+=1;progreso.intentos+=1;
  if(acierto){aciertosSesion+=1;progreso.aciertos+=1;progreso.xp+=usadaPista?5:10;}
  guardarProgreso(progreso);$('practicaXP').textContent=`${progreso.xp} XP`;
  input.disabled=true;$('practicaComprobar').disabled=true;$('practicaPistaBoton').disabled=true;$('practicaMostrar').disabled=true;$('practicaSiguiente').hidden=false;
 }
 function comprobar(){if(respondida||actual<0||!input.value.trim())return;
  const item=preguntas[actual],acierto=comprobarRespuesta(input.value,item);
  registrar(acierto);
  mensaje.dataset.estado=acierto?'correcto':'incorrecto';
  mensaje.textContent=acierto?'¡Correcto! '+item.nombre+(usadaPista?' · +5 XP':' · +10 XP'):'Respuesta correcta: '+item.nombre;
 }
 function revelar(){if(respondida||actual<0)return;registrar(false);mensaje.dataset.estado='incorrecto';mensaje.textContent='Era: '+preguntas[actual].nombre;}
 function pedirPista(){if(respondida||actual<0||modo==='examen')return;usadaPista=true;const item=preguntas[actual];pista.textContent=`Pista: ${item.nombre.slice(0,Math.min(5,item.nombre.length))}… (${item.nombre.split(' ').length} palabra(s))`;}
 function abrir(){if(!obtenerAtlas()){avisar('El modelo 3D todavía se está cargando');return;}if(obtenerAtlas().sex!=='male'){avisar('La práctica actual usa el modelo masculino. Cambia al cuerpo masculino para practicar.');return;}alAbrir();panel.hidden=false;activo=true;document.body.classList.add('modo-practica');boton.setAttribute('aria-pressed','true');$('practicaXP').textContent=`${progreso.xp} XP`;if(actual<0||actual>=preguntas.length)iniciar();else input.focus();}
 function cerrar(){restaurarResaltado();panel.hidden=true;activo=false;document.body.classList.remove('modo-practica');boton.setAttribute('aria-pressed','false');}
 boton.addEventListener('click',()=>activo?cerrar():abrir());
 $('cerrarPractica').addEventListener('click',cerrar);
 $('practicaNueva').addEventListener('click',iniciar);
 $('practicaNuevaSesion').addEventListener('click',iniciar);
 $('practicaComprobar').addEventListener('click',comprobar);
 $('practicaPistaBoton').addEventListener('click',pedirPista);
 $('practicaMostrar').addEventListener('click',revelar);
 $('practicaSiguiente').addEventListener('click',siguiente);
 $('practicaRestaurar').addEventListener('click',()=>{cerrar();restaurarCuerpo();});
 input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(respondida)siguiente();else comprobar();}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&activo)cerrar();});
 $('practicaXP').textContent=`${progreso.xp} XP`;
 return {abrir,cerrar,estaAbierto:()=>activo};
}
