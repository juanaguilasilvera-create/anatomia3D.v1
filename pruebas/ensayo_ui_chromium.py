import subprocess,sys,time,json,os,re,base64
from pathlib import Path
# Prueba DOM aislada: no carga Three.js ni el modelo WebGL. Requiere playwright y Chromium.
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
server=None
try:
 time.sleep(.8)
 with sync_playwright() as pw:
  browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
  page=browser.new_page(viewport={'width':1440,'height':900})
  html=(root/'index.html').read_text(encoding='utf-8')
  html=re.sub(r'<script\b[^>]*>.*?</script>','',html,flags=re.DOTALL)
  html=re.sub(r'<link\b[^>]*rel=\"stylesheet\"[^>]*>','',html)
  css=(root/'css/estilos.css').read_text(encoding='utf-8')
  html=html.replace('</head>','<style>'+css+'</style></head>')
  page.set_content(html,wait_until='domcontentloaded')
  clin=(root/'js/clinicaDatos.js').read_text(encoding='utf-8')
  clinurl='data:text/javascript;base64,'+base64.b64encode(clin.encode()).decode()
  explor=(root/'js/exploracionClinica.js').read_text(encoding='utf-8').replace("'./clinicaDatos.js'","'"+clinurl+"'")
  explorurl='data:text/javascript;base64,'+base64.b64encode(explor.encode()).decode()
  pract=(root/'js/practicaAnatomica.js').read_text(encoding='utf-8')
  practurl='data:text/javascript;base64,'+base64.b64encode(pract.encode()).decode()
  result=page.evaluate('''async(urls)=>{
   const {crearExploracionClinica}=await import(urls.explor);
   const {crearPracticaAnatomica}=await import(urls.pract);
   const parts=[{name:'Trachea',system:'respiratory'},{name:'Left femur',system:'skeletal'}, {name:'Right femur',system:'skeletal'}];
   const colors={r:0};
   const makeColor=()=>({v:'initial',clone(){return {v:this.v}},set(v){this.v=v},copy(c){this.v=c.v}});
   const atlas={sex:'male',parts,pickMeshes:parts.map(()=>({geometry:{}})),ocultosVisuales:new Set(),selectionMesh:null};
   const calls=[], avisos=[];
   let prueba;
   const exploracion=crearExploracionClinica({obtenerAtlas:()=>atlas,mostrarPieza:i=>calls.push(['pieza',i]),mostrarSistema:id=>calls.push(['sistema',id]),alAbrir:()=>prueba?.cerrar(),leerTexto:s=>calls.push(['voz',s]),avisar:x=>avisos.push(x)});
   prueba=crearPracticaAnatomica({obtenerAtlas:()=>atlas,seleccionarPieza:i=>{atlas.selectionMesh={material:{color:makeColor()}};calls.push(['practica',i]);},restaurarCuerpo:()=>calls.push(['cuerpo']),alAbrir:()=>exploracion.cerrar(),avisar:x=>avisos.push(x)});
   document.getElementById('abrirExploracionClinica').click();
   const exploreOpens=exploracion.estaAbierto();
   const sel=document.getElementById('ecSistema');sel.value='respiratory';sel.dispatchEvent(new Event('change',{bubbles:true}));
   const viewChanges=JSON.stringify(calls).includes('respiratory');
   const region=document.getElementById('ecRegion');region.value='vias';region.dispatchEvent(new Event('change',{bubbles:true}));
   const card=[...document.querySelectorAll('#ecContenido .ec-card')].find(c=>c.textContent.includes('Tráquea'));
   const details=card?.querySelector('.ec-acciones button');details?.click();
   const part=[...card.querySelectorAll('.ec-piezas button')].find(x=>x.textContent.includes('Trachea'));
   part?.click();
   const remainsOpen=exploracion.estaAbierto();
   exploracion.sincronizarSistema('digestive');
   const synchronized=sel.value==='digestive';
   const tabs=[...document.querySelectorAll('[data-ec-tab]')];tabs.find(b=>b.dataset.ecTab==='cortes').click();
   let cutUpdates=0;
   const cutButton=document.getElementById('btnCut');cutButton.addEventListener('click',()=>{cutButton.classList.toggle('active');cutUpdates++});
   document.querySelector('[data-ec-eje="y"]').click();
   const cutAxis=document.getElementById('cutAxis').value==='y';
   const cutLabel=document.getElementById('ecCorteValor').textContent.includes('unidades');
   document.getElementById('abrirPractica').click();
   const exploreCloses=(!exploracion.estaAbierto())&&prueba.estaAbierto();
   const firstMesh=atlas.selectionMesh;let wasHighlighted=firstMesh?.material?.color?.v==='#29cb6b';
   document.getElementById('practicaRespuesta').value='fémur izquierdo';
   document.getElementById('practicaComprobar').click();
   document.getElementById('cerrarPractica').click();
   const restoredColor=firstMesh?.material?.color?.v==='initial';
   return {exploreOpens,viewChanges,remainsOpen,synchronized,cutAxis,cutLabel,exploreCloses,wasHighlighted,restoredColor,cutUpdates,calls:calls.slice(0,8),avisos};
  }''',{'explor':explorurl,'pract':practurl})
  print(json.dumps(result,ensure_ascii=False,indent=2))
  for field in ['exploreOpens','viewChanges','remainsOpen','synchronized','cutAxis','cutLabel','exploreCloses','wasHighlighted','restoredColor']:
   assert result[field],field
  page.screenshot(path=str(root/'pruebas'/'vista_previa_interfaz.png'),full_page=False)
  browser.close()
finally:
 if server:
  server.terminate()
  try:server.wait(timeout=4)
  except:server.kill()
