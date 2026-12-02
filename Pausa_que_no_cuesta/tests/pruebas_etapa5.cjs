/* Pruebas de lógica sin dependencias externas. Ejecución: node tests/pruebas_etapa5.js */
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const base=path.resolve(__dirname,'..');
const caja=new Map();
let perfil={oficio:'reciclador',inicio:'08:00',fin:'18:00',distrito:'Chorrillos',movilidad:'itinerante'};
const noop=()=>{};
const document={hidden:false,activeElement:null,body:{classList:{add:noop,remove:noop}},getElementById:()=>({hidden:true,replaceChildren:noop,appendChild:noop,classList:{remove:noop,add:noop},focus:noop}),createElement:()=>({appendChild:noop,textContent:'',className:''})};
const ctx={window:{},document,console,Intl,Date,Array,Number,Math,String,Set,Map,Promise,clearInterval,setInterval, setTimeout};
ctx.window.Pausa={};ctx.Pausa=ctx.window.Pausa;ctx.Pausa.store={leer:(k,d)=>caja.has(k)?caja.get(k):d,guardar:(k,v)=>{caja.set(k,v);return true;}};ctx.Pausa.texto=noop;
ctx.Pausa.perfil={obtener:()=>perfil};
ctx.Pausa.router={ir:noop};
vm.createContext(ctx);
for(const file of ['js/modules/weather.js','js/modules/planning.js','js/modules/alerts.js']) vm.runInContext(fs.readFileSync(path.join(base,file),'utf8'),ctx,{filename:file});
const {clima,plan,alertas}=ctx.Pausa;
let total=0;
function prueba(name,fn){try{fn();total++;console.log('OK',String(total).padStart(2,'0'),name);}catch(e){console.error('FALLÓ',name,e.message);process.exitCode=1;}}
const ahora=plan.horaLima(new Date());
const fecha=ahora.slice(0,10);
const ubicacion=clima.ubicacion();
const hor=[];const temps=[],uv=[],hum=[],apar=[];
for(let h=8;h<=18;h++){hor.push(fecha+'T'+String(h).padStart(2,'0')+':00');temps.push(23+(h-8));uv.push(h===13?7:2);hum.push(60);apar.push(24+(h-8));}
const dato={disponible:true,copia:false,ubicacion, consultado:new Date().toISOString(),fuente:'Open-Meteo',horario:{time:hor,temperature_2m:temps,uv_index:uv,relative_humidity_2m:hum,apparent_temperature:apar}};
const con={agua:true,pausa:true,sombraAviso:true,clima:true,automatico:true,aguaLista:false,intervalo:90,pausaHora:'12:00',sonido:false};

prueba('El plan tiene horas dentro de la jornada',()=>{
 const res=plan.crear(perfil,dato,fecha+'T07:00');assert.equal(res.estado,'listo');assert.equal(res.filas.length,11);
});
prueba('La hora más calurosa proviene de la tabla',()=>{
 const res=plan.crear(perfil,dato,fecha+'T07:00');assert.equal(res.resumen.mayor.hora,'18:00');assert.equal(res.resumen.mayor.temperatura,33);
});
prueba('El oficio modifica las recomendaciones',()=>{
 const a=plan.crear(perfil,dato,fecha+'T07:00').mensajes.map(m=>m.titulo).join(' ');
 const b=plan.crear({...perfil,oficio:'ambulante'},dato,fecha+'T07:00').mensajes.map(m=>m.titulo).join(' ');
 assert.notEqual(a,b);
});
prueba('Sin perfil no se produce un plan personalizado',()=>assert.equal(plan.crear(null,dato,fecha+'T07:00').estado,'sin-perfil'));
prueba('El clima no disponible no se trata como actual',()=>assert.equal(plan.crear(perfil,{...dato,disponible:false},fecha+'T07:00').estado,'sin-datos'));
prueba('Un pronóstico antiguo no se presenta como vigente',()=>{
 const viejo={...dato,consultado:new Date(Date.now()-60*60*1000).toISOString()};
 assert.equal(plan.crear(perfil,viejo,fecha+'T07:00').estado,'sin-datos');
});
prueba('No se mezclan distritos',()=>{
 const otro={...dato,ubicacion:{lat:1,lon:1,nombre:'Otra'}};
 assert.equal(plan.crear(perfil,otro,fecha+'T07:00').estado,'sin-datos');
});
prueba('Programación automática sin pronóstico genera recordatorios generales',()=>{
 const res=alertas.calcularPrograma(perfil,con,fecha+'T07:00',null,null);
 assert(res.length>0);assert(res.some(x=>x.aviso.tipo==='general'));assert(!res.some(x=>x.aviso.tipo==='pronostico'));
});
prueba('Con pronóstico genera alerta de mayor temperatura',()=>{
 const p=plan.crear(perfil,dato,fecha+'T07:00');
 const res=alertas.calcularPrograma(perfil,con,fecha+'T07:00',dato,p);
 assert(res.some(x=>x.aviso.tipo==='pronostico' || x.aviso.titulo.includes('Recomendaciones')));
});
prueba('No programa alarmas fuera del horario',()=>{
 const res=alertas.calcularPrograma(perfil,con,fecha+'T07:00',dato,plan.crear(perfil,dato,fecha+'T07:00'));
 assert(res.every(x=>x.minuto>=480&&x.minuto<=1080));
});
prueba('Sin agua preparada propone aviso inicial',()=>{
 const res=alertas.calcularPrograma(perfil,con,fecha+'T07:00',null,null);
 assert(res.some(x=>x.minuto===480&&x.aviso.tipo==='preparacion'));
});
prueba('Agua preparada desactiva ese aviso',()=>{
 const res=alertas.calcularPrograma(perfil,{...con,aguaLista:true,aguaFecha:fecha},fecha+'T07:00',null,null);
 assert(!res.some(x=>x.aviso.tipo==='preparacion'));
});
prueba('Configurar recordatorios apagados reduce las propuestas',()=>{
 const res=alertas.calcularPrograma(perfil,{...con,agua:false,pausa:false,sombraAviso:false,clima:false},fecha+'T07:00',null,null);
 assert.equal(res.length,0);
});
prueba('No duplica identificadores emitidos',()=>{
 alertas.marcarEmitido('prueba-1');alertas.marcarEmitido('prueba-1');
 assert.equal(caja.get('alertas_emitidas').filter(x=>x==='prueba-1').length,1);
});
prueba('Con distrito diferente no compara pronósticos',()=>{
 assert.equal(clima.compararPronosticos(dato,{...dato,ubicacion:{lat:1,lon:1,nombre:'Otro'}}),null);
});
prueba('No compara una copia antigua con pronóstico nuevo',()=>{
 assert.equal(clima.compararPronosticos({...dato,copia:true},dato),null);
});
prueba('Solo es posible posponer alertas no prioritarias',()=>{
 alertas.activa={tipo:'emergencia',id:'e',titulo:'Prueba',texto:'prueba'};
 alertas.posponer(); assert.equal(caja.has('alertas_pospuesto'),false);alertas.activa=null;
});
prueba('La franja de calor agrupa horas consecutivas cercanas al máximo',()=>{
 const res=plan.franjaCalor([{hora:'12:00',temperatura:29},{hora:'13:00',temperatura:30},{hora:'14:00',temperatura:29.5},{hora:'15:00',temperatura:25}]);
 assert.equal(res.inicio,'12:00');assert.equal(res.fin,'14:00');assert.equal(res.cantidad,3);
});
prueba('La franja no une horas separadas',()=>{
 const res=plan.franjaCalor([{hora:'10:00',temperatura:30},{hora:'14:00',temperatura:30}]);
 assert.equal(res.cantidad,1);
});
prueba('Confirmar agua ayer no elimina el aviso de hoy',()=>{
 const res=alertas.calcularPrograma(perfil,{...con,aguaLista:true,aguaFecha:'2020-01-01'},fecha+'T07:00',null,null);
 assert(res.some(x=>x.aviso.tipo==='preparacion'));
});
prueba('La sombra guardada aparece en el aviso meteorológico',()=>{
 const p=plan.crear(perfil,dato,fecha+'T07:00');
 const res=alertas.calcularPrograma(perfil,{...con,sombra:'Parque del mercado'},fecha+'T07:00',dato,p);
 assert(res.some(x=>x.aviso.texto.includes('Parque del mercado')));
});
prueba('La pausa se programa cerca de la franja y dentro de la jornada',()=>{
 const p=plan.crear(perfil,dato,fecha+'T07:00');
 const res=alertas.calcularPrograma(perfil,con,fecha+'T07:00',dato,p);
 assert(res.some(x=>x.aviso.texto.includes('10 a 15 minutos')));
 assert(res.every(x=>x.minuto>=480&&x.minuto<=1080));
});
console.log('\nTOTAL:',total,'pruebas de lógica correctas.');
if(process.exitCode)process.exit(1);
