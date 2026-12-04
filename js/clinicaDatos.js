/**
 * Contenido educativo de exploración por región, NO diagnóstico.
 * El vínculo visual se determina exclusivamente por mallas reales del manifiesto.
 * Fuente: OpenStax Anatomy & Physiology 2e (2022), capítulos 19, 20, 22, 23, 25 y 27,
 * https://openstax.org/details/books/anatomy-and-physiology-2e (CC BY 4.0).
 * Las patologías son resúmenes didácticos, no guías de tratamiento.
 */
const pieza=(id,nombre,systems,regex,descripcion,ubicacion,funcion,relaciones)=>({id,nombre,sistemas:systems,patron:new RegExp(regex,'i'),descripcion,ubicacion,funcion,relaciones});
const region=(id,nombre,piezas)=>({id,nombre,piezas});
const sys=(id,nombre,intro,regiones,patologias)=>({id,nombre,intro,regiones,patologias});
const A=['arterial'],V=['venous'],N=['nervous'],C=['cardiac'],R=['respiratory'],D=['digestive'],U=['urinary'],S=['sensory'],M=['muscular'],RP=['reproductive'];
export const SISTEMAS_CLINICOS=[
 sys('cardiovascular','Cardiovascular','Recorre cavidades cardíacas, válvulas y vasos que están representados en el archivo anatómico.',[
  region('corazon','Corazón: cavidades y válvulas',[
   pieza('auriculas','Aurículas',C,'(?:cavity|wall) of (?:left|right) atrium','Cámaras superiores que reciben la sangre que llega al corazón.','Zona superior del corazón.','Recibir sangre y enviarla a los ventrículos.','Las aurículas se comunican con los ventrículos por válvulas auriculoventriculares.'),
   pieza('ventriculos','Ventrículos cardíacos',C,'(?:left|right) ventricle|(?:wall|cavity) of (?:left|right) ventricle','Cámaras musculares inferiores responsables de la eyección sanguínea.','Mitad inferior del corazón.','Impulsar la sangre al circuito pulmonar o sistémico.','El ventrículo derecho conduce al tronco pulmonar y el izquierdo hacia la aorta.'),
   pieza('valvulas','Válvulas del corazón',C,'mitral|tricuspid|aortic valve|pulmonary valve|valve leaflet|valve cusp','Pliegues que contribuyen a mantener el flujo sanguíneo en una dirección.','Uniones entre cavidades y tractos de salida.','Limitar el reflujo de sangre durante el ciclo cardíaco.','Relacionadas con músculos papilares y cuerdas tendinosas en válvulas auriculoventriculares.')]),
  region('grandes','Grandes vasos y circulación',[
   pieza('aorta','Aorta',A,'aorta|aortic arch','Principal arteria de la circulación sistémica.','Sale del ventrículo izquierdo y desciende por tórax y abdomen.','Conducir sangre oxigenada hacia órganos y tejidos.','Da origen a ramas arteriales regionales.'),
   pieza('cavas','Venas cavas',V,'(?:superior|inferior) vena cava|vena cava','Grandes vías de retorno venoso sistémico.','Confluyen en la aurícula derecha.','Retornar sangre de territorios superiores e inferiores.','Se continúan con venas regionales.'),
   pieza('coronarias','Vasos coronarios',A.concat(V),'coronary|cardiac vein','Vasos que riegan y drenan el propio corazón.','Superficie y surcos cardíacos.','Mantener la perfusión del miocardio y su drenaje venoso.','Relacionados con el músculo cardíaco y seno coronario.')]),
  region('cabeza','Vasos de cabeza y cuello',[
   pieza('carotidas','Arterias carótidas',A,'carotid','Arterias principales de la irrigación de cabeza y cuello.','Trayecto cervical hacia cráneo y cara.','Llevar sangre a tejidos cefálicos.','Se vinculan con vasos cerebrales y ramas faciales.'),
   pieza('yugulares','Venas yugulares',V,'jugular','Venas principales de drenaje de cabeza y cuello.','Región lateral del cuello.','Conducir sangre venosa hacia el sistema braquiocefálico.','Relacionadas con músculos cervicales y arterias carótidas.')])
 ],['hipertension','aterosclerosis','infarto','insuficiencia']),
 sys('respiratory','Respiratorio','Estudia la conducción aérea y su relación con el intercambio gaseoso; los pulmones completos no están modelados localmente.',[
  region('vias','Vías respiratorias',[
   pieza('traquea','Tráquea',R,'^trachea$','Tubo fibrocartilaginoso que comunica la laringe con los bronquios.','Cuello y mediastino superior.','Conducir aire hacia las vías inferiores.','Se bifurca en bronquios principales y se sitúa delante del esófago.'),
   pieza('bronquios','Bronquios principales',R,'main bronchus','Ramas iniciales de la tráquea que conducen aire a cada pulmón.','Hilio pulmonar derecho e izquierdo.','Distribuir aire hacia sus ramificaciones.','Se continúan con bronquios lobares y segmentarios.'),
   pieza('ramas','Ramas bronquiales segmentarias',R,'segmental bronch|bronchial tree','Divisiones del árbol bronquial destinadas a territorios pulmonares.','Interior de las regiones pulmonares.','Distribuir aire a regiones broncopulmonares.','Acompañadas de vasos pulmonares y tejido conectivo.')]),
  region('mecanica','Mecánica respiratoria',[
   pieza('diafragma','Diafragma',M,'^diaphragm$','Músculo en cúpula que separa tórax y abdomen.','Base de la cavidad torácica.','Principal músculo de la inspiración tranquila.','Se relaciona con bases pulmonares, hígado y estómago.')])
 ],['asma','neumonia','epoc']),
 sys('digestive','Digestivo','Relaciona el transporte, la digestión, la absorción y los órganos accesorios; algunas subdivisiones son conceptos sin malla individual.',[
  region('tracto','Tubo digestivo',[
   pieza('esofago','Esófago',D,'esophagus|oesophagus','Conducto muscular que transporta el bolo alimenticio.','Entre faringe y estómago.','Mover el alimento por peristaltismo.','Pasa por mediastino y diafragma.'),
   pieza('estomago','Estómago',D,'^stomach$','Órgano muscular que mezcla alimento con secreciones gástricas.','Epigastrio e hipocondrio izquierdo.','Almacenar y procesar parcialmente el alimento.','Comunica con esófago y duodeno; sus regiones son cardias, fondo, cuerpo y píloro.'),
   pieza('intestino','Intestino delgado',D,'duodenum|jejunum|ileum','Tramo del tubo digestivo especializado en digestión y absorción.','Cavidad abdominal.','Absorber la mayor parte de nutrientes.','Incluye duodeno, yeyuno e íleon; se continúa con intestino grueso.'),
   pieza('colon','Intestino grueso',D,'colon|cecum|caecum|rectum','Sección final del tubo digestivo.','Abdomen y pelvis.','Reabsorber agua y formar las heces.','Se continúa hacia recto y canal anal.')]),
  region('anexos','Órganos digestivos accesorios',[
   pieza('pancreas','Páncreas',D,'^pancreas$|parenchyma of pancreas','Glándula con funciones exocrinas y endocrinas.','Retroperitoneo, posterior al estómago.','Producir enzimas digestivas y hormonas como insulina.','Se relaciona con duodeno, bazo y vías biliares.'),
   pieza('vesicula','Vesícula biliar',D,'^gallbladder$','Saco que almacena y concentra la bilis.','Cara inferior del hígado.','Liberar bilis al tubo digestivo cuando corresponde.','Se comunica con vías biliares.'),
   pieza('higado','Hígado: partes disponibles',D,'caudate lobe of liver|duct of caudate lobe','Órgano metabólico cuya representación local está incompleta.','Cuadrante superior derecho del abdomen.','Participa en metabolismo, síntesis y producción de bilis.','Su lóbulo caudado NO equivale a un modelo completo del hígado.')])
 ],['gastritis','reflujo','apendicitis']),
 sys('cabeza-cuello','Cabeza y cuello por regiones','Selecciona estructuras reales de la zona occipital, vasos cervicales y nervios de la región. No se inventan venas o nervios ausentes.',[
  region('occipital','Región occipital',[
   pieza('occipital-art','Arterias occipitales',A,'occipital artery','Ramas arteriales que irrigan territorios posteriores de la cabeza.','Región posterior de cráneo y cuero cabelludo.','Aportar sangre a tejidos de la región.','Pueden establecer anastomosis con ramas vecinas.'),
   pieza('occipital-ven','Venas occipitales',V,'occipital vein','Vías venosas de drenaje superficial y profundo de la región posterior de la cabeza.','Región occipital.','Recoger sangre venosa regional.','No existe necesariamente una malla individual con este nombre en el modelo.'),
   pieza('occipital-ner','Nervios occipitales',N,'occipital nerve','Nervios sensitivos que participan en sensibilidad posterior de la cabeza.','Región posterior cervical y occipital.','Transmitir sensibilidad cutánea.','La geometría puede no estar representada de forma independiente.')]),
  region('cervical','Región cervical',[
   pieza('carotida-c','Carótidas',A,'carotid','Vasos arteriales importantes de cabeza y cuello.','Lados del cuello.','Irrigar cabeza y estructuras relacionadas.','La bifurcación carotídea es una referencia anatómica importante.'),
   pieza('yugular-c','Yugulares',V,'jugular','Vasos que contribuyen al drenaje venoso cefalocervical.','Región cervical lateral.','Retorno venoso hacia el tórax.','Relacionadas con otras estructuras del paquete vasculonervioso.')])
 ],['ictus','meningitis']),
 sys('nervous','Nervioso','Explora encéfalo, nervios y estructuras relacionadas con la coordinación corporal.',[
  region('encefalo','Encéfalo',[
   pieza('cerebelo','Cerebelo',N,'cerebellum','Región encefálica que participa en coordinación motora.','Fosa craneal posterior.','Ajustar movimiento, equilibrio y postura.','Conectado con tronco encefálico.'),
   pieza('encefalo','Partes encefálicas disponibles',N,'cerebr|brainstem|medulla oblongata|thalamus','Regiones del encéfalo relacionadas con procesamiento y coordinación.','Cavidad craneal.','Procesamiento de información y control de funciones.','No todas las zonas están identificadas individualmente.')]),
  region('periferico','Nervios periféricos',[
   pieza('optico-n','Nervio óptico',N,'optic nerve','Vía aferente de la visión.','Desde retina hacia quiasma óptico.','Transmitir información visual.','Relacionado con estructuras oculares y encéfalo.')])
 ],['ictus','meningitis']),
 sys('sensory','Sensorial','Explora el ojo por piezas y la conducción visual; algunas estructuras internas no tienen geometría independiente.',[
  region('ojo','Ojo humano',[
   pieza('cornea','Córnea',S,'cornea','Tejido transparente anterior que participa en la refracción de la luz.','Superficie anterior del ojo.','Protección y enfoque óptico.','Se continúa periféricamente con esclerótica.'),
   pieza('iris','Iris',S,'^((left|right) )?iris$','Diafragma pigmentado del ojo.','Delante del cristalino.','Regula entrada de luz mediante la pupila.','Se relaciona con cuerpo ciliar.'),
   pieza('cristalino','Cristalino',S,'^((left|right) )?lens$','Lente transparente que modifica su curvatura.','Detrás del iris.','Acomodación para el enfoque visual.','Sostenido por fibras zonulares.'),
   pieza('retina','Retina',S,'optic part of (left|right) retina','Capa neural sensible a la luz.','Pared interna posterior del ojo.','Transformar estímulos luminosos en señales nerviosas.','Sus axones convergen en nervio óptico.')])
 ],['glaucoma']),
 sys('urinary','Urinario','Reconoce estructuras responsables de filtrar sangre y conducir orina.',[
  region('rinones','Riñones y vasos',[
   pieza('rinyon','Riñones',U,'^(left|right) kidney$','Órganos retroperitoneales que filtran plasma y forman orina.','Pared posterior del abdomen.','Regular agua, electrolitos y eliminar desechos.','Conectados con vasos renales y uréteres.'),
   pieza('renalart','Arterias renales',A,'renal artery','Vasos de irrigación renal.','A partir de aorta abdominal.','Aportar flujo sanguíneo a cada riñón.','Se ramifican en vasos segmentarios.')]),
  region('vias','Vías urinarias',[
   pieza('vejiga','Vejiga urinaria',U,'urinary bladder','Órgano muscular hueco para almacenamiento temporal.','Pelvis.','Almacenar orina antes de micción.','Conectada con uréteres y uretra.'),
   pieza('ureter','Uréteres',U,'ureter','Conductos que transportan orina.','Del riñón a vejiga.','Transporte por peristaltismo.','Trayecto retroperitoneal.')])
 ],['infeccion-urinaria']),
 sys('reproductive','Reproductor','Permite estudiar estructuras reproductivas disponibles en el modelo activo.',[
  region('pelvis','Órganos reproductivos',[
   pieza('utero','Útero',RP,'uterus|uterine','Órgano muscular de la pelvis femenina.','Pelvis menor.','Participa en gestación y menstruación.','Se comunica con trompas y vagina.'),
   pieza('ovarios','Ovarios',RP,'ovary|ovarian','Gónadas femeninas.','Pelvis.','Producción de ovocitos y hormonas.','Relacionados con trompas uterinas.'),
   pieza('prostata','Próstata',RP,'prostate','Glándula del aparato reproductor masculino.','Inferior a vejiga.','Aporta componentes del líquido seminal.','Rodea parte de la uretra.')])
 ],['salud-reproductiva'])
];
export const PATOLOGIAS={
 hipertension:{nombre:'Hipertensión arterial',explicacion:'Elevación persistente de la presión arterial que aumenta el riesgo de daño vascular y de órganos.',enfermeria:'Relevancia educativa: medición correcta de presión arterial y seguimiento de factores de riesgo.'},
 aterosclerosis:{nombre:'Aterosclerosis',explicacion:'Proceso de depósito de lípidos e inflamación en la pared arterial, asociado a reducción del flujo o eventos trombóticos.',enfermeria:'Identificar factores de riesgo cardiovascular y promover educación preventiva.'},
 infarto:{nombre:'Infarto de miocardio',explicacion:'Lesión del músculo cardíaco por interrupción aguda del aporte sanguíneo, a menudo por una obstrucción coronaria.',enfermeria:'Reconocer que dolor torácico súbito y síntomas compatibles requieren atención urgente.'},
 insuficiencia:{nombre:'Insuficiencia cardíaca',explicacion:'Síndrome en el que el corazón no satisface adecuadamente las demandas circulatorias del organismo.',enfermeria:'Relacionar la anatomía cardíaca con manifestaciones como disnea y edema.'},
 asma:{nombre:'Asma',explicacion:'Enfermedad inflamatoria crónica de las vías aéreas que suele producir obstrucción variable del flujo respiratorio.',enfermeria:'Relacionar bronquios con sibilancias, disnea y seguimiento del tratamiento prescrito.'},
 neumonia:{nombre:'Neumonía',explicacion:'Infección que produce inflamación en el tejido pulmonar y puede comprometer el intercambio de gases.',enfermeria:'Vincular alvéolos, oxigenación y evaluación clínica realizada por profesionales.'},
 epoc:{nombre:'Enfermedad pulmonar obstructiva crónica (EPOC)',explicacion:'Trastorno crónico de limitación persistente al flujo aéreo, asociado a daño de vías respiratorias o parénquima.',enfermeria:'Comprender el papel de las vías aéreas y la función respiratoria.'},
 gastritis:{nombre:'Gastritis',explicacion:'Inflamación de la mucosa del estómago; puede tener diferentes causas.',enfermeria:'Comprender la relación entre mucosa gástrica, síntomas y evaluación médica.'},
 reflujo:{nombre:'Reflujo gastroesofágico',explicacion:'Retorno de contenido gástrico hacia el esófago que puede ocasionar síntomas y lesión mucosa.',enfermeria:'Identificar la relación anatómica esófago–unión gastroesofágica.'},
 apendicitis:{nombre:'Apendicitis',explicacion:'Inflamación del apéndice vermiforme que puede constituir una urgencia abdominal.',enfermeria:'Reconocer la localización anatómica y la importancia de evaluación urgente de síntomas compatibles.'},
 ictus:{nombre:'Accidente cerebrovascular',explicacion:'Alteración súbita del flujo sanguíneo cerebral por oclusión o hemorragia.',enfermeria:'Relacionar irrigación cerebral con signos neurológicos de aparición brusca y atención urgente.'},
 meningitis:{nombre:'Meningitis',explicacion:'Inflamación de membranas que rodean cerebro y médula espinal, potencialmente grave.',enfermeria:'Relacionar meninges con síntomas generales; la sospecha clínica requiere valoración urgente.'},
 glaucoma:{nombre:'Glaucoma',explicacion:'Grupo de enfermedades con daño progresivo del nervio óptico y pérdida del campo visual.',enfermeria:'Comprender la relación anatómica entre retina y nervio óptico.'},
 'infeccion-urinaria':{nombre:'Infección de vías urinarias',explicacion:'Infección que puede afectar uretra, vejiga o riñón según su localización.',enfermeria:'Distinguir vías urinarias inferiores y superiores en anatomía.'},
 'salud-reproductiva':{nombre:'Salud reproductiva',explicacion:'Tema transversal de educación sobre órganos reproductivos, sin asociar un diagnóstico específico a todas las piezas.',enfermeria:'Relacionar anatomía, prevención y atención respetuosa.'}
};
export function localizarPiezas(parts,def,disponible=()=>true){
 if(!def||!Array.isArray(parts))return [];
 return parts.flatMap((p,i)=>def.sistemas.includes(p.system)&&def.patron.test(p.name||'')&&disponible(i,p)?[{indice:i,nombre:p.name,id:p.id,sistema:p.system}]:[]);
}
export function buscarTema(sistemaId,regionId,temaId){
 const sistema=SISTEMAS_CLINICOS.find(s=>s.id===sistemaId);
 const region=sistema?.regiones.find(r=>r.id===regionId);
 const tema=region?.piezas.find(p=>p.id===temaId);
 return {sistema,region,tema};
}
/** Síntesis anatómica de categoría/región; no sustituye una ficha individual validada. */
export function fichaClinicaPorPieza(p){
 if(!p?.name||!p?.system)return null;
 for(const sistema of SISTEMAS_CLINICOS)for(const region of sistema.regiones)for(const tema of region.piezas){
  if(tema.sistemas.includes(p.system)&&tema.patron.test(p.name))return {...tema,region:region.nombre,grupo:sistema.nombre};
 }
 return null;
}
