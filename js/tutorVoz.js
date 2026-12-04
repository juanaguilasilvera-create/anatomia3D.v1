/* Tutor de preguntas predefinidas para cada estructura del laboratorio.
   No requiere API, conexión, clave ni reconocimiento de voz. La narración
   se activa exclusivamente al pulsar Leer ficha o una pregunta. */
import {preguntasDeContexto} from './preguntasTutor.js';
import {narracionSeleccion} from './narracionAnatomica.js';
import {fichaComponente} from './fichasComponentes.js';
import {GUIAS} from './anatomia.js';
const $=id=>document.getElementById(id);
export function crearTutorVoz({obtenerContexto,avisar=()=>{}}){
 const estado=$('tutorEstado'),lista=$('tutorPreguntas'),contextoUI=$('tutorPreguntaContexto');
 const respuesta=$('tutorRespuesta'),disponibilidad=$('tutorVozDisponibilidad');
 const sintetizador=('speechSynthesis' in window)?window.speechSynthesis:null;
 let actual=null,version=0,narrando=false,contextoClave='';
 const informar=t=>{if(estado)estado.textContent=t;};
 function obtenerVoz(){
  const voces=sintetizador?.getVoices?.()||[];
  const espanolas=voces.filter(v=>/^es(?:[-_]|$)/i.test(v.lang));
  espanolas.sort((a,b)=>{
   const puntuacion=v=>(/^es[-_]ES$/i.test(v.lang)?15:0)+(/Microsoft|Google/i.test(v.name)?10:0);
   return puntuacion(b)-puntuacion(a);
  });
  return espanolas[0]||null;
 }
 function validarVoz(){
  const ok=Boolean(sintetizador&&window.SpeechSynthesisUtterance);
  const voz=obtenerVoz();
  if(disponibilidad)disponibilidad.textContent=!ok?'Narración no disponible.':voz?'Voz española preparada.':'No se ha detectado una voz española instalada.';
  if(!narrando)informar(!ok?'Voz no disponible en este navegador.':voz||!(sintetizador.getVoices().length)?'Listo para escuchar.':'Instala una voz española en Windows.');
 }
 sintetizador?.addEventListener?.('voiceschanged',validarVoz);
 validarVoz();
 function detenerAudio(){
  version++;narrando=false;
  if(actual){actual.onend=null;actual.onerror=null;actual=null;}
  try{sintetizador?.cancel();}catch{}
 }
 function fragmentar(t){
  const max=205,frags=[];let buffer='';
  const enviar=()=>{if(buffer.trim())frags.push(buffer.trim());buffer='';};
  for(const f of (String(t||'').match(/[^.!?;]+[.!?;]?/g)||[])){
   const frase=f.trim();if(!frase)continue;
   if(frase.length>max){enviar();for(const palabra of frase.split(/\s+/)){if(buffer&&buffer.length+palabra.length+1>max)enviar();buffer=buffer?`${buffer} ${palabra}`:palabra;}enviar();continue;}
   if(buffer&&buffer.length+frase.length+1>max)enviar();buffer=buffer?`${buffer} ${frase}`:frase;
  }
  enviar();return frags;
 }
 function leer(texto){
  detenerAudio();const partes=fragmentar(texto);
  if(!partes.length){informar('No hay información para leer.');return;}
  if(!sintetizador||!window.SpeechSynthesisUtterance){informar('La lectura no está disponible en este navegador.');return;}
  const voces=sintetizador.getVoices(),voz=obtenerVoz();
  if(voces.length&&!voz){informar('Instala una voz española desde la configuración de Windows.');return;}
  narrando=true;const turno=version;let i=0;
  function siguiente(){
   if(turno!==version)return;
   if(i===partes.length){actual=null;narrando=false;informar('Lectura finalizada.');return;}
   const u=new SpeechSynthesisUtterance(partes[i++]);actual=u;u.lang=voz?.lang||'es-ES';if(voz)u.voice=voz;
   u.rate=.98;u.pitch=1;u.volume=1;
   u.onstart=()=>{if(turno===version)informar('Leyendo en español…');};
   u.onend=()=>{if(turno===version)siguiente();};
   u.onerror=e=>{if(turno===version&&!['canceled','interrupted'].includes(e.error)){narrando=false;informar('No se pudo reproducir la voz. Revisa la voz española de Windows.');}};
   try{sintetizador.speak(u);}catch(e){narrando=false;informar('Error al leer: '+e.message);}
  }
  siguiente();
 }
 function clave(ctx){
  if(ctx.profesional)return 'profesional:'+(ctx.profesional.id||ctx.profesional.nombre||ctx.profesional.nombreEs);
  if(ctx.especie?.seleccion)return 'externo:'+(ctx.especie.seleccion||'')+':'+(ctx.especie.especie||'');
  if(ctx.pieza)return 'local:'+(ctx.pieza.id||ctx.pieza.name||'')+':'+(ctx.pieza.system||'');
  return 'sistema:'+(ctx.sistema||'whole');
 }
 function actualizarPreguntas(force=false){
  const ctx=obtenerContexto()||{},siguienteClave=clave(ctx);
  if(!force&&siguienteClave===contextoClave)return;
  const cambio=Boolean(contextoClave&&siguienteClave!==contextoClave);
  contextoClave=siguienteClave;
  if(cambio){detenerAudio();informar('Nueva selección. Elige una pregunta para escuchar su respuesta.');}
  const preguntas=preguntasDeContexto(ctx);
  lista?.replaceChildren();
  if(contextoUI)contextoUI.textContent=preguntas.length
   ?`Seleccionado: ${ctx.pieza?fichaComponente(ctx.pieza)?.nombre||ctx.pieza.name:ctx.profesional?.nombreEs||ctx.especie?.seleccion||GUIAS[ctx.sistema]?.titulo||ctx.sistema}. Pulsa una pregunta para escuchar su respuesta.`
   :'Selecciona un sistema o una estructura para escuchar sus explicaciones.';
  for(const p of preguntas){
   const b=document.createElement('button');b.type='button';b.className='tutor-pregunta';
   b.textContent=p.pregunta;b.dataset.pregunta=p.id;
   b.setAttribute('aria-label',p.pregunta);
   b.addEventListener('click',()=>{
    if(clave(obtenerContexto()||{})!==siguienteClave){actualizarPreguntas();return;}
    lista?.querySelectorAll('.tutor-pregunta').forEach(x=>x.classList.toggle('active',x===b));
    if(respuesta){respuesta.textContent=p.respuesta;respuesta.hidden=true;}
    leer(p.respuesta);
   });
   lista?.append(b);
  }
 }
 // El visor y sus módulos ya llaman a estas funciones al cambiar de pieza.
 // El observador cubre cambios realizados por buscador, selección y sistema.
 const titulo=$('partName'),identificador=$('selectedId');
 const observador=new MutationObserver(()=>actualizarPreguntas());
 if(titulo)observador.observe(titulo,{childList:true,subtree:true,characterData:true});
 if(identificador)observador.observe(identificador,{childList:true,subtree:true,characterData:true});
 $('systemSelect')?.addEventListener('change',()=>queueMicrotask(()=>actualizarPreguntas()));
 $('tutorSilencio')?.addEventListener('click',()=>{detenerAudio();informar('Lectura detenida.');});
 actualizarPreguntas(true);
 return {
  leerTexto:leer,
  explicarActualEnVoz(){actualizarPreguntas();const text=narracionSeleccion(obtenerContexto()||{});if(text)leer(text);else informar('Selecciona primero un sistema o una estructura.');},
  explicarSeleccion(){actualizarPreguntas();},
  explicarProfesional(){actualizarPreguntas();},
  explicarExterno(){actualizarPreguntas();},
  explicarSistema(){actualizarPreguntas();},
  hablarSiCorresponde(){actualizarPreguntas();},
  explicarActual(){actualizarPreguntas();},
  detener(){detenerAudio();},
  actualizarPreguntas
 };
}
