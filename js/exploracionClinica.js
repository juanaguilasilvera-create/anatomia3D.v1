/** Exploración pedagógica en el MISMO visor. No crea ni inventa geometría. */
import {SISTEMAS_CLINICOS,PATOLOGIAS,localizarPiezas} from './clinicaDatos.js';

const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const limpiar=n=>n.replaceChildren();
function crearBoton(text,accion,cls=''){
 const b=el('button','ec-boton '+cls,text);b.type='button';b.addEventListener('click',accion);return b;
}
export function crearExploracionClinica({obtenerAtlas,mostrarPieza,mostrarSistema=()=>{},alAbrir=()=>{},leerTexto,avisar=()=>{}}){
 const boton=document.getElementById('abrirExploracionClinica'),panel=document.getElementById('panelExploracionClinica');
 if(!boton||!panel)return {abrir(){},cerrar(){}};
 const $=id=>panel.querySelector('#'+id);
 const sSel=$('ecSistema'),rSel=$('ecRegion'),contenido=$('ecContenido'),mensaje=$('ecMensaje');
 const tabs=[...panel.querySelectorAll('[data-ec-tab]')];
 let actualTab='estructuras',textoParaLeer='',abierto=false;
 let defSeleccionada=null;
 const estado={sistemaId:'',regionId:''};
 function frase(s){mensaje.textContent=s;}
 function datos(){const atlas=obtenerAtlas();return atlas?.parts||[];}
 function disponible(i){const atlas=obtenerAtlas();return Boolean(atlas?.pickMeshes?.[i])&&!atlas?.ocultosVisuales?.has(i);}
 function cuenta(def){return localizarPiezas(datos(),def,disponible);}
 function cambiarTab(tab){
  actualTab=tab;tabs.forEach(b=>{const on=b.dataset.ecTab===tab;b.classList.toggle('active',on);b.setAttribute('aria-selected',String(on));});
  for(const nodo of panel.querySelectorAll('[data-ec-pane]'))nodo.hidden=nodo.dataset.ecPane!==tab;
  if(tab==='estructuras')pintarPiezas();else if(tab==='patologias')pintarPatologias();else prepararCortes();
 }
 function activarContexto(){
  const sys=SISTEMAS_CLINICOS.find(x=>x.id===estado.sistemaId);
  limpiar(rSel);
  if(!sys){
   rSel.append(el('option',null,'Elige un sistema primero'));
   $('ecIntro').textContent='Selecciona un sistema para verlo en el modelo 3D y explorar sus regiones.';
   limpiar(contenido);limpiar($('ecPatologias'));frase('Elige un sistema anatómico para comenzar.');
   return;
  }
  for(const region of sys.regiones){const opt=el('option',null,region.nombre);opt.value=region.id;rSel.append(opt);}
  if(!sys.regiones.some(r=>r.id===estado.regionId))estado.regionId=sys.regiones[0].id;
  rSel.value=estado.regionId;
  $('ecIntro').textContent=sys.intro;
  cambiarTab(actualTab);
 }
 function pintarPiezas(){
  limpiar(contenido);defSeleccionada=null;textoParaLeer='';
  const sys=SISTEMAS_CLINICOS.find(x=>x.id===estado.sistemaId);
  if(!sys){contenido.append(el('p','ec-instruccion','Primero elige un sistema anatómico.'));return;}
  const region=sys.regiones.find(r=>r.id===estado.regionId);
  const head=el('p','ec-instruccion','Selecciona un órgano o subestructura. Solo las piezas existentes en el modelo tienen el botón «Ver en 3D».');contenido.append(head);
  for(const def of region.piezas){
   const encontrados=cuenta(def);
   const card=el('section','ec-card'),h=el('h3',null,def.nombre),badge=el('span','ec-etiqueta '+(encontrados.length?'ec-disponible':'ec-ausente'),encontrados.length?`${encontrados.length} pieza(s) en 3D`:'Sin malla individual');
   card.append(h,badge,el('p','ec-ficha-texto',def.descripcion));
   const body=el('div','ec-detalle');body.hidden=true;
   for(const [etiqueta,valor] of [['Ubicación',def.ubicacion],['Función',def.funcion],['Relaciones',def.relaciones]]){
    const p=el('p');p.append(el('strong',null,etiqueta+': '),document.createTextNode(valor));body.append(p);
   }
   if(encontrados.length){
    const lista=el('div','ec-piezas');
    for(const pieza of encontrados.slice(0,30)){
     lista.append(crearBoton(pieza.nombre,()=>{
      const a=obtenerAtlas();
      if(!a||!a.pickMeshes?.[pieza.indice]){avisar('La malla no está cargada.');return;}
      if(a.sex==='female'){avisar('La referencia femenina puede tener diferente cobertura. Selecciona una pieza compatible en el modelo actual.');}
      try{mostrarPieza(pieza.indice);frase('Pieza enfocada. Puedes continuar explorando la región o consultar su ficha.');}catch(e){avisar('No fue posible enfocar la pieza: '+e.message);}
     },'ec-pieza'));
    }
    if(encontrados.length>30)lista.append(el('p','ec-nota',`Se muestran 30 de ${encontrados.length} piezas. Usa el buscador principal para las restantes.`));
    body.append(el('p','ec-nota','Estas son geometrías reales con el identificador de origen; no se crearán piezas nuevas automáticamente.'),lista);
   }else body.append(el('p','ec-advertencia','Explicación anatómica disponible, pero no existe una pieza 3D individual identificada en el modelo cargado.'));
   const actions=el('div','ec-acciones');
   actions.append(crearBoton('Ver detalles',()=>{
    const nuevo=body.hidden;for(const sibling of contenido.querySelectorAll('.ec-detalle'))sibling.hidden=true;
    body.hidden=!nuevo;if(nuevo){defSeleccionada=def;textoParaLeer=[def.nombre,def.descripcion,'Ubicación: '+def.ubicacion,'Función: '+def.funcion,'Relaciones: '+def.relaciones].join('. ');}
   }));
   actions.append(crearBoton('Escuchar sección',()=>{const t=[def.nombre,def.descripcion,'Ubicación: '+def.ubicacion,'Función: '+def.funcion,'Relaciones: '+def.relaciones].join('. ');leerTexto(t);},'ec-acento'));
   card.append(actions,body);contenido.append(card);
  }
  frase(`Región «${region.nombre}»: ${region.piezas.length} temas; solo se seleccionan mallas reales.`);
 }
 function pintarPatologias(){
  const padre=$('ecPatologias');limpiar(padre);
  const sys=SISTEMAS_CLINICOS.find(x=>x.id===estado.sistemaId);
  if(!sys){padre.append(el('p','ec-instruccion','Primero selecciona un sistema.'));return;}
  padre.append(el('p','ec-instruccion','Patologías relacionadas con el sistema: material educativo, no diagnóstico ni simulación de lesiones.'));
  for(const id of sys.patologias){
   const pat=PATOLOGIAS[id];if(!pat)continue;
   const card=el('section','ec-card');card.append(el('h3',null,pat.nombre),el('p',null,pat.explicacion));
   card.append(el('p','ec-nota','Para Enfermería: '+pat.enfermeria));
   card.append(crearBoton('Escuchar información',()=>leerTexto([pat.nombre,pat.explicacion,pat.enfermeria].join('. ')),'ec-acento'));
   padre.append(card);
  }
 }
 function prepararCortes(){
  const {selector,barra,invertir}={selector:document.getElementById('cutAxis'),barra:document.getElementById('cutOffset'),invertir:document.getElementById('cutInvert')};
  if(!selector||!barra||!invertir)return;
  $('ecCorteProfundidad').value=barra.value;
  $('ecCorteValor').textContent=barra.value+' unidades';
  $('ecInvertir').checked=invertir.checked;
  panel.querySelectorAll('[data-ec-eje]').forEach(b=>{const on=b.dataset.ecEje===selector.value;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
  $('ecCorteEstado').textContent=document.getElementById('btnCut')?.classList.contains('active')?'Corte activo · superficies internas no rellenadas':'Corte desactivado';
 }
 function asegurarCorte(){const b=document.getElementById('btnCut');if(b&&!b.classList.contains('active'))b.click();}
 panel.querySelectorAll('[data-ec-eje]').forEach(b=>b.addEventListener('click',()=>{
  const s=document.getElementById('cutAxis');if(!s)return;
  s.value=b.dataset.ecEje;s.dispatchEvent(new Event('change',{bubbles:true}));asegurarCorte();prepararCortes();
 }));
 $('ecCorteProfundidad').addEventListener('input',e=>{
  const s=document.getElementById('cutOffset');if(!s)return;s.value=e.target.value;s.dispatchEvent(new Event('input',{bubbles:true}));
  $('ecCorteValor').textContent=e.target.value+' unidades';asegurarCorte();
 });
 $('ecInvertir').addEventListener('change',e=>{
  const s=document.getElementById('cutInvert');if(!s)return;s.checked=e.target.checked;s.dispatchEvent(new Event('change',{bubbles:true}));asegurarCorte();
 });
 $('ecCorteRestablecer').addEventListener('click',()=>{
  const b=document.getElementById('btnCut');if(b?.classList.contains('active'))b.click();
  const axis=document.getElementById('cutAxis'),depth=document.getElementById('cutOffset'),inverse=document.getElementById('cutInvert');
  if(axis){axis.value='x';axis.dispatchEvent(new Event('change',{bubbles:true}));}
  if(depth){depth.value='0';depth.dispatchEvent(new Event('input',{bubbles:true}));}
  if(inverse){inverse.checked=false;inverse.dispatchEvent(new Event('change',{bubbles:true}));}
  prepararCortes();
 });
 function abrir(){
  if(!obtenerAtlas()){avisar('Primero debe cargarse el cuerpo 3D.');return;}
  alAbrir();panel.hidden=false;abierto=true;boton.setAttribute('aria-expanded','true');activarContexto();panel.querySelector('.ec-cerrar').focus();
 }
 function cerrar(){panel.hidden=true;abierto=false;boton.setAttribute('aria-expanded','false');boton.focus();}
 sSel.addEventListener('change',()=>{
  estado.sistemaId=sSel.value;estado.regionId='';
  try{mostrarSistema(estado.sistemaId);}catch(error){avisar('No se pudo mostrar el sistema: '+error.message);}
  activarContexto();
 });
 rSel.addEventListener('change',()=>{estado.regionId=rSel.value;pintarPiezas();});
 tabs.forEach(b=>b.addEventListener('click',()=>cambiarTab(b.dataset.ecTab)));
 boton.addEventListener('click',()=>abierto?cerrar():abrir());
 $('ecCerrar').addEventListener('click',cerrar);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&abierto){e.preventDefault();cerrar();}});
 const placeholder=el('option',null,'Selecciona un sistema');placeholder.value='';sSel.append(placeholder);
 for(const s of SISTEMAS_CLINICOS){const opt=el('option',null,s.nombre);opt.value=s.id;sSel.append(opt);}
 sSel.value=estado.sistemaId;
 function sincronizarSistema(id){
  // Cuando el sistema se cambia desde el selector general, mantener el catálogo sincronizado.
  const destino=id==='circulatory'?'cardiovascular':id==='whole'?'':id;
  if((destino&&!SISTEMAS_CLINICOS.some(s=>s.id===destino))||destino===estado.sistemaId)return;
  estado.sistemaId=destino;estado.regionId='';sSel.value=destino;
  if(abierto)activarContexto();
 }
 return {abrir,cerrar,sincronizarSistema,estaAbierto:()=>abierto};
}
