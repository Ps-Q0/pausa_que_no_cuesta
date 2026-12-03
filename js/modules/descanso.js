// MÓDULO PROPIO: mapa de lugares de descanso (el usuario marca dónde puede parar a descansar).
// Cuidado con las APIs:
//  - Leaflet va incluido en lib/leaflet/ (no depende de un CDN ni de claves).
//  - Único servicio externo: las imágenes del mapa base (OpenStreetMap o Esri, sin clave, con atribución; la persona elige).
//  - La ubicación del dispositivo se pide SOLO al pulsar un botón y no se guarda ni se envía a ningún servidor.
//  - Los lugares se guardan solo en este navegador (Pausa.store). No se usa geocodificación ni otras APIs.
// Los códigos de historias de usuario están únicamente en docs/MODULO_MAPA_DESCANSO.md.
Pausa.descanso = (function () {
    'use strict';

    var CLAVE = 'descanso_lugares';
    var MAXIMO = 50;
    var CENTRO_LIMA = [-12.0464, -77.0428];
    // Mapas base sin clave. Cada servicio tiene sus reglas y pueden cambiar (OpenStreetMap exige un "Referer" válido y
    // devuelve 403 en archivos locales; CARTO ahora pide clave). Por eso hay varias opciones y la persona elige.
    // Para añadir otra, agrega un objeto a esta lista. La opción elegida se recuerda en este navegador.
    var FONDOS = [
        { id: 'osm', nombre: 'Calles (OpenStreetMap)', url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png', max: 19, sub: 'abc',
          atrib: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>' },
        { id: 'esri', nombre: 'Calles (Esri)', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', max: 19, sub: 'abc',
          atrib: 'Tiles © <a href="https://www.esri.com" target="_blank" rel="noopener noreferrer">Esri</a>' },
        { id: 'sat', nombre: 'Satélite (Esri)', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', max: 18, sub: 'abc',
          atrib: 'Tiles © <a href="https://www.esri.com" target="_blank" rel="noopener noreferrer">Esri</a>, Maxar, Earthstar Geographics' }
    ];
    var CLAVE_FONDO = 'descanso_fondo';
    var TIPOS = {
        sombra: { nombre: 'Sombra', icono: '🌳' },
        agua: { nombre: 'Agua', icono: '💧' },
        bano: { nombre: 'Baño', icono: '🚻' },
        otro: { nombre: 'Otro', icono: '📍' }
    };

    var mapa = null, capaLugares = null, marcadores = {}, borrador = null, capaUbic = null;
    var modoMarcar = false, editandoId = null, ubicacion = null, fallosTeselas = 0, hayTeselas = false;

    // ---------- Funciones puras (se prueban sin navegador) ----------
    function distanciaMetros(a, b) {
        var R = 6371000, rad = Math.PI / 180;
        var dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
        var h = Math.pow(Math.sin(dLat / 2), 2) + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.pow(Math.sin(dLng / 2), 2);
        return 2 * R * Math.asin(Math.sqrt(h));
    }
    function formatoDistancia(m) {
        if (m < 1000) return 'a ' + Math.max(10, Math.round(m / 10) * 10) + ' m';
        return 'a ' + (m / 1000).toFixed(1).replace('.', ',') + ' km';
    }
    function limpiarLugar(d) {
        var tipo = TIPOS[d.tipo] ? d.tipo : 'otro';
        var nombre = String(d.nombre || '').trim().slice(0, 40) || TIPOS[tipo].nombre;
        var lat = Number(d.lat), lng = Number(d.lng);
        if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
        return { nombre: nombre, tipo: tipo, nota: String(d.nota || '').trim().slice(0, 120), lat: Math.round(lat * 1e5) / 1e5, lng: Math.round(lng * 1e5) / 1e5 };
    }
    function masCercano(lugares, punto) {
        var mejor = null, md = Infinity;
        lugares.forEach(function (l) { var d = distanciaMetros(punto, l); if (d < md) { md = d; mejor = l; } });
        return mejor ? { lugar: mejor, metros: md } : null;
    }

    // ---------- Datos ----------
    function leer() {
        var l = Pausa.store.leer(CLAVE, []);
        if (!Array.isArray(l)) return [];
        return l.map(function (x) { var c = limpiarLugar(x || {}); if (c) { c.id = String(x.id || ''); c.creado = x.creado || 0; } return c; })
                .filter(function (x) { return x && x.id; });
    }
    function guardar(lista) { return Pausa.store.guardar(CLAVE, lista); }

    // ---------- DOM ----------
    function porId(id) { return document.getElementById(id); }
    function nodo(tag, clase, texto) { var n = document.createElement(tag); if (clase) n.className = clase; if (texto) n.textContent = texto; return n; }
    function decir(texto, error) { var e = porId('ds-estado'); e.textContent = texto; e.classList.toggle('ay-error', !!error); }
    function hayLeaflet() { return typeof L !== 'undefined' && L && L.map; }

    // ---------- Mapa ----------
    function crearMapa() {
        if (mapa || !hayLeaflet()) return;
        mapa = L.map('ds-mapa', { center: CENTRO_LIMA, zoom: 12, minZoom: 5, zoomControl: true });
        var capas = {}, guardado = Pausa.store.leer(CLAVE_FONDO, '');
        // En archivo local OpenStreetMap bloquea; se empieza por Esri. Con http(s) se empieza por OpenStreetMap.
        var inicial = FONDOS.filter(function (f) { return f.id === guardado; })[0] || (location.protocol === 'file:' ? FONDOS[1] : FONDOS[0]);
        FONDOS.forEach(function (f) { capas[f.nombre] = L.tileLayer(f.url, { maxZoom: f.max, attribution: f.atrib }); });
        var capa = capas[inicial.nombre].addTo(mapa);
        L.control.layers(capas, null, { position: 'topright', collapsed: true }).addTo(mapa);
        mapa.on('baselayerchange', function (e) {
            var f = FONDOS.filter(function (x) { return x.nombre === e.name; })[0];
            if (f) Pausa.store.guardar(CLAVE_FONDO, f.id);
            hayTeselas = false; fallosTeselas = 0; capaActual(e.layer);
        });
        capaActual(capa);
        function capaActual(c) {
            c.off('tileload'); c.off('tileerror');
            c.on('tileload', function () { hayTeselas = true; porId('ds-aviso-mapa').hidden = true; });
            c.on('tileerror', function () { fallosTeselas++; if (!hayTeselas && fallosTeselas >= 3) porId('ds-aviso-mapa').hidden = false; });
        }
        capaLugares = L.layerGroup().addTo(mapa);
        mapa.on('click', function (e) { if (modoMarcar) { ponerBorrador(e.latlng.lat, e.latlng.lng); } });
        pintarMarcadores();
        var l = leer();
        if (l.length) mapa.fitBounds(L.latLngBounds(l.map(function (x) { return [x.lat, x.lng]; })).pad(0.3), { maxZoom: 16 });
    }
    function iconoLugar(tipo) {
        return L.divIcon({ className: 'ds-pin ds-pin-' + tipo, html: '<span aria-hidden="true">' + TIPOS[tipo].icono + '</span>', iconSize: [40, 40], iconAnchor: [20, 20], popupAnchor: [0, -20] });
    }
    function contenidoPopup(l) {
        var d = nodo('div', 'ds-popup');
        d.appendChild(nodo('strong', '', TIPOS[l.tipo].icono + ' ' + l.nombre));
        d.appendChild(nodo('div', '', TIPOS[l.tipo].nombre));
        if (l.nota) d.appendChild(nodo('div', '', l.nota));
        var b = nodo('button', 'ds-popup-btn', 'Editar'); b.type = 'button';
        b.addEventListener('click', function () { abrirEdicion(l.id); });
        d.appendChild(b);
        return d;
    }
    function pintarMarcadores() {
        if (!mapa) return;
        capaLugares.clearLayers(); marcadores = {};
        leer().forEach(function (l) {
            var m = L.marker([l.lat, l.lng], { icon: iconoLugar(l.tipo), title: TIPOS[l.tipo].nombre + ': ' + l.nombre, keyboard: true });
            m.bindPopup(contenidoPopup(l));
            m.addTo(capaLugares); marcadores[l.id] = m;
        });
    }

    // ---------- Marcar y editar ----------
    function activarModo(si) {
        modoMarcar = !!si;
        var b = porId('ds-modo');
        b.setAttribute('aria-pressed', String(modoMarcar));
        b.textContent = modoMarcar ? '✓ Toca el mapa para dejar la marca' : '📍 Marcar un lugar tocando el mapa';
        porId('ds-mapa').classList.toggle('ds-marcando', modoMarcar);
        if (modoMarcar) decir('Toca en el mapa el lugar donde puedes descansar.');
    }
    function ponerBorrador(lat, lng) {
        if (leer().length >= MAXIMO && !editandoId) { decir('Llegaste al máximo de ' + MAXIMO + ' lugares. Quita alguno para agregar otro.', true); return; }
        editandoId = null;
        if (borrador && borrador.marca && mapa) mapa.removeLayer(borrador.marca);
        borrador = { lat: lat, lng: lng };
        if (mapa) {
            borrador.marca = L.marker([lat, lng], { draggable: true, title: 'Marca nueva: arrástrala para ajustar' }).addTo(mapa);
            borrador.marca.on('dragend', function () { var p = borrador.marca.getLatLng(); borrador.lat = p.lat; borrador.lng = p.lng; });
            mapa.panTo([lat, lng]);
        }
        mostrarFormulario('Nuevo lugar de descanso', { nombre: '', tipo: 'sombra', nota: '' });
        activarModo(false);
        decir('Marca puesta. Elige el tipo, ponle un nombre y guarda.');
    }
    function mostrarFormulario(titulo, v) {
        porId('ds-form-titulo').textContent = titulo;
        porId('ds-nombre').value = v.nombre; porId('ds-tipo').value = v.tipo; porId('ds-nota').value = v.nota;
        aviso('');
        var f = porId('ds-form'); f.hidden = false;
        f.scrollIntoView({ block: 'nearest' });
        porId('ds-nombre').focus();
    }
    function aviso(t) { var e = porId('ds-form-msg'); e.textContent = t; }
    function cerrarFormulario() {
        porId('ds-form').hidden = true;
        if (borrador && borrador.marca && mapa) mapa.removeLayer(borrador.marca);
        borrador = null; editandoId = null;
    }
    function abrirEdicion(id) {
        var l = leer().filter(function (x) { return x.id === id; })[0];
        if (!l) return;
        if (borrador && borrador.marca && mapa) mapa.removeLayer(borrador.marca);
        borrador = null; editandoId = id;
        if (mapa) mapa.closePopup();
        mostrarFormulario('Editar lugar de descanso', l);
    }
    function guardarFormulario(e) {
        e.preventDefault();
        var datos = { nombre: porId('ds-nombre').value, tipo: porId('ds-tipo').value, nota: porId('ds-nota').value };
        var lista = leer();
        if (editandoId) {
            lista = lista.map(function (l) { if (l.id !== editandoId) return l; var c = limpiarLugar({ nombre: datos.nombre, tipo: datos.tipo, nota: datos.nota, lat: l.lat, lng: l.lng }); c.id = l.id; c.creado = l.creado; return c; });
        } else if (borrador) {
            var c = limpiarLugar({ nombre: datos.nombre, tipo: datos.tipo, nota: datos.nota, lat: borrador.lat, lng: borrador.lng });
            if (!c) { aviso('No se pudo leer la posición. Marca de nuevo.'); return; }
            c.id = 'l' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36); c.creado = Date.now();
            lista.push(c);
        } else { return; }
        if (!guardar(lista)) { aviso('No se pudo guardar en este navegador.'); return; }
        var editado = !!editandoId;
        cerrarFormulario();
        pintarMarcadores(); pintarLista();
        decir(editado ? 'Cambios guardados.' : 'Lugar guardado. Ya aparece en tu lista y en el mapa.');
    }
    function quitar(id) {
        guardar(leer().filter(function (l) { return l.id !== id; }));
        if (editandoId === id) cerrarFormulario();
        pintarMarcadores(); pintarLista(); decir('Lugar quitado.');
    }

    // ---------- Ubicación (solo si la persona lo pide) ----------
    function pedirUbicacion(paraMarcar) {
        if (!navigator.geolocation) { decir('Este dispositivo no permite obtener la ubicación. Puedes marcar tocando el mapa.', true); return; }
        decir('Buscando tu ubicación…');
        navigator.geolocation.getCurrentPosition(function (p) {
            ubicacion = { lat: p.coords.latitude, lng: p.coords.longitude };
            if (mapa) {
                if (capaUbic) mapa.removeLayer(capaUbic);
                capaUbic = L.circleMarker([ubicacion.lat, ubicacion.lng], { radius: 9, color: '#fff', weight: 3, fillColor: '#167DAB', fillOpacity: 1 }).addTo(mapa).bindTooltip('Tú estás aquí');
                mapa.setView([ubicacion.lat, ubicacion.lng], Math.max(mapa.getZoom(), 16));
            }
            pintarLista();
            if (paraMarcar) ponerBorrador(ubicacion.lat, ubicacion.lng); else decir('Ubicación encontrada.');
        }, function (err) {
            var m = err && err.code === 1 ? 'No diste permiso de ubicación. Puedes marcar tocando el mapa.' : 'No se pudo obtener la ubicación. Puedes marcar tocando el mapa.';
            decir(m, true);
        }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 });
    }

    // ---------- Lista ----------
    function pintarLista() {
        var ul = porId('ds-lista'), lugares = leer();
        ul.textContent = '';
        porId('ds-vacio').hidden = lugares.length > 0;
        var cercano = ubicacion ? masCercano(lugares, ubicacion) : null;
        porId('ds-cercano').textContent = cercano ? 'El más cercano a ti: ' + cercano.lugar.nombre + ', ' + formatoDistancia(cercano.metros) + '.' : '';
        lugares.sort(function (a, b) {
            if (ubicacion) return distanciaMetros(ubicacion, a) - distanciaMetros(ubicacion, b);
            return b.creado - a.creado;
        });
        lugares.forEach(function (l) {
            var li = nodo('li', 'ds-item');
            var t = nodo('div', 'ds-item-texto');
            var linea = nodo('strong', '', TIPOS[l.tipo].icono + ' ' + l.nombre);
            t.appendChild(linea);
            var det = TIPOS[l.tipo].nombre + (ubicacion ? ' · ' + formatoDistancia(distanciaMetros(ubicacion, l)) : '');
            if (cercano && cercano.lugar.id === l.id) det += ' · Más cercano';
            t.appendChild(nodo('div', 'fineprint', det));
            if (l.nota) t.appendChild(nodo('div', 'fineprint', l.nota));
            li.appendChild(t);
            var ac = nodo('div', 'ds-item-acciones');
            if (mapa) {
                var ver = nodo('button', 'button button-outline', 'Ver en el mapa'); ver.type = 'button';
                ver.addEventListener('click', function () { mapa.setView([l.lat, l.lng], 17); if (marcadores[l.id]) marcadores[l.id].openPopup(); porId('ds-mapa').scrollIntoView({ block: 'nearest' }); });
                ac.appendChild(ver);
            }
            var ed = nodo('button', 'button button-outline', 'Editar'); ed.type = 'button';
            ed.addEventListener('click', function () { abrirEdicion(l.id); });
            ac.appendChild(ed);
            var q = nodo('button', 'button button-outline ds-quitar', 'Quitar'); q.type = 'button';
            q.addEventListener('click', function () {
                if (q.getAttribute('data-seguro') === '1') { quitar(l.id); return; }
                q.setAttribute('data-seguro', '1'); q.textContent = '¿Seguro? Toca de nuevo';
                setTimeout(function () { q.removeAttribute('data-seguro'); q.textContent = 'Quitar'; }, 4000);
            });
            ac.appendChild(q);
            li.appendChild(ac);
            ul.appendChild(li);
        });
    }

    function alMostrar() {
        if (hayLeaflet()) {
            crearMapa();
            setTimeout(function () { mapa.invalidateSize(); }, 50);
        } else {
            porId('ds-sin-leaflet').hidden = false; porId('ds-mapa').hidden = true;
            var tip = document.querySelector('.ds-ayuda-mapa'); if (tip) tip.hidden = true;
            porId('ds-modo').disabled = true; porId('ds-centro').disabled = true;
        }
        pintarLista();
    }

    function iniciar() {
        porId('ds-modo').addEventListener('click', function () { activarModo(!modoMarcar); });
        porId('ds-centro').addEventListener('click', function () { if (mapa) { var c = mapa.getCenter(); ponerBorrador(c.lat, c.lng); } });
        porId('ds-ubic').addEventListener('click', function () { pedirUbicacion(false); });
        porId('ds-aqui').addEventListener('click', function () { pedirUbicacion(true); });
        porId('ds-form').addEventListener('submit', guardarFormulario);
        porId('ds-cancelar').addEventListener('click', function () { cerrarFormulario(); decir('Marca cancelada.'); });
        Pausa.router.registrar('mapa', alMostrar);
    }

    return { iniciar: iniciar, distanciaMetros: distanciaMetros, formatoDistancia: formatoDistancia, limpiarLugar: limpiarLugar, masCercano: masCercano, TIPOS: TIPOS };
})();
