// Pruebas del módulo ayuda. Uso (desde la carpeta del proyecto): node tests/pruebas_ayuda.cjs
// Requiere: npm i jsdom
const { JSDOM } = require('jsdom');
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..');
let ok = 0, fallos = 0;
function prueba(nombre, cond) { if (cond) { ok++; console.log('  ✔', nombre); } else { fallos++; console.log('  ✘', nombre); } }

(async () => {
  const dom = new JSDOM(fs.readFileSync(path.join(raiz, 'index.html'), 'utf8'), { runScripts: 'outside-only', url: 'http://localhost/' });
  const w = dom.window;
  w.fetch = () => Promise.reject(new Error('sin red'));
  w.eval('window.__errores=[];window.addEventListener("error",e=>window.__errores.push(e.message));');
  for (const f of ['core/store', 'core/router', 'modules/profile', 'modules/weather', 'modules/planning', 'modules/alerts', 'modules/health', 'modules/team', 'modules/ayuda', 'modules/descanso', 'app'])
    w.eval(fs.readFileSync(path.join(raiz, 'js', f + '.js'), 'utf8'));
  w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
  const d = w.document, A = w.Pausa.ayuda;
  const click = el => el.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  const visible = id => !d.getElementById(id).hidden;

  console.log('Funciones puras');
  prueba('celular válido 987654321', A.normalizarTelefono('987 654 321').valido);
  prueba('acepta +51', A.normalizarTelefono('+51 987654321').internacional === '51987654321');
  prueba('rechaza 8 dígitos', !A.normalizarTelefono('98765432').valido);
  prueba('rechaza fijo que no empieza en 9', !A.normalizarTelefono('412345678').valido);
  prueba('mensaje incluye distrito', A.construirMensaje('Ate').indexOf('Ate') > -1);
  prueba('señal grave domina', A.clasificarSenales(['sed', 'desmayo']) === 'grave');
  prueba('solo atención', A.clasificarSenales(['sed']) === 'atencion');
  prueba('sin señales', A.clasificarSenales([]) === 'ninguna');

  console.log('Recorrido en pantalla');
  prueba('arranca sin errores', w.__errores.length === 0);
  prueba('botón persistente visible en inicio', visible('ay-fab'));
  click(d.getElementById('ay-fab'));
  prueba('1 toque abre Ayuda urgente', visible('urgente'));
  await new Promise(r => setTimeout(r, 0));
  prueba('botón persistente se oculta ahí', !visible('ay-fab'));
  prueba('el foco pasa al título de la pantalla nueva (teclado)', d.activeElement === d.querySelector('#urgente h1'));
  prueba('SAMU 106 y Bomberos 116', !!d.querySelector('#urgente a[href="tel:106"]') && !!d.querySelector('#urgente a[href="tel:116"]'));
  prueba('sin contacto: muestra formulario rápido', visible('ay-sin-contacto'));
  prueba('guía de 4 pasos', d.querySelectorAll('#urgente .ay-pasos li').length === 4);

  d.getElementById('ay-rapido-nombre').value = 'Rosa';
  d.getElementById('ay-rapido-tel').value = '12345';
  d.getElementById('ay-sin-contacto').dispatchEvent(new w.Event('submit', { cancelable: true }));
  prueba('rechaza celular inválido con mensaje', d.getElementById('ay-rapido-msg').textContent.length > 0);
  d.getElementById('ay-rapido-tel').value = '987654321';
  d.getElementById('ay-sin-contacto').dispatchEvent(new w.Event('submit', { cancelable: true }));
  const wa = d.querySelector('#ay-acciones-contacto a[href^="https://wa.me/51987654321"]');
  prueba('guarda contacto y aparece WhatsApp (2º toque)', !!wa);
  prueba('WhatsApp lleva el mensaje', wa && decodeURIComponent(wa.href).indexOf('AYUDA') > -1);
  prueba('botón Llamar a Rosa con tel:', !!d.querySelector('#ay-acciones-contacto a[href="tel:+51987654321"]'));
  prueba('muestra nombre y parentesco', d.querySelector('.ay-contacto-nombre').textContent.indexOf('Rosa') > -1);

  click(d.querySelector('.nav-link[data-page="contactos"]'));
  d.getElementById('ay-nom2').value = 'Luis'; d.getElementById('ay-par2').value = 'Hermano o hermana'; d.getElementById('ay-tel2').value = '911222333';
  d.getElementById('ay-form-contactos').dispatchEvent(new w.Event('submit', { cancelable: true }));
  prueba('guarda 2 contactos', w.Pausa.store.leer('ayuda_contactos', []).length === 2);
  click(d.getElementById('ay-quitar2'));
  prueba('quitar contacto 2', w.Pausa.store.leer('ayuda_contactos', []).length === 1);

  click(d.querySelector('.nav-link[data-page="senales"]'));
  click(d.querySelector('.ay-senal[data-senal="sed"]'));
  prueba('señal amarilla → descansar', d.getElementById('ay-senales-resultado').className.indexOf('atencion') > -1);
  click(d.querySelector('.ay-senal[data-senal="piel"]'));
  prueba('señal roja → detener y llamar 106', d.getElementById('ay-senales-resultado').className.indexOf('grave') > -1 && !!d.querySelector('#ay-senales-resultado a[href="tel:106"]'));
  prueba('5 señales de peligro y 4 de atención', d.querySelectorAll('.ay-senal-grave').length === 5 && d.querySelectorAll('.ay-senal-atencion').length === 4);

  click(d.querySelector('.nav-link[data-page="lectura"]'));
  const g = d.getElementById('ay-opt-grande'); g.checked = true; g.dispatchEvent(new w.Event('change'));
  const c = d.getElementById('ay-opt-contraste'); c.checked = true; c.dispatchEvent(new w.Event('change'));
  prueba('texto grande y alto contraste aplicados', d.documentElement.classList.contains('ay-texto-grande') && d.documentElement.classList.contains('ay-alto-contraste'));
  prueba('preferencia guardada', w.Pausa.store.leer('ayuda_visual', {}).grande === true);

  prueba('barra de emergencia en Evaluar síntomas', !!d.querySelector('#sintomas .ay-barra-emergencia a[href="tel:106"]'));
  prueba('aviso de límites en síntomas y en el pie', !!d.querySelector('#sintomas [data-page="limites"]') && !!d.querySelector('footer [data-page="limites"]'));
  click(d.querySelector('footer [data-page="limites"]'));
  prueba('pantalla de límites con 106/116', visible('limites') && d.querySelectorAll('#limites a[href^="tel:"]').length === 2);

  console.log('Módulos existentes siguen vivos');
  for (const id of ['inicio', 'perfil', 'plan', 'sombra', 'configuracion', 'alertas', 'historial', 'sintomas', 'companero', 'equipo', 'info']) {
    click(d.querySelector('.nav-link[data-page="' + id + '"]'));
    prueba('abre «' + id + '»', visible(id));
  }
  prueba('sin errores de JavaScript al final', w.__errores.length === 0);
  console.log('\n' + ok + ' correctas, ' + fallos + ' fallidas');
  process.exit(fallos ? 1 : 0);
})();
