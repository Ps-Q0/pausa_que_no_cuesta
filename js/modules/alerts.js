// MÓDULO DE ALERTAS: responsable de recordatorios, historial y su gestión.
// Interpreta comparaciones meteorológicas orientativas; NO determina seguridad laboral ni pausas obligatorias.
// Las alertas aparecen SOLO mientras esta página esté abierta.
Pausa.alertas = {
    activa: null,
    intervalo: null,
    ultimaRevision: '',
    focoAnterior: null,
    audioContexto: null,
    repeticionSonido: null,
    sonidoSilenciado: false,
    // A lo sumo se repite con el modal visible; nunca inicia llamadas externas.
    detenerSonido: function () {
        if (this.repeticionSonido !== null) clearInterval(this.repeticionSonido);
        this.repeticionSonido = null;
    },
    iniciarSonido: function (aviso) {
        this.detenerSonido();
        this.sonidoSilenciado = false;
        var boton = document.getElementById('dialog-mute');
        boton.hidden = !this.configuracion().sonido;
        if (!this.configuracion().sonido) return;
        var self=this;
        function tocar() {
            if (self.activa !== aviso || self.sonidoSilenciado || document.hidden || !self.configuracion().sonido) return;
            self.sonar(aviso.tipo,false).then(function(ok){
                if (self.activa === aviso && !ok) Pausa.texto('dialog-sound-state','El navegador bloqueó el audio; el aviso visual sigue activo.');
            });
        }
        tocar();
        // El sonido se reitera hasta atender/posponer/silenciar el aviso.
        this.repeticionSonido=setInterval(tocar,4500);
    },
    silenciarActual: function () {
        this.sonidoSilenciado=true;
        this.detenerSonido();
        document.getElementById('dialog-mute').hidden=true;
        Pausa.texto('dialog-sound-state','Sonido silenciado para este aviso. La alerta sigue pendiente.');
    },
    cambiosClima: function () { return Pausa.store.leer('clima_cambios',[]); },
    registrarCambioClima: function (cambio) {
        var lista=this.cambiosClima();
        lista.unshift(cambio);
        Pausa.store.guardar('clima_cambios',lista.slice(0,25));
        this.pintarCambiosClima();
        // Una alerta visible tiene prioridad: el cambio queda igualmente registrado.
        if (!this.activa && !document.hidden) {
            this.nueva(this.crear('pronostico','Cambio relevante en el pronóstico',cambio.descripcion,'cambio-'+Date.now()));
        }
    },
    pintarCambiosClima: function () {
        var caja=document.getElementById('weather-changes');
        if (!caja) return;
        caja.replaceChildren();
        var lista=this.cambiosClima();
        if (!lista.length) {
            var p=document.createElement('p');p.textContent='No se han detectado cambios relevantes entre consultas.';caja.appendChild(p);return;
        }
        lista.forEach(function(c){
            var div=document.createElement('div');div.className='weather-change';
            var titulo=document.createElement('strong');titulo.textContent='Pronóstico actualizado';
            var contenido=document.createElement('p');contenido.textContent=c.descripcion;
            var fecha=document.createElement('small');fecha.textContent=new Date(c.fecha).toLocaleString('es-PE',{timeZone:'America/Lima'})+' · '+c.zona;
            div.appendChild(titulo);div.appendChild(contenido);div.appendChild(fecha);caja.appendChild(div);
        });
    },
    configuracion: function () {
        return Pausa.store.leer('alertas_config', {
            agua: true, pausa: true, sombraAviso: true, clima: true, automatico: true,
            aguaLista: false, aguaFecha: '', sombra: '', sombraTipo: '', intervalo: 90, pausaHora: '12:00', sonido: false
        });
    },
    historial: function () { return Pausa.store.leer('alertas_historial', []); },
    guardarRegistro: function (aviso, estado) {
        var lista = this.historial();
        lista.unshift({id: aviso.id, titulo: aviso.titulo, texto: aviso.texto, fecha: new Date().toISOString(), estado: estado});
        Pausa.store.guardar('alertas_historial', lista.slice(0, 60));
    },
    minutos: function (hora) {
        var p = (hora || '00:00').split(':');
        return Number(p[0]) * 60 + Number(p[1]);
    },
    hora: function (min) {
        var h = Math.floor(min / 60);
        var m = min % 60;
        return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
    },
    diaLocal: function (fecha) {
        return fecha.getFullYear() + '-' + String(fecha.getMonth() + 1).padStart(2,'0') + '-' + String(fecha.getDate()).padStart(2,'0');
    },
    crear: function (tipo, titulo, texto, id) {
        return {tipo: tipo, titulo: titulo, texto: texto, id: id};
    },
    // Esta función es pura: recibe perfil, preferencias, hora de Lima y pronóstico.
    // La programación predeterminada se propone automáticamente; no es una pauta médica.
    calcularPrograma: function (perfil, config, ahoraLima, dato, plan) {
        if (!perfil) return [];
        var fecha = ahoraLima.slice(0,10);
        var comienzo = this.minutos(perfil.inicio);
        var fin = this.minutos(perfil.fin);
        if (fin <= comienzo || comienzo < 0 || fin > 1439) return [];
        var eventos = [];
        var self = this;
        function agregar(minuto, tipo, titulo, texto, clave) {
            if (minuto < comienzo || minuto > fin || minuto > 1439) return;
            var h = self.hora(minuto);
            eventos.push({minuto:minuto, aviso:self.crear(tipo,titulo,texto,clave+'-'+fecha+'-'+h)});
        }
        var automatico = config.automatico !== false;
        // Ritmo orientativo de REVISIÓN de agua/sombra, no frecuencia obligatoria de hidratación.
        // Las actividades de esfuerzo alto reciben más oportunidades de revisar sus necesidades.
        var intervalo = automatico ? (perfil.oficio === 'obrero' || perfil.oficio === 'reciclador' ? 60 : 90) : Number(config.intervalo) || 90;
        intervalo = Math.max(30,Math.min(120,intervalo));
        if (config.agua || config.sombraAviso) {
            for (var minuto = comienzo + intervalo; minuto <= fin; minuto += intervalo) {
                var titulo = config.agua && config.sombraAviso ? 'Revisa agua y sombra' : config.agua ? 'Revisa tu hidratación' : 'Busca sombra disponible';
                var texto = config.agua && config.sombraAviso ? 'Comprueba si necesitas beber agua y si puedes protegerte del sol. Adapta las pausas a tu esfuerzo y condiciones.' : config.agua ? 'Revisa si necesitas beber agua y si tienes agua disponible.' : 'Identifica una zona fresca o sombreada cuando sea posible.';
                agregar(minuto,'general',titulo,texto,'regular');
            }
        }
        if (automatico) {
            // Preparación antes de salir: se muestra solo si la página ya está abierta.
            // No se genera un evento fuera de la jornada, por diseño de esta versión.
            if (!(config.aguaLista && config.aguaFecha===fecha) && config.agua) agregar(comienzo,'preparacion','Antes de empezar: prepara agua','Verifica que tengas agua potable accesible antes de iniciar tu jornada.','preparacion');
            // A mitad de la jornada se invita a revisar si se puede descansar;
            // NO determina duración ni momento obligatorio de recuperación.
            if (config.pausa) {
                var puntoMedio = Math.round((comienzo+fin)/120)*60;
                var pausaPropuesta = plan && plan.estado==='listo' && plan.fecha===fecha && plan.franja ?
                    Math.max(comienzo, this.minutos(plan.franja.inicio)-15) : puntoMedio;
                agregar(Math.min(pausaPropuesta,fin),'pausa','Busca una oportunidad de pausa',
                    'Si tu trabajo lo permite, considera una pausa de 10 a 15 minutos como orientación para organizarte, en tu zona o en una sombra cercana. Esa duración NO asegura recuperación ni sustituye pausas apropiadas al esfuerzo y calor. Si tienes síntomas, detén el esfuerzo y busca ayuda.','pausa');
            }
            // Pronóstico horario VIGENTE y correspondiente a la misma zona y fecha.
            var vigente = dato && dato.disponible && !dato.copia && dato.consultado &&
                Date.now()-new Date(dato.consultado).getTime() < 45*60*1000 &&
                Pausa.clima.mismaZona(dato.ubicacion,Pausa.clima.ubicacion());
            if (vigente && plan && plan.estado === 'listo' && plan.fecha === fecha && plan.resumen) {
                var mayor = plan.resumen.mayor;
                if (config.clima && mayor && Number.isFinite(mayor.temperatura)) {
                    // Se informa la temperatura máxima RELATIVA a la propia jornada;
                    // no se la llama emergencia ni se la usa como umbral de seguridad.
                    var minutoAviso = Math.max(comienzo,this.minutos(mayor.hora)-30);
                    agregar(minutoAviso,'pronostico','Se acerca una hora más calurosa',
                        'Para las '+mayor.hora+' se prevén '+mayor.temperatura.toFixed(1)+' °C de temperatura ambiente, la mayor dentro de tu horario. Considera sombra y adaptar el esfuerzo.' +(config.sombra ? ' Tu lugar de sombra guardado: '+config.sombra+'.' : '')+' Pronóstico orientativo, no medición en tu puesto.', 'calor');
                }
                if (config.sombraAviso && plan.resumen.maxUV && plan.resumen.maxUV.uv >= 3) {
                    var uv = plan.resumen.maxUV;
                    agregar(Math.max(comienzo,this.minutos(uv.hora)-30),'uv','Revisa tu protección solar',
                        'Se prevé un índice UV de '+uv.uv.toFixed(1)+' hacia las '+uv.hora+'. Considera sombra y protección solar. Dato estimado, no medición directa.','uv');
                }
            }
        } else {
            var pausa = this.minutos(config.pausaHora);
            if (config.pausa) agregar(pausa,'pausa','Revisa tu pausa','Comprueba si puedes hacer una pausa. Si tienes síntomas, no esperes al recordatorio.','pausa-manual');
        }
        eventos.sort(function(a,b){return a.minuto-b.minuto;});
        // Consolidar eventos del mismo minuto evita apilar ventanas idénticas.
        var resultado=[];
        for (var k=0;k<eventos.length;k++) {
            var actual=eventos[k];
            var anterior=resultado[resultado.length-1];
            if (anterior && anterior.minuto===actual.minuto) {
                anterior.aviso.titulo='Recomendaciones para este momento';
                anterior.aviso.texto+=' '+actual.aviso.texto;
                anterior.aviso.id += '+'+actual.aviso.id;
            } else resultado.push(actual);
        }
        return resultado;
    },
    programados: function (ahora) {
        var perfil=Pausa.perfil.obtener();
        if (!perfil) return [];
        // Todas las comparaciones usan la zona America/Lima, incluso si el navegador
        // tiene un huso horario distinto.
        var ahoraLima=Pausa.plan.horaLima(ahora||new Date());
        var plan=Pausa.plan.crear(perfil,Pausa.clima.datos,ahoraLima);
        return this.calcularPrograma(perfil,this.configuracion(),ahoraLima,Pausa.clima.datos,plan);
    },
    alActualizarClima: function () {
        // El pronóstico cambia el horario futuro sin reemitir IDs ya mostrados.
        this.ultimaRevision='';
        this.pintarSiguientes();
        this.revisar();
    },
    yaEmitido: function (id) {
        var emitidos = Pausa.store.leer('alertas_emitidas', []);
        return emitidos.indexOf(id) >= 0;
    },
    marcarEmitido: function (id) {
        var emitidos = Pausa.store.leer('alertas_emitidas', []);
        if (emitidos.indexOf(id) >= 0) return;
        emitidos.push(id);
        Pausa.store.guardar('alertas_emitidas', emitidos.slice(-200));
    },
    // Web Audio API: tonos generados por código, sin archivos MP3 externos.
    // La API suele exigir una interacción previa; fallar el audio no bloquea el aviso.
    sonar: function (tipo, prueba) {
        var activo = this.configuracion().sonido === true;
        if (!activo && !prueba) return Promise.resolve(false);
        var Fabrica = window.AudioContext || window.webkitAudioContext;
        if (!Fabrica) return Promise.resolve(false);
        try {
            if (!this.audioContexto) this.audioContexto = new Fabrica();
            var ctx = this.audioContexto;
            var self = this;
            return ctx.resume().then(function () {
                if (ctx.state !== 'running') return false;
                var notas = tipo === 'pronostico' || tipo === 'uv' ? [650, 840] : tipo === 'emergencia' ? [780,600,780] : [680];
                var comienzo = ctx.currentTime + 0.025;
                notas.forEach(function (frecuencia, i) {
                    var inicio = comienzo + i * 0.24;
                    var osc = ctx.createOscillator();
                    var volumen = ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(frecuencia,inicio);
                    volumen.gain.setValueAtTime(0.0001,inicio);
                    volumen.gain.exponentialRampToValueAtTime(0.20,inicio+0.025);
                    volumen.gain.exponentialRampToValueAtTime(0.0001,inicio+0.175);
                    osc.connect(volumen); volumen.connect(ctx.destination);
                    osc.start(inicio);osc.stop(inicio+0.18);
                });
                return true;
            }).catch(function(){ return false; });
        } catch(err) { return Promise.resolve(false); }
    },
    // Mantener el foco dentro del diálogo evita navegar accidentalmente por el fondo.
    tecladoModal: function (evento) {
        var capa = document.getElementById('alert-dialog');
        if (capa.hidden) return;
        if (evento.key === 'Escape') {
            // No se cierra automáticamente: una alerta importante exige una acción explícita.
            evento.preventDefault();
            return;
        }
        if (evento.key !== 'Tab') return;
        var elementos = Array.from(capa.querySelectorAll('button:not([hidden]):not(:disabled)'));
        if (!elementos.length) return;
        var primero=elementos[0], ultimo=elementos[elementos.length-1];
        if (!capa.contains(document.activeElement)) {
            evento.preventDefault();
            (evento.shiftKey ? ultimo : primero).focus();
            return;
        }
        if (evento.shiftKey && document.activeElement === primero) { evento.preventDefault(); ultimo.focus(); }
        else if (!evento.shiftKey && document.activeElement === ultimo) { evento.preventDefault(); primero.focus(); }
    },
    nueva: function (aviso) {
        // Si existe un aviso activo, se conserva; no se apilan ventanas.
        if (this.activa) return false;
        this.activa = aviso;
        this.focoAnterior = document.activeElement;
        document.body.classList.add('dialog-open');
        var capa = document.getElementById('alert-dialog');
        capa.classList.remove('is-pronostico','is-emergencia');
        if (aviso.tipo === 'pronostico' || aviso.tipo === 'uv') capa.classList.add('is-pronostico');
        if (aviso.tipo === 'emergencia') capa.classList.add('is-emergencia');
        Pausa.texto('dialog-kind', aviso.tipo === 'emergencia' ? 'ATENCIÓN PRIORITARIA' : aviso.tipo === 'pronostico' || aviso.tipo === 'uv' ? 'PRECAUCIÓN POR EL CLIMA' : 'RECORDATORIO');
        Pausa.texto('dialog-title', aviso.titulo);
        Pausa.texto('dialog-text', aviso.texto);
        document.getElementById('alert-dialog').hidden = false;
        document.getElementById('dialog-ack').focus();
        this.pintarActual();
        var self=this;
        Pausa.texto('dialog-sound-state',this.configuracion().sonido ? 'Sonido habilitado, sujeto a los permisos del navegador.' : 'Aviso silencioso. Puedes activar el sonido en Configurar alertas.');
        this.iniciarSonido(aviso);
        return true;
    },
    revisar: function () {
        if (document.hidden || this.activa) return;
        var fecha = new Date();
        var ahoraLima = Pausa.plan.horaLima(fecha);
        var instante = ahoraLima.slice(0,16);
        if (instante === this.ultimaRevision) return;
        this.ultimaRevision = instante;
        var minuto = this.minutos(ahoraLima.slice(11,16));
        // Primero atender un aviso pospuesto que ya venció, para que no quede oculto
        // detrás de un recordatorio ordinario que coincide en el mismo minuto.
        var pospuesto = Pausa.store.leer('alertas_pospuesto', null);
        if (pospuesto && new Date(pospuesto.cuando).getTime() <= fecha.getTime()) {
            Pausa.store.guardar('alertas_pospuesto', null);
            if (pospuesto.dia === ahoraLima.slice(0,10)) {
                this.nueva(pospuesto.aviso);
                this.pintarSiguientes();
                return;
            }
        }
        var pendientes = this.programados(fecha);
        for (var i=0; i<pendientes.length; i++) {
            var evento = pendientes[i];
            // Tolerancia de 1 minuto: si se reabre la web tarde, no emite recordatorios antiguos.
            if (evento.minuto <= minuto && evento.minuto >= minuto-1 && !this.yaEmitido(evento.aviso.id)) {
                if (this.nueva(evento.aviso)) { this.marcarEmitido(evento.aviso.id); break; }
            }
        }
        this.pintarSiguientes();
    },
    cerrar: function () {
        this.detenerSonido();
        this.activa = null;
        document.getElementById('alert-dialog').hidden = true;
        document.body.classList.remove('dialog-open');
        this.pintarActual();
        this.pintarSiguientes();
        if (this.focoAnterior && this.focoAnterior.isConnected && typeof this.focoAnterior.focus === 'function') this.focoAnterior.focus();
        this.focoAnterior = null;
        // Conservar la pantalla donde estaba el trabajador antes de la alerta.
        // El Centro de alertas sigue siendo accesible desde el menú.
    },
    entendido: function () {
        if (!this.activa) return;
        this.guardarRegistro(this.activa, 'Atendida');
        this.cerrar();
        Pausa.texto('alert-feedback','Aviso marcado como atendido.');
    },
    posponer: function () {
        if (!this.activa || this.activa.tipo === 'emergencia') return;
        var momento = new Date(Date.now()+15*60*1000);
        Pausa.store.guardar('alertas_pospuesto', {aviso: this.activa, cuando: momento.toISOString(), dia: Pausa.plan.horaLima(momento).slice(0,10)});
        this.guardarRegistro(this.activa, 'Pospuesta 15 minutos');
        this.cerrar();
        Pausa.texto('alert-feedback','Recordatorio pospuesto 15 minutos, mientras la página permanezca abierta.');
    },
    pintarActual: function () {
        var box = document.getElementById('current-alert');
        box.replaceChildren();
        if (!this.activa) {
            var p = document.createElement('p'); p.textContent='No hay alertas pendientes.'; box.appendChild(p);
        } else {
            var h = document.createElement('h3'); h.textContent=this.activa.titulo;
            var p2 = document.createElement('p'); p2.textContent=this.activa.texto;
            box.appendChild(h); box.appendChild(p2);
        }
        document.getElementById('alert-actions').hidden = !this.activa;
        document.getElementById('snooze-alert').hidden = !!this.activa && this.activa.tipo === 'emergencia';
        document.getElementById('dialog-snooze').hidden = !!this.activa && this.activa.tipo === 'emergencia';
    },
    pintarSiguientes: function () {
        var ahora = new Date();
        var minuto = this.minutos(Pausa.plan.horaLima(ahora).slice(11,16));
        var items = this.programados(ahora).filter(function (a) { return a.minuto > minuto; });
        var caja = document.getElementById('upcoming-alerts');
        caja.replaceChildren();
        var uno = items[0];
        var msj = uno ? ('Próximo: ' + this.hora(uno.minuto) + ' · ' + uno.aviso.titulo + '.') : 'No quedan recordatorios programados para hoy. Comprueba tu horario y configuración.';
        var perfil=Pausa.perfil.obtener();
        if (perfil && this.configuracion().automatico !== false) msj += ' Modo automático activo.';
        Pausa.texto('auto-alert-status', perfil ? (this.configuracion().automatico !== false ? 'Avisos propuestos automáticamente según tu oficio y jornada. Las alertas basadas en pronóstico requieren datos vigentes.' : 'Modo manual seleccionado.') : 'Guarda tu perfil para activar los avisos automáticos.');
        var p = document.createElement('p'); p.textContent = msj; caja.appendChild(p);
        Pausa.texto('next-reminder', msj);
    },
    pintarHistorial: function () {
        var lista = this.historial();
        for (var destino of ['short-history','full-history']) {
            var caja = document.getElementById(destino);
            caja.replaceChildren();
            var limite = destino === 'short-history' ? 5 : lista.length;
            if (lista.length === 0) { var p = document.createElement('p'); p.textContent = 'Todavía no hay actividad registrada.'; caja.appendChild(p); }
            for (var i=0; i<Math.min(limite,lista.length); i++) {
                var item=lista[i];
                var bloque = document.createElement('div'); bloque.className='history-item';
                var titulo=document.createElement('strong'); titulo.textContent=item.titulo;
                var fecha=document.createElement('small'); fecha.textContent=(new Date(item.fecha)).toLocaleString('es-PE')+' · '+item.estado;
                var detalle=document.createElement('p'); detalle.textContent=item.texto;
                bloque.appendChild(titulo);bloque.appendChild(fecha);bloque.appendChild(detalle);caja.appendChild(bloque);
            }
        }
    },
    mostrarConfig: function () {
        var c = this.configuracion();
        var f = document.getElementById('alert-settings-form');
        f.elements.automatico.checked = c.automatico !== false;
        f.elements.agua.checked = c.agua;
        f.elements.pausa.checked = c.pausa;
        f.elements.sombraAviso.checked = c.sombraAviso;
        f.elements.clima.checked = c.clima;
        f.elements.sonido.checked = c.sonido === true;
        f.elements.intervalo.value = String(c.intervalo);
        f.elements.pausaHora.value = c.pausaHora;
    },
    mostrarSombra: function () {
        var c=this.configuracion();
        var f=document.getElementById('shade-form');
        f.elements.sombraTipo.value=c.sombraTipo || '';
        f.elements.sombra.value=c.sombra || '';
        var tipos={arbol:'Árbol o parque',toldo:'Toldo o techo',local:'Local o espacio cubierto',otra:'Otro lugar'};
        Pausa.texto('shade-saved',c.sombra ? (tipos[c.sombraTipo] || 'Lugar guardado') + ': ' + c.sombra : 'Todavía no has guardado ningún lugar de sombra.');
    },
    reiniciarProgramacion: function () {
        this.detenerSonido();
        this.activa = null;
        document.getElementById('alert-dialog').hidden = true;
        document.body.classList.remove('dialog-open');
        this.ultimaRevision='';
        this.pintarActual();this.pintarSiguientes();this.pintarHistorial();
    },
    iniciar: function () {
        var self=this;
        this.mostrarConfig();
        document.addEventListener('keydown',function(evento){ self.tecladoModal(evento); });
        var f=document.getElementById('alert-settings-form');
        f.addEventListener('submit', function(e) {
            e.preventDefault();
            var c = {
                automatico: f.elements.automatico.checked,
                agua: f.elements.agua.checked,
                pausa: f.elements.pausa.checked,
                sombraAviso: f.elements.sombraAviso.checked,
                clima: f.elements.clima.checked,
                // Se mantienen los datos de preparación aunque se cambien las alertas.
                aguaLista: self.configuracion().aguaLista,
                aguaFecha: self.configuracion().aguaFecha,
                sonido: f.elements.sonido.checked,
                sombra: self.configuracion().sombra,
                sombraTipo: self.configuracion().sombraTipo,
                intervalo: Number(f.elements.intervalo.value),
                pausaHora: f.elements.pausaHora.value
            };
            Pausa.store.guardar('alertas_config', c);
            // Reiniciar solo el horario del minuto actual; datos anteriores permanecen en historial.
            self.ultimaRevision='';
            Pausa.texto('settings-message','Configuración guardada. Los avisos se mostrarán con esta página abierta.');
            self.pintarSiguientes();
            Pausa.plan.actualizar();
            self.revisar();
            Pausa.router.ir('plan');
        });
        // Guardar sombra sin pasar por la configuración de alarmas ni tocar el agua.
        var formularioSombra=document.getElementById('shade-form');
        formularioSombra.addEventListener('submit',function(evento){
            evento.preventDefault();
            var tipo=formularioSombra.elements.sombraTipo.value;
            var lugar=formularioSombra.elements.sombra.value.trim();
            if (!tipo || !lugar) {
                Pausa.texto('shade-feedback','Selecciona el tipo e indica cómo reconocer el lugar.');
                return;
            }
            var c=self.configuracion();
            c.sombraTipo=tipo;
            c.sombra=lugar;
            if (!Pausa.store.guardar('alertas_config',c)) {
                Pausa.texto('shade-feedback','No fue posible guardar el lugar en este navegador.');
                return;
            }
            self.mostrarSombra();
            Pausa.texto('shade-feedback','Lugar de sombra guardado correctamente.');
            Pausa.plan.actualizar();
            self.pintarSiguientes();
            Pausa.router.ir('plan');
        });
        Pausa.router.registrar('sombra',function(){self.mostrarSombra();});
        // Una acción desde el plan, sin obligar a abrir formularios largos.
        var aguaRapida=document.getElementById('plan-water-ready');
        if (aguaRapida) aguaRapida.addEventListener('change',function(){
            var c=self.configuracion();
            c.aguaLista=aguaRapida.checked;
            var planActual=Pausa.plan.crear(Pausa.perfil.obtener(),Pausa.clima.datos,Pausa.plan.horaLima(new Date()));
            c.aguaFecha=aguaRapida.checked ? (planActual.fecha || Pausa.plan.horaLima(new Date()).slice(0,10)) : '';
            Pausa.store.guardar('alertas_config',c);
            self.mostrarConfig();
            Pausa.plan.actualizar();
            self.pintarSiguientes();
        });
        document.getElementById('dialog-mute').addEventListener('click',function(){self.silenciarActual()});
        document.getElementById('test-sound').addEventListener('click',function(){
            self.sonar('general',true).then(function(ok){ Pausa.texto('sound-message',ok ? 'Sonido de prueba reproducido. Para oírlo en los avisos, activa la casilla y guarda.' : 'No fue posible reproducir sonido. Verifica el volumen y permisos del navegador.'); });
        });
        document.getElementById('test-alert').addEventListener('click', function () {
            if (!self.nueva(self.crear('prueba', 'Aviso de prueba: hidratación', 'Este es un recordatorio simulado para comprobar cómo funciona la aplicación.', 'test-'+Date.now()))) {
                Pausa.texto('alert-feedback','Ya existe un aviso pendiente. Atiéndelo antes de crear otro.');
            }
        });
        for (var id of ['dialog-ack','acknowledge-alert']) document.getElementById(id).addEventListener('click',function(){self.entendido()});
        for (var id2 of ['dialog-snooze','snooze-alert']) document.getElementById(id2).addEventListener('click',function(){self.posponer()});
        document.getElementById('clear-history').addEventListener('click', function(){
            if (confirm('¿Borrar el historial local de avisos?')) {Pausa.store.guardar('alertas_historial',[]);self.pintarHistorial();}
        });
        Pausa.router.registrar('configuracion',function(){self.mostrarConfig()});
        Pausa.router.registrar('alertas',function(){self.pintarActual();self.pintarSiguientes();self.pintarHistorial()});
        Pausa.router.registrar('historial',function(){self.pintarHistorial();self.pintarCambiosClima();Pausa.clima.mostrarEstado()});
        this.reiniciarProgramacion();
        this.intervalo=setInterval(function(){self.revisar()},15000);
        document.addEventListener('visibilitychange',function(){if(!document.hidden){self.ultimaRevision='';self.revisar();if(self.activa && !self.sonidoSilenciado && self.configuracion().sonido) self.sonar(self.activa.tipo,false);}});
        this.revisar();
    }
};
