// ETAPA 1 - Datos meteorológicos reales de Open-Meteo (NO de SENAMHI).
// Solo informa condiciones estimadas y pronóstico, NO prescribe descansos obligatorios.
// Al actualizar el pronóstico, avisa al programador de recordatorios preventivos.
Pausa.clima = {
    datos: null,
    ultimaConsulta: 0,
    consultando: false,
    periodo: 20 * 60 * 1000,
    repetidor: null,
    animacionGrafico: null,

    // Coordenadas aproximadas. No se consulta la ubicación precisa del dispositivo.
    zonas: {
        'lima': [-12.0464,-77.0428,'Lima centro'],
        'lima centro': [-12.0464,-77.0428,'Lima centro'],
        'cercado de lima': [-12.0464,-77.0428,'Cercado de Lima'],
        'chorrillos': [-12.1720,-77.0246,'Chorrillos'],
        'surco': [-12.1359,-76.9912,'Santiago de Surco'],
        'santiago de surco': [-12.1359,-76.9912,'Santiago de Surco'],
        'comas': [-11.9328,-77.0406,'Comas'],
        'magdalena': [-12.0920,-77.0670,'Magdalena del Mar'],
        'magdalena del mar': [-12.0920,-77.0670,'Magdalena del Mar'],
        'san isidro': [-12.0977,-77.0365,'San Isidro'],
        'miraflores': [-12.1211,-77.0297,'Miraflores'],
        'barranco': [-12.1444,-77.0208,'Barranco'],
        'san miguel': [-12.0775,-77.0932,'San Miguel'],
        'san borja': [-12.1014,-76.9981,'San Borja'],
        'la molina': [-12.0826,-76.9289,'La Molina'],
        'san juan de lurigancho': [-11.9829,-77.0088,'San Juan de Lurigancho'],
        'san juan de miraflores': [-12.1638,-76.9655,'San Juan de Miraflores'],
        'villa el salvador': [-12.2133,-76.9372,'Villa El Salvador'],
        'villa maria del triunfo': [-12.1621,-76.9438,'Villa María del Triunfo'],
        'ate': [-12.0256,-76.9213,'Ate'],
        'santa anita': [-12.0454,-76.9718,'Santa Anita'],
        'la victoria': [-12.0651,-77.0213,'La Victoria'],
        'lince': [-12.0825,-77.0315,'Lince'],
        'jesus maria': [-12.0758,-77.0498,'Jesús María'],
        'pueblo libre': [-12.0767,-77.0648,'Pueblo Libre'],
        'breña': [-12.0584,-77.0510,'Breña'],
        'brena': [-12.0584,-77.0510,'Breña'],
        'rimac': [-12.0256,-77.0272,'Rímac'],
        'los olivos': [-11.9566,-77.0714,'Los Olivos'],
        'independencia': [-11.9909,-77.0451,'Independencia'],
        'san martin de porres': [-12.0025,-77.0838,'San Martín de Porres'],
        'callao': [-12.0566,-77.1181,'Callao']
    },
    normalizar: function (s) {
        return String(s || '').trim().toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    },
    ubicacion: function () {
        var perfil = Pausa.perfil.obtener();
        var texto = perfil && perfil.distrito ? perfil.distrito : 'Lima';
        var clave = this.normalizar(texto);
        var zona = this.zonas[clave];
        if (!zona) return { lat: -12.0464, lon: -77.0428, nombre: 'Lima centro', aproximada: true, pedido: texto };
        return { lat: zona[0], lon: zona[1], nombre: zona[2], aproximada: false };
    },
    mismaZona: function (a, b) {
        return a && b && a.lat === b.lat && a.lon === b.lon;
    },
    // Comparación entre consultas exitosas del MISMO distrito.
    // Umbrales de interfaz (no protocolos médicos): >=2 °C en una hora futura,
    // o cambio de >=2 h en la hora del máximo de la jornada.
    compararPronosticos: function (anterior, nuevo) {
        if (!anterior || !nuevo || !anterior.disponible || anterior.copia ||
            !this.mismaZona(anterior.ubicacion,nuevo.ubicacion) || !anterior.horario || !nuevo.horario) return null;
        var ahoraLima=Pausa.plan.horaLima(new Date());
        var hoy=ahoraLima.slice(0,10);
        var horaActual=ahoraLima.slice(11,16);
        var perfil=Pausa.perfil.obtener();
        if (!perfil || !perfil.inicio || !perfil.fin) return null;
        var antes=anterior.horario;
        var despues=nuevo.horario;
        var mapa={};
        for (var i=0;i<antes.time.length;i++) {
            if (antes.time[i].slice(0,10)===hoy) mapa[antes.time[i]]=antes.temperature_2m[i];
        }
        var variacion=0, horaVariacion='', previa=0, actual=0;
        var maxAntes=null, maxNuevo=null;
        for (var j=0;j<despues.time.length;j++) {
            var fechaHora=despues.time[j];
            var hora=fechaHora.slice(11,16);
            if (fechaHora.slice(0,10)!==hoy || hora<horaActual || hora<perfil.inicio || hora>perfil.fin) continue;
            var temp=despues.temperature_2m[j], vieja=mapa[fechaHora];
            if (!Number.isFinite(temp) || !Number.isFinite(vieja)) continue;
            if (!maxAntes || vieja>maxAntes.temp) maxAntes={hora:hora,temp:vieja};
            if (!maxNuevo || temp>maxNuevo.temp) maxNuevo={hora:hora,temp:temp};
            if (Math.abs(temp-vieja)>Math.abs(variacion)) {
                variacion=temp-vieja; horaVariacion=hora; previa=vieja;actual=temp;
            }
        }
        var cambios=[];
        if (Math.abs(variacion)>=2) {
            cambios.push('Para las '+horaVariacion+', la temperatura prevista cambió de '+previa.toFixed(1)+' °C a '+actual.toFixed(1)+' °C.');
        }
        if (maxAntes && maxNuevo) {
            var horaMin=function(s){return Number(s.slice(0,2))*60+Number(s.slice(3,5))};
            if (Math.abs(horaMin(maxNuevo.hora)-horaMin(maxAntes.hora))>=120)
                cambios.push('La hora de mayor temperatura prevista durante el resto de tu jornada pasó de '+maxAntes.hora+' a '+maxNuevo.hora+'.');
        }
        return cambios.length ? {fecha:new Date().toISOString(),zona:nuevo.ubicacion.nombre,descripcion:cambios.join(' ')+' Son pronósticos de Open-Meteo; no mediciones del lugar de trabajo.'} : null;
    },
    consultar: async function (forzar) {
        var zona = this.ubicacion();
        var ahora = Date.now();
        if (!forzar && this.datos && this.mismaZona(this.datos.ubicacion, zona) && ahora - this.ultimaConsulta < this.periodo) {
            this.mostrarEstado(); this.mostrarClima(); this.mostrarPlan();
            return this.datos;
        }
        if (this.consultando) return null;
        this.consultando = true;
        Pausa.texto('weather-message', 'Consultando pronóstico actualizado…');
        Pausa.texto('weather-status', 'Consultando Open-Meteo…');
        try {
            var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + encodeURIComponent(zona.lat) +
                '&longitude=' + encodeURIComponent(zona.lon) +
                '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m' +
                '&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,uv_index' +
                '&past_days=1&forecast_days=2&timezone=America%2FLima';
            var respuesta = await fetch(url, {cache: 'no-store'});
            if (!respuesta.ok) throw new Error('Error HTTP ' + respuesta.status);
            var json = await respuesta.json();
            // Es posible que el usuario cambie de distrito mientras responde la API.
            // Nunca publicar un pronóstico para la ubicación anterior.
            if (!this.mismaZona(zona, this.ubicacion())) {
                this.consultando = false;
                return this.consultar(true);
            }
            if (!json.current || !json.hourly || !Array.isArray(json.hourly.time)) throw new Error('Formato de datos incompleto');
            if (!Number.isFinite(json.current.temperature_2m)) throw new Error('Temperatura no disponible');
            var dato = {
                disponible: true, fuente: 'Open-Meteo (pronóstico de modelos; no SENAMHI)',
                ubicacion: zona, actual: json.current, horario: json.hourly,
                consultado: new Date().toISOString(), zonaHoraria: json.timezone || 'America/Lima'
            };
            var anterior = this.datos;
            var cambio = this.compararPronosticos(anterior,dato);
            this.datos = dato;
            this.ultimaConsulta = Date.now();
            Pausa.store.guardar('clima_ultimo', dato);
            this.mostrarEstado(); this.mostrarClima(); this.mostrarPlan();
            if (Pausa.alertas) {
                Pausa.alertas.alActualizarClima();
                if (cambio) Pausa.alertas.registrarCambioClima(cambio);
            }
            return dato;
        } catch (error) {
            // No inventamos datos. Solo permitimos ver una copia identificada como antigua.
            var guardado = Pausa.store.leer('clima_ultimo', null);
            if (guardado && this.mismaZona(guardado.ubicacion, zona) && guardado.actual) {
                // No mutar el objeto original guardado ni reutilizarlo como dato vigente.
                this.datos = Object.assign({}, guardado, {disponible:false, copia:true});
            } else {
                this.datos = null;
            }
            this.mostrarEstado(); this.mostrarClima(); this.mostrarPlan();
            if (Pausa.alertas) Pausa.alertas.alActualizarClima();
            Pausa.texto('weather-message', 'No se pudo actualizar el clima. Revisa tu conexión e inténtalo de nuevo.');
            return null;
        } finally {
            this.consultando = false;
        }
    },
    formatoHora: function (iso) {
        if (!iso) return '—';
        // La API devuelve fecha/hora local de Lima sin zona explícita, no convertir con Date().
        return iso.slice(11,16);
    },
    mostrarEstado: function () {
        var d = this.datos;
        var texto = !d ? 'Sin información meteorológica. Revisa la conexión.' :
            d.copia || !d.disponible ? 'Última consulta guardada; NO es información actual.' :
            !d.consultado || Date.now() - Date.parse(d.consultado) > 45*60*1000 ?
            'Consulta anterior desactualizada. Actualiza para obtener un nuevo pronóstico.' :
            'Pronóstico consultado mediante Open-Meteo.';
        Pausa.texto('weather-status', texto);
        Pausa.texto('global-status', !d ? 'Clima no disponible' : d.copia || !d.disponible ? 'Datos guardados · no actuales' : 'Clima consultado · Open-Meteo');
        Pausa.texto('weather-message', texto);
        if (d) {
            Pausa.texto('weather-source', d.fuente);
            Pausa.texto('weather-updated', new Date(d.consultado).toLocaleString('es-PE', { timeZone: 'America/Lima' }));
            Pausa.texto('weather-source-info', d.fuente);
            Pausa.texto('weather-updated-info', new Date(d.consultado).toLocaleString('es-PE', { timeZone: 'America/Lima' }));
        } else {
            Pausa.texto('weather-source', 'Open-Meteo');
            Pausa.texto('weather-updated', 'Sin consulta');
            Pausa.texto('weather-source-info', 'Open-Meteo');
            Pausa.texto('weather-updated-info', 'Sin consulta');
        }
    },
    maximoDelDia: function () {
        var d = this.datos;
        if (!d || !d.actual || !d.actual.time || !d.horario) return null;
        var fecha = d.actual.time.slice(0,10);
        var perfil = Pausa.perfil.obtener();
        var inicio = perfil ? perfil.inicio : '08:00';
        var fin = perfil ? perfil.fin : '18:00';
        var lista = [];
        for (var i=0; i<d.horario.time.length; i++) {
            var h = d.horario.time[i];
            if (h.slice(0,10) !== fecha) continue;
            var hhmm = h.slice(11,16);
            if (hhmm < inicio || hhmm > fin) continue;
            var t = d.horario.temperature_2m[i];
            if (Number.isFinite(t)) lista.push({hora: hhmm, temperatura: t});
        }
        if (lista.length === 0) return null;
        lista.sort(function (a,b) {return b.temperatura - a.temperatura;});
        return lista[0];
    },
    mostrarClima: function () {
        var d = this.datos;
        var zona = this.ubicacion();
        Pausa.texto('weather-location', zona.nombre + (zona.aproximada ? ' (ubicación aproximada: distrito no reconocido)' : ' (coordenadas aproximadas)'));
        if (!d || !d.actual || !this.mismaZona(d.ubicacion,zona)) {
            for (var id of ['weather-temp','weather-feels','weather-humidity','weather-hour','weather-peak','weather-condition']) Pausa.texto(id, '—');
            Pausa.texto('weather-peak-context','Sin pronóstico para tu jornada');
            this.pintarGrafico();
            return;
        }
        var a = d.actual;
        Pausa.texto('weather-temp', a.temperature_2m.toFixed(1) + ' °C');
        Pausa.texto('weather-feels', Number.isFinite(a.apparent_temperature) ? a.apparent_temperature.toFixed(1) + ' °C' : '—');
        Pausa.texto('weather-humidity', Number.isFinite(a.relative_humidity_2m) ? a.relative_humidity_2m + ' %' : '—');
        Pausa.texto('weather-condition', this.descripcionClima(a.weather_code, a.temperature_2m));
        Pausa.texto('weather-hour', this.formatoHora(a.time) + ' (Lima)');
        var perfil = Pausa.perfil.obtener();
        var plan = perfil && Pausa.plan ? Pausa.plan.crear(perfil, d, Pausa.plan.horaLima(new Date())) : null;
        var max = plan && plan.resumen ? plan.resumen.mayor : null;
        Pausa.texto('weather-peak', max ? max.hora : '—');
        Pausa.texto('weather-peak-context', max ? (plan.fecha === Pausa.plan.horaLima(new Date()).slice(0,10) ? 'Hoy, durante tu jornada' : 'Próxima jornada') : 'Configura tu perfil');
        this.pintarGrafico();
    },
    // Gráfico SVG: utiliza únicamente horas reales devueltas por Open-Meteo.
    // El emoji recorre la línea una vez al recibir nuevos datos. No representa riesgo clínico.
    emojiTemperatura: function (grados) {
        if (grados < 18) return '😊';
        if (grados < 25) return '🙂';
        if (grados < 30) return '😐';
        if (grados < 34) return '😓';
        return '🥵';
    },
    // Los códigos WMO describen nubosidad, precipitación, niebla, etc.
    // La temperatura se usa como descripción solo cuando no domina un fenómeno atmosférico.
    // Estos nombres son comunicativos: NO evalúan el riesgo laboral.
    descripcionClima: function (codigo, temp) {
        if (!Number.isFinite(temp)) return 'No disponible';
        if (Number.isFinite(codigo)) {
            if (codigo === 45 || codigo === 48) return 'Con niebla';
            if (codigo >= 51 && codigo <= 67) return 'Lluvioso';
            if (codigo >= 71 && codigo <= 77) return 'Con nieve';
            if (codigo >= 80 && codigo <= 82) return 'Con chubascos';
            if (codigo >= 85 && codigo <= 86) return 'Con nieve';
            if (codigo >= 95) return 'Con tormenta';
            if (codigo === 3) return 'Nublado';
            if (codigo === 2) return 'Parcialmente nublado';
        }
        if (temp < 15) return 'Frío';
        if (temp < 20) return 'Fresco';
        if (temp >= 30) return 'Muy caluroso';
        if (temp >= 26) return 'Caluroso';
        return 'Templado';
    },
    // La visualización muestra las últimas CINCO horas completas, incluida la actual.
    // Se comparan fechas ISO en hora local de Lima. Esto funciona al cruzar medianoche.
    // No depende del horario laboral; este sigue aplicándose al plan y a las alarmas.
    datosGrafico: function (dato, ahora) {
        if (!dato || !dato.horario || !Array.isArray(dato.horario.time) ||
            !Array.isArray(dato.horario.temperature_2m)) return [];
        var momento = ahora || Pausa.plan.horaLima(new Date());
        if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(momento)) return [];
        // Date.UTC se utiliza SOLO para aritmética de las cadenas de hora local,
        // no para obtener ni mostrar la zona horaria del dispositivo.
        var fecha = Date.UTC(Number(momento.slice(0,4)),Number(momento.slice(5,7))-1,
            Number(momento.slice(8,10)),Number(momento.slice(11,13)),0);
        var comienzo = fecha - 4*60*60*1000;
        var h = dato.horario;
        var lista = [];
        for (var i=0; i<h.time.length; i++) {
            var marca=h.time[i];
            if (typeof marca !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(marca)) continue;
            var instante=Date.UTC(Number(marca.slice(0,4)),Number(marca.slice(5,7))-1,
                Number(marca.slice(8,10)),Number(marca.slice(11,13)),Number(marca.slice(14,16)));
            if (instante < comienzo || instante > fecha) continue;
            var temp=h.temperature_2m[i];
            if (Number.isFinite(temp)) lista.push({hora:marca.slice(11,16),fecha:marca.slice(0,10),temp:temp,instante:instante});
        }
        lista.sort(function(a,b){return a.instante-b.instante;});
        return lista.slice(-5);
    },
    pintarGrafico: function () {
        var svg = document.getElementById('weather-chart');
        if (!svg) return;
        if (this.animacionGrafico !== null) cancelAnimationFrame(this.animacionGrafico);
        this.animacionGrafico = null;
        var d = this.datos;
        var ahora = Pausa.plan.horaLima(new Date());
        this.ultimaHoraGrafico=ahora.slice(0,13);
        var zona = this.ubicacion();
        var filas = d && this.mismaZona(d.ubicacion,zona) ? this.datosGrafico(d, ahora) : [];
        svg.replaceChildren();
                Pausa.texto('weather-chart-time', ahora.slice(11,16));
        var mensaje = document.getElementById('weather-chart-legend');
        if (!filas.length) {
            svg.setAttribute('aria-label','No hay datos horarios disponibles para las últimas cinco horas.');
            var vacio = document.createElementNS('http://www.w3.org/2000/svg','text');
            vacio.setAttribute('x','280'); vacio.setAttribute('y','140');
            vacio.setAttribute('text-anchor','middle'); vacio.setAttribute('fill','#52635E');
            vacio.setAttribute('font-size','16'); vacio.textContent='Sin datos de las últimas horas';
            svg.appendChild(vacio);
            if (mensaje) mensaje.textContent='No hay datos recientes para la gráfica. Comprueba tu conexión y vuelve a actualizar.';
            return;
        }
        var svgNS='http://www.w3.org/2000/svg';
        var crear=function(tipo,atributos,contenido) {
            var nodo=document.createElementNS(svgNS,tipo);
            Object.keys(atributos).forEach(function(k){nodo.setAttribute(k,atributos[k]);});
            if (contenido!==undefined) nodo.textContent=contenido;
            svg.appendChild(nodo);
            return nodo;
        };
        var x0=62,x1=532,y0=45,y1=235;
        var temperaturas=filas.map(function(f){return f.temp;});
        var minimo=Math.min.apply(null,temperaturas),maximo=Math.max.apply(null,temperaturas);
        var margen=Math.max(2,(maximo-minimo)*.20);
        var rangoMin=Math.floor((minimo-margen)/2)*2;
        var rangoMax=Math.ceil((maximo+margen)/2)*2;
        if(rangoMax<=rangoMin) rangoMax=rangoMin+4;
        for(var k=0;k<=4;k++) {
            var val=rangoMin+(rangoMax-rangoMin)*k/4;
            var yy=y1-(y1-y0)*k/4;
            crear('line',{x1:x0,y1:yy,x2:x1,y2:yy,stroke:'#dee7e2','stroke-width':1});
            crear('text',{x:x0-10,y:yy+4,'text-anchor':'end',fill:'#52635E','font-size':12},val.toFixed(0)+'°');
        }
        var puntos=filas.map(function(f,i) {
            return {x:filas.length===1?(x0+x1)/2:x0+(x1-x0)*i/(filas.length-1),
                y:y1-(f.temp-rangoMin)/(rangoMax-rangoMin)*(y1-y0),
                temp:f.temp,hora:f.hora};
        });
        var cada=Math.max(1,Math.ceil(filas.length/6));
        puntos.forEach(function(pt,i){
            if (i%cada===0 || i===puntos.length-1) crear('text',{
                x:pt.x,y:260,'text-anchor':'middle',fill:'#52635E','font-size':12},pt.hora);
        });
        var recorrido=puntos.map(function(pt,i){return (i===0?'M':'L')+pt.x.toFixed(2)+','+pt.y.toFixed(2);}).join(' ');
        var trazo=crear('path',{d:recorrido,fill:'none',stroke:'#20a661','stroke-width':3,
            'stroke-linecap':'round','stroke-linejoin':'round'});
        var principal=crear('text',{x:puntos[0].x,y:puntos[0].y-13,
            'text-anchor':'middle','font-size':27,'aria-hidden':'true'},this.emojiTemperatura(puntos[0].temp));
        var ultima=puntos[puntos.length-1];
        svg.setAttribute('aria-label','Temperatura estimada durante las últimas cinco horas: '+filas.map(function(f){return f.hora+' '+f.temp.toFixed(1)+' grados Celsius';}).join('; '));
        if (mensaje) mensaje.textContent=(d.copia || !d.disponible ? 'Datos guardados: no son actuales. ' : '') + 'El emoji resume cómo se siente el calor en la hora más reciente del gráfico.';
        // Se muestra un pequeño círculo para distinguir la hora actual de la animación.
        // El último punto corresponde a la hora más reciente disponible.
        crear('circle',{cx:ultima.x,cy:ultima.y,r:5,fill:'#0F6B5C',stroke:'#fff','stroke-width':2});
        var longitud=trazo.getTotalLength();
        var esReducido=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (esReducido || longitud===0) {
            principal.setAttribute('x',ultima.x); principal.setAttribute('y',ultima.y-13);
            principal.textContent=this.emojiTemperatura(ultima.temp);
            return;
        }
        trazo.style.strokeDasharray=longitud;
        trazo.style.strokeDashoffset=longitud;
        var self=this,inicioAnimacion=null,duracion=1800;
        function paso(instante) {
            if (inicioAnimacion===null) inicioAnimacion=instante;
            var avance=Math.min(1,(instante-inicioAnimacion)/duracion);
            var suavizado=1-Math.pow(1-avance,2);
            var distancia=longitud*suavizado;
            trazo.style.strokeDashoffset=String(longitud-distancia);
            var pos=trazo.getPointAtLength(distancia);
            principal.setAttribute('x',pos.x); principal.setAttribute('y',pos.y-13);
            var indice=Math.min(puntos.length-1,Math.round(suavizado*(puntos.length-1)));
            principal.textContent=self.emojiTemperatura(puntos[indice].temp);
            if (avance<1) self.animacionGrafico=requestAnimationFrame(paso);
            else self.animacionGrafico=null;
        }
        this.animacionGrafico=requestAnimationFrame(paso);
    },
    mostrarPlan: function () {
        var perfil = Pausa.perfil.obtener();
        if (!perfil) {
            Pausa.texto('profile-summary', 'Completa primero tu perfil para personalizar los consejos.');
            Pausa.texto('plan-advice', 'Busca sombra y reduce el esfuerzo si sientes malestar.');
        } else {
            var oficio = perfil.oficio === 'ambulante' ? 'comerciante ambulante' : perfil.oficio;
            Pausa.texto('profile-summary', oficio + ' · ' + (perfil.distrito || 'Lima') + ' · ' + perfil.inicio + ' a ' + perfil.fin + '.');
            var consejo = 'Busca sombra cercana y reduce la exposición al calor cuando sea posible.';
            if (perfil.oficio === 'ambulante') consejo = 'Ten agua a mano, busca sombra sin dejar tu zona de venta y protege la mercadería sensible.';
            if (perfil.oficio === 'reciclador') consejo = 'Identifica sombras en la ruta y evita esperas largas expuesto al sol.';
            if (perfil.oficio === 'obrero') consejo = 'Coordina tareas exigentes y pausas con tu equipo; si hay malestar, detén el esfuerzo.';
            if (perfil.movilidad === 'itinerante') consejo += ' Revisa las sombras disponibles a lo largo del recorrido.';
            Pausa.texto('plan-advice', consejo);
        }
        var max = this.maximoDelDia();
        if (this.datos && this.datos.disponible && max) {
            Pausa.texto('plan-heat', 'Dentro de tu horario, el pronóstico indica la mayor TEMPERATURA AMBIENTE cerca de las ' + max.hora + ' (' + max.temperatura.toFixed(1) + ' °C). Esto no determina por sí solo el riesgo ocupacional ni un horario obligatorio de descanso.');
        } else if (this.datos && this.datos.copia) {
            Pausa.texto('plan-heat', 'Hay información guardada de una consulta anterior; no es un pronóstico actualizado.');
        } else {
            Pausa.texto('plan-heat', 'Aún no hay pronóstico horario disponible. Consulta fuentes verificadas.');
        }
        Pausa.texto('plan-weather-note', this.datos && this.datos.disponible ? 'Datos estimados de modelos meteorológicos (Open-Meteo), no medición local directa. Consultado el ' + new Date(this.datos.consultado).toLocaleString('es-PE',{timeZone:'America/Lima'}) + '.' : 'Sin datos actuales verificados.');
        if (Pausa.plan) Pausa.plan.actualizar();
    },
    iniciar: function () {
        var self = this;
        var recargar = document.getElementById('weather-refresh');
        var recargarInicio = document.getElementById('weather-refresh-home');
        if (recargar) recargar.addEventListener('click',function(){self.consultar(true)});
        if (recargarInicio) recargarInicio.addEventListener('click',function(){self.consultar(true)});
        // No se activa ninguna alerta meteorológica en esta etapa.
        this.consultar(false);
        this.repetidor = setInterval(function(){self.consultar(false)}, 5*60*1000);
        // Reloj visual actualizado cada minuto, independientemente de la API.
        this.relojVisual = setInterval(function(){
            var ahora=Pausa.plan.horaLima(new Date());
            Pausa.texto('weather-chart-time',ahora.slice(11,16));
            if (self.ultimaHoraGrafico !== ahora.slice(0,13)) {
                self.ultimaHoraGrafico=ahora.slice(0,13);
                self.pintarGrafico();
            }
        },60*1000);
        document.addEventListener('visibilitychange', function(){if(!document.hidden) self.consultar(false)});
    }
};
