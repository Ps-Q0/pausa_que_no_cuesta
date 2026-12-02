// MÓDULO PROPIO: ayuda urgente, señales de alarma, contactos de confianza y lectura accesible.
// Solo CONSULTA los módulos existentes (Pausa.perfil, Pausa.router, Pausa.store); no los reescribe.
// Los códigos de historias de usuario están únicamente en docs/MODULO_AYUDA_URGENTE.md.
Pausa.ayuda = (function () {
    'use strict';

    var CLAVE_CONTACTOS = 'ayuda_contactos';
    var CLAVE_VISUAL = 'ayuda_visual';
    var PARENTESCOS = ['Pareja', 'Madre o padre', 'Hijo o hija', 'Hermano o hermana', 'Compañero o compañera de puesto', 'Otro'];

    // Señales redactadas en lenguaje llano. "grave" = detener todo y pedir ayuda.
    var SENALES = [
        { id: 'sed', nivel: 'atencion', icono: '💧', texto: 'Mucha sed, mucho sudor y cansancio' },
        { id: 'calambres', nivel: 'atencion', icono: '🦵', texto: 'Calambres en piernas o brazos' },
        { id: 'mareo', nivel: 'atencion', icono: '🌀', texto: 'Mareo leve o dolor de cabeza' },
        { id: 'nauseas', nivel: 'atencion', icono: '🤢', texto: 'Náuseas o ganas de vomitar' },
        { id: 'piel', nivel: 'grave', icono: '🔥', texto: 'Piel muy caliente y seca, o dejaste de sudar' },
        { id: 'confusion', nivel: 'grave', icono: '😵', texto: 'Confusión: no sabes dónde estás o hablas raro' },
        { id: 'desmayo', nivel: 'grave', icono: '🚨', texto: 'Desmayo o convulsiones' },
        { id: 'vomitos', nivel: 'grave', icono: '🤮', texto: 'Vómitos repetidos' },
        { id: 'cabeza', nivel: 'grave', icono: '🤕', texto: 'Dolor de cabeza muy fuerte o mareo intenso que no pasa' }
    ];

    // ---------- Funciones puras (se prueban sin navegador) ----------
    function normalizarTelefono(texto) {
        var d = String(texto || '').replace(/\D/g, '');
        if (d.length === 11 && d.indexOf('51') === 0) d = d.slice(2);
        if (d.length === 9 && d.charAt(0) === '9') return { valido: true, nacional: d, internacional: '51' + d };
        return { valido: false, nacional: d, internacional: '' };
    }
    function construirMensaje(distrito) {
        return '¡AYUDA! Me siento sofocado o indispuesto por el calor en mi trabajo. Estoy en la zona de ' +
            (distrito || 'Lima') + ' (ubicación aproximada). Por favor llámame o ven lo antes posible.';
    }
    function enlaceWhatsApp(internacional, mensaje) {
        return 'https://wa.me/' + internacional + '?text=' + encodeURIComponent(mensaje);
    }
    function enlaceSms(internacional, mensaje) {
        return 'sms:+' + internacional + '?body=' + encodeURIComponent(mensaje);
    }
    function clasificarSenales(ids) {
        var nivel = 'ninguna';
        for (var i = 0; i < SENALES.length; i++) {
            if (ids.indexOf(SENALES[i].id) === -1) continue;
            if (SENALES[i].nivel === 'grave') return 'grave';
            nivel = 'atencion';
        }
        return nivel;
    }

    // ---------- Datos guardados ----------
    function leerContactos() {
        var lista = Pausa.store.leer(CLAVE_CONTACTOS, []);
        if (!Array.isArray(lista)) return [];
        return lista.filter(function (c) { return c && c.nombre && normalizarTelefono(c.telefono).valido; }).slice(0, 2);
    }
    function guardarContactos(lista) { return Pausa.store.guardar(CLAVE_CONTACTOS, lista.slice(0, 2)); }
    function leerVisual() {
        var v = Pausa.store.leer(CLAVE_VISUAL, {});
        return { grande: !!(v && v.grande), contraste: !!(v && v.contraste) };
    }
    function distritoActual() {
        var perfil = Pausa.perfil && Pausa.perfil.obtener ? Pausa.perfil.obtener() : null;
        return perfil && perfil.distrito ? perfil.distrito : '';
    }

    // ---------- Ayudas de DOM (texto siempre con textContent) ----------
    function porId(id) { return document.getElementById(id); }
    function nodo(etiqueta, clase, texto) {
        var n = document.createElement(etiqueta);
        if (clase) n.className = clase;
        if (texto) n.textContent = texto;
        return n;
    }
    function enlace(clase, texto, href, nuevaPestana) {
        var a = nodo('a', clase, texto);
        a.setAttribute('href', href);
        if (nuevaPestana) { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener noreferrer'); }
        return a;
    }
    function aviso(id, texto, esError) {
        var caja = porId(id);
        if (!caja) return;
        caja.textContent = texto;
        caja.classList.toggle('ay-error', !!esError);
    }

    // ---------- Pantalla «Ayuda urgente» ----------
    function pintarUrgente() {
        var contactos = leerContactos();
        var caja = porId('ay-acciones-contacto');
        var mensaje = construirMensaje(distritoActual());
        caja.textContent = '';
        porId('ay-sin-contacto').hidden = contactos.length > 0;
        porId('ay-vista-mensaje').hidden = contactos.length === 0;
        Pausa.texto('ay-mensaje-vista', mensaje);
        contactos.forEach(function (c) {
            var t = normalizarTelefono(c.telefono);
            var fila = nodo('div', 'ay-contacto');
            fila.appendChild(nodo('p', 'ay-contacto-nombre', c.nombre + ' · ' + c.parentesco));
            var acciones = nodo('div', 'ay-acciones');
            acciones.appendChild(enlace('button button-green ay-grande', 'Avisar por WhatsApp a ' + c.nombre, enlaceWhatsApp(t.internacional, mensaje), true));
            acciones.appendChild(enlace('button button-outline ay-grande', 'Llamar a ' + c.nombre, 'tel:+' + t.internacional));
            fila.appendChild(acciones);
            fila.appendChild(enlace('ay-link', 'Enviar el aviso por SMS a ' + c.nombre, enlaceSms(t.internacional, mensaje)));
            caja.appendChild(fila);
        });
    }

    function guardarContactoRapido(evento) {
        evento.preventDefault();
        var nombre = porId('ay-rapido-nombre').value.trim();
        var tel = normalizarTelefono(porId('ay-rapido-tel').value);
        if (!nombre) { aviso('ay-rapido-msg', 'Escribe el nombre de tu contacto.', true); porId('ay-rapido-nombre').focus(); return; }
        if (!tel.valido) { aviso('ay-rapido-msg', 'Escribe un celular de 9 dígitos que empiece con 9.', true); porId('ay-rapido-tel').focus(); return; }
        var lista = leerContactos();
        lista.unshift({ nombre: nombre, parentesco: 'Contacto de confianza', telefono: tel.nacional });
        if (!guardarContactos(lista)) { aviso('ay-rapido-msg', 'No se pudo guardar en este navegador.', true); return; }
        porId('ay-rapido-nombre').value = '';
        porId('ay-rapido-tel').value = '';
        aviso('ay-rapido-msg', '', false);
        pintarUrgente();
    }

    // ---------- Pantalla «Señales de alarma» ----------
    function construirSenales() {
        var grupos = { atencion: porId('ay-lista-atencion'), grave: porId('ay-lista-grave') };
        SENALES.forEach(function (s) {
            var b = nodo('button', 'ay-senal ay-senal-' + s.nivel);
            b.type = 'button';
            b.setAttribute('aria-pressed', 'false');
            b.setAttribute('data-senal', s.id);
            b.appendChild(nodo('span', 'ay-senal-icono', s.icono)).setAttribute('aria-hidden', 'true');
            b.appendChild(nodo('span', 'ay-senal-texto', s.texto));
            b.appendChild(nodo('span', 'ay-senal-marca', 'Marcada')).setAttribute('aria-hidden', 'true');
            grupos[s.nivel].appendChild(b);
        });
        porId('senales').addEventListener('click', function (e) {
            var b = e.target.closest('.ay-senal');
            if (b) { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); evaluarSenales(); }
            if (e.target.closest('#ay-limpiar')) reiniciarSenales();
        });
    }
    function senalesMarcadas() {
        var ids = [], bs = document.querySelectorAll('.ay-senal[aria-pressed="true"]');
        for (var i = 0; i < bs.length; i++) ids.push(bs[i].getAttribute('data-senal'));
        return ids;
    }
    function evaluarSenales() {
        var nivel = clasificarSenales(senalesMarcadas());
        var caja = porId('ay-senales-resultado');
        caja.className = 'notice ay-resultado ay-resultado-' + nivel;
        caja.textContent = '';
        if (nivel === 'grave') {
            caja.appendChild(nodo('strong', '', 'DEJA DE TRABAJAR AHORA. Puede ser una emergencia.'));
            caja.appendChild(nodo('p', '', 'Busca sombra, no te quedes solo y llama al SAMU 106. Si la persona está inconsciente, no le des líquidos por la boca.'));
            caja.appendChild(enlace('button button-red ay-llamada', '☎ Llamar al SAMU 106', 'tel:106'));
        } else if (nivel === 'atencion') {
            caja.appendChild(nodo('strong', '', 'Detén el esfuerzo y busca un lugar fresco.'));
            caja.appendChild(nodo('p', '', 'Descansa a la sombra y toma agua en sorbos. Si aparece alguna señal roja, llama al 106.'));
        } else {
            caja.appendChild(nodo('span', '', 'Toca las señales que sientes tú o que ves en otra persona.'));
        }
    }
    function reiniciarSenales() {
        var bs = document.querySelectorAll('.ay-senal');
        for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', 'false');
        evaluarSenales();
    }

    // ---------- Pantalla «Mis contactos de confianza» ----------
    function construirParentescos() {
        [1, 2].forEach(function (n) {
            var sel = porId('ay-par' + n);
            PARENTESCOS.forEach(function (p) { var o = nodo('option', '', p); o.value = p; sel.appendChild(o); });
        });
    }
    function cargarContactos() {
        var lista = leerContactos();
        [1, 2].forEach(function (n) {
            var c = lista[n - 1];
            porId('ay-nom' + n).value = c ? c.nombre : '';
            porId('ay-par' + n).value = c ? c.parentesco : PARENTESCOS[0];
            porId('ay-tel' + n).value = c ? c.telefono : '';
        });
        aviso('ay-contactos-msg', '', false);
    }
    function guardarFormContactos(evento) {
        evento.preventDefault();
        var nuevos = [];
        for (var n = 1; n <= 2; n++) {
            var nombre = porId('ay-nom' + n).value.trim();
            var crudo = porId('ay-tel' + n).value.trim();
            if (!nombre && !crudo) continue;
            var tel = normalizarTelefono(crudo);
            if (!nombre) { aviso('ay-contactos-msg', 'Contacto ' + n + ': escribe el nombre.', true); porId('ay-nom' + n).focus(); return; }
            if (!tel.valido) { aviso('ay-contactos-msg', 'Contacto ' + n + ': escribe un celular de 9 dígitos que empiece con 9.', true); porId('ay-tel' + n).focus(); return; }
            nuevos.push({ nombre: nombre, parentesco: porId('ay-par' + n).value, telefono: tel.nacional });
        }
        if (!guardarContactos(nuevos)) { aviso('ay-contactos-msg', 'No se pudo guardar en este navegador.', true); return; }
        cargarContactos();
        aviso('ay-contactos-msg', nuevos.length ? 'Listo. Ya puedes avisar o llamar desde «Ayuda urgente».' : 'No hay contactos guardados.', false);
    }
    function quitarContacto(n) {
        var lista = leerContactos();
        lista.splice(n - 1, 1);
        guardarContactos(lista);
        cargarContactos();
        aviso('ay-contactos-msg', 'Contacto quitado.', false);
    }

    // ---------- Lectura accesible ----------
    function aplicarVisual(v) {
        var h = document.documentElement;
        h.classList.toggle('ay-texto-grande', !!v.grande);
        h.classList.toggle('ay-alto-contraste', !!v.contraste);
    }
    function cargarLectura() {
        var v = leerVisual();
        porId('ay-opt-grande').checked = v.grande;
        porId('ay-opt-contraste').checked = v.contraste;
    }
    function cambiarLectura() {
        var v = { grande: porId('ay-opt-grande').checked, contraste: porId('ay-opt-contraste').checked };
        Pausa.store.guardar(CLAVE_VISUAL, v);
        aplicarVisual(v);
        aviso('ay-lectura-msg', 'Cambio aplicado y guardado.', false);
    }

    // ---------- Teclado y foco ----------
    function vigilarNavegacion() {
        var huboInteraccion = false;
        ['click', 'keydown', 'touchstart'].forEach(function (tipo) {
            document.addEventListener(tipo, function () { huboInteraccion = true; }, true);
        });
        var observador = new MutationObserver(function (registros) {
            registros.forEach(function (r) {
                var pagina = r.target;
                if (!pagina.classList || !pagina.classList.contains('page') || pagina.hidden) return;
                porId('ay-fab').hidden = pagina.id === 'urgente';
                var titulo = pagina.querySelector('h1');
                if (huboInteraccion && titulo) { titulo.setAttribute('tabindex', '-1'); titulo.focus({ preventScroll: true }); }
            });
        });
        observador.observe(document.querySelector('main'), { attributes: true, attributeFilter: ['hidden'], subtree: true });
        document.addEventListener('keydown', function (e) {
            var menu = porId('sidebar');
            if (e.key === 'Escape' && menu.classList.contains('open')) {
                menu.classList.remove('open');
                porId('mobile-menu').setAttribute('aria-expanded', 'false');
                porId('mobile-menu').focus();
            }
        });
    }

    // ---------- Elementos añadidos sin editar los módulos de otros ----------
    function inyectarEnSintomas() {
        var s = porId('sintomas');
        if (!s) return;
        var barra = nodo('div', 'ay-barra-emergencia');
        barra.setAttribute('role', 'group');
        barra.setAttribute('aria-label', 'Servicios de emergencia');
        barra.appendChild(enlace('button button-red ay-llamada', '☎ SAMU 106', 'tel:106'));
        barra.appendChild(enlace('button button-red ay-llamada', '☎ Bomberos 116', 'tel:116'));
        var avisar = nodo('button', 'button button-outline ay-llamada', 'Avisar a mi contacto');
        avisar.type = 'button';
        avisar.setAttribute('data-page', 'urgente');
        barra.appendChild(avisar);
        var encabezado = s.querySelector('.heading');
        encabezado.parentNode.insertBefore(barra, encabezado.nextSibling);
        var nota = nodo('p', 'fineprint ay-aviso-limite', 'Esta orientación es preventiva y no es un diagnóstico ni un tratamiento. ');
        var ver = nodo('button', 'ay-link', 'Ver los límites de la orientación');
        ver.type = 'button';
        ver.setAttribute('data-page', 'limites');
        nota.appendChild(ver);
        s.appendChild(nota);
    }
    function inyectarEnPie() {
        var pie = document.querySelector('footer');
        if (!pie) return;
        var b = nodo('button', 'ay-link', 'Aviso y límites de la orientación');
        b.type = 'button';
        b.setAttribute('data-page', 'limites');
        pie.appendChild(document.createTextNode(' · '));
        pie.appendChild(b);
    }

    function iniciar() {
        aplicarVisual(leerVisual());
        construirParentescos();
        construirSenales();
        inyectarEnSintomas();
        inyectarEnPie();
        porId('ay-sin-contacto').addEventListener('submit', guardarContactoRapido);
        porId('ay-form-contactos').addEventListener('submit', guardarFormContactos);
        porId('ay-quitar1').addEventListener('click', function () { quitarContacto(1); });
        porId('ay-quitar2').addEventListener('click', function () { quitarContacto(2); });
        porId('ay-opt-grande').addEventListener('change', cambiarLectura);
        porId('ay-opt-contraste').addEventListener('change', cambiarLectura);
        vigilarNavegacion();
        Pausa.router.registrar('urgente', pintarUrgente);
        Pausa.router.registrar('senales', reiniciarSenales);
        Pausa.router.registrar('contactos', cargarContactos);
        Pausa.router.registrar('lectura', cargarLectura);
    }

    return {
        iniciar: iniciar,
        normalizarTelefono: normalizarTelefono,
        construirMensaje: construirMensaje,
        enlaceWhatsApp: enlaceWhatsApp,
        enlaceSms: enlaceSms,
        clasificarSenales: clasificarSenales,
        SENALES: SENALES
    };
})();
