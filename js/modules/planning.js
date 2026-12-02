// ETAPA 2. Plan preventivo automático. No calcula un "riesgo médico" ni descansos obligatorios.
// Datos: perfil + pronóstico horario estimado de Open-Meteo.
// El módulo de alertas consulta este plan para sugerir avisos preventivos.
Pausa.plan = {
    horaLima: function (fecha) {
        // Zona explícita para no depender de la zona horaria del dispositivo.
        return new Intl.DateTimeFormat('sv-SE', {
            timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
        }).format(fecha || new Date()).replace(' ', 'T');
    },
    // Las funciones siguientes no requieren DOM; sirven para pruebas automatizadas.
    obtenerHoras: function (dato, perfil, ahoraTexto) {
        if (!dato || !dato.horario || !perfil || !Array.isArray(dato.horario.time)) return null;
        var horas = dato.horario;
        var fechaHoy = ahoraTexto.slice(0,10);
        var horaActual = ahoraTexto.slice(11,16);
        var fechaPlan = fechaHoy;
        // Tras terminar la jornada, preparar la siguiente si tenemos pronóstico.
        if (horaActual > perfil.fin) {
            var fecha = new Date(fechaHoy + 'T12:00:00Z');
            fecha.setUTCDate(fecha.getUTCDate() + 1);
            fechaPlan = fecha.toISOString().slice(0,10);
        }
        var filas = [];
        for (var i=0;i<horas.time.length;i++) {
            var marca = horas.time[i];
            if (typeof marca !== 'string' || marca.slice(0,10) !== fechaPlan) continue;
            var hora = marca.slice(11,16);
            if (hora < perfil.inicio || hora > perfil.fin) continue;
            var temp = horas.temperature_2m && horas.temperature_2m[i];
            if (!Number.isFinite(temp)) continue;
            filas.push({
                hora: hora, temperatura: temp,
                aparente: horas.apparent_temperature && Number.isFinite(horas.apparent_temperature[i]) ? horas.apparent_temperature[i] : null,
                humedad: horas.relative_humidity_2m && Number.isFinite(horas.relative_humidity_2m[i]) ? horas.relative_humidity_2m[i] : null,
                uv: horas.uv_index && Number.isFinite(horas.uv_index[i]) ? horas.uv_index[i] : null
            });
        }
        return {fecha:fechaPlan, filas:filas, esManana:fechaPlan !== fechaHoy};
    },
    resumir: function (info) {
        if (!info || !info.filas.length) return null;
        var filas = info.filas;
        var mayor = filas[0], menor = filas[0];
        var maxUV = null;
        filas.forEach(function (fila) {
            if (fila.temperatura > mayor.temperatura) mayor = fila;
            if (fila.temperatura < menor.temperatura) menor = fila;
            if (fila.uv !== null && (maxUV === null || fila.uv > maxUV.uv)) maxUV = fila;
        });
        return {mayor:mayor,menor:menor, maxUV:maxUV, diferencia:mayor.temperatura-menor.temperatura};
    },
    // Franja orientativa: horas seguidas con temperatura a 1 °C o menos del máximo
    // de la jornada. No equivale a un índice de estrés térmico ni a una zona segura.
    franjaCalor: function (filas) {
        if (!filas || !filas.length) return null;
        var mayor = Math.max.apply(null, filas.map(function(f){return f.temperatura;}));
        var grupos=[], actual=[];
        function horaMin(h){return Number(h.slice(0,2))*60+Number(h.slice(3,5));}
        filas.forEach(function (f) {
            var cerca = mayor - f.temperatura <= 1.0;
            if (!cerca) { if (actual.length) grupos.push(actual); actual=[]; return; }
            if (actual.length && horaMin(f.hora) - horaMin(actual[actual.length-1].hora) > 60) { grupos.push(actual); actual=[]; }
            actual.push(f);
        });
        if (actual.length) grupos.push(actual);
        if (!grupos.length) return null;
        grupos.sort(function(a,b){return b.length-a.length || b[0].temperatura-a[0].temperatura;});
        var elegido=grupos[0];
        return {inicio:elegido[0].hora, fin:elegido[elegido.length-1].hora, cantidad:elegido.length, maximo:mayor};
    },
    crear: function (perfil, dato, ahoraTexto) {
        if (!perfil) return {estado:'sin-perfil', titulo:'Completa tu perfil', mensajes:[
            {titulo:'Tu horario', texto:'Registra tu actividad, distrito y jornada para adaptar las recomendaciones.'}
        ], filas:[]};
        if (!dato || !dato.disponible || dato.copia || !dato.consultado ||
            !Number.isFinite(Date.parse(dato.consultado)) ||
            Date.now() - Date.parse(dato.consultado) > 45 * 60 * 1000 ||
            Date.now() - Date.parse(dato.consultado) < -5 * 60 * 1000 ||
            !Pausa.clima.mismaZona(dato.ubicacion,Pausa.clima.ubicacion())) {
            return {estado:'sin-datos',titulo:'No hay pronóstico actualizado para tu distrito',mensajes:[
                {titulo:'Revisa tu hidratación',texto:'Mantén agua potable disponible y bebe según tus necesidades y actividad.'},
                {titulo:'Busca sombra',texto:'Identifica un espacio fresco o sombreado; no esperes al malestar para descansar.'}
            ],filas:[]};
        }
        var horas = this.obtenerHoras(dato,perfil,ahoraTexto || this.horaLima(new Date()));
        var resumen = this.resumir(horas);
        if (!resumen) return {estado:'sin-horas',titulo:'Sin pronóstico para tu horario',mensajes:[
            {titulo:'Prevención general',texto:'Revisa agua, sombra y descansos adecuados al esfuerzo. No tenemos suficientes horas previstas para comparar.'}
        ],filas:[],fecha:horas ? horas.fecha : null};
        var mensajes=[];
        var franja=this.franjaCalor(horas.filas);
        if (franja) mensajes.push({titulo:'Período de mayor calor previsto',texto: franja.cantidad > 1 ?
            'Entre las '+franja.inicio+' y '+franja.fin+' se prevén las temperaturas más altas de tu horario. Si puedes, reduce las tareas exigentes, revisa tu hidratación y busca sombra.' :
            'Hacia las '+franja.inicio+' se prevé la temperatura más alta de tu jornada. Considera buscar sombra y adaptar el esfuerzo.'});
        // La comparación es SOLO entre horas del mismo horario, no una escala médica.
        if (resumen.diferencia >= 1) {
            mensajes.push({titulo:'Organiza tu esfuerzo', texto:'La menor temperatura prevista en tu jornada es a las '+resumen.menor.hora+' ('+resumen.menor.temperatura.toFixed(1)+' °C), frente a las '+resumen.mayor.hora+' ('+resumen.mayor.temperatura.toFixed(1)+' °C). Si es posible, reserva las tareas más exigentes para momentos relativamente más frescos. Esto no garantiza condiciones seguras.'});
        } else {
            mensajes.push({titulo:'Temperaturas parecidas durante la jornada',texto:'El pronóstico cambia poco dentro de tu horario; mantén las precauciones durante toda la jornada, incluso en la hora menos calurosa.'});
        }
        if (perfil.oficio === 'ambulante') {
            mensajes.push({titulo:'Atiende sin perder tu zona de trabajo', texto:'Prepara agua a mano y ubica sombra cerca de tu puesto. Si tu mercadería se afecta con el calor, protégela según sus necesidades de conservación.'});
        } else if (perfil.oficio === 'reciclador') {
            mensajes.push({titulo:'Planifica tu recorrido',texto:'Identifica con anticipación paradas con sombra en tu ruta y evita prolongar tareas intensas bajo el sol cuando puedas reorganizarlas.'});
        } else if (perfil.oficio === 'obrero') {
            mensajes.push({titulo:'Coordina tareas con el equipo',texto:'Comunica las condiciones previstas y acuerda acceso a agua, sombra y descansos adecuados al esfuerzo. Las pausas necesarias no se calculan con esta temperatura.'});
        } else {
            mensajes.push({titulo:'Prepara tu jornada',texto:'Asegura agua potable, sombra disponible y oportunidades de recuperación de acuerdo con tu actividad.'});
        }
        if (perfil.movilidad === 'itinerante') {
            mensajes.push({titulo:'Si te desplazas',texto:'Revisa las alternativas de sombra que ya conoces en tu recorrido. Revisa los lugares que ya hayas registrado en Configurar alertas.'});
        } else {
            mensajes.push({titulo:'Si trabajas en un punto fijo',texto:'Identifica una zona sombreada cerca de tu puesto y procura mantener agua potable accesible.'});
        }
        if (resumen.maxUV !== null) {
            mensajes.push({titulo:'Radiación UV prevista',texto:'Se prevé un índice UV de '+resumen.maxUV.uv.toFixed(1)+' hacia las '+resumen.maxUV.hora+'. Considera protegerte del sol con sombra, ropa adecuada y otras medidas de protección.'});
        }
        if (perfil.consideracion) {
            mensajes.push({titulo:'Precauciones personales',texto:'Indicabas que necesitas precauciones adicionales. Evita asumir que las recomendaciones generales son suficientes para tus condiciones particulares.'});
        }
        return {
            estado:'listo',titulo:(horas.esManana ? 'Plan para tu próxima jornada (' : 'Plan para hoy (') + horas.fecha + ')',
            mensajes:mensajes, filas:horas.filas, resumen:resumen, franja:franja, fecha:horas.fecha,
            fuente:dato.fuente, consultado:dato.consultado
        };
    },
    crearCard: function (sugerencia) {
        var articulo=document.createElement('article'); articulo.className='suggestion';
        var titulo=document.createElement('h3'); titulo.textContent=sugerencia.titulo;
        var descripcion=document.createElement('p'); descripcion.textContent=sugerencia.texto;
        articulo.appendChild(titulo); articulo.appendChild(descripcion);
        return articulo;
    },
    pintarFilas: function (filas) {
        var tbody=document.getElementById('plan-hourly-rows');
        if (!tbody) return;
        tbody.replaceChildren();
        if (!filas.length) {
            var tr=document.createElement('tr'), td=document.createElement('td');
            td.colSpan=5; td.textContent='No hay pronóstico horario actualizado para esta jornada.';
            tr.appendChild(td); tbody.appendChild(tr); return;
        }
        filas.forEach(function (fila) {
            var tr=document.createElement('tr');
            var valores=[fila.hora, fila.temperatura.toFixed(1)+' °C',
                fila.aparente===null ? '—' : fila.aparente.toFixed(1)+' °C',
                fila.humedad===null ? '—' : fila.humedad+' %',
                fila.uv===null ? '—' : fila.uv.toFixed(1)];
            valores.forEach(function (valor) {var td=document.createElement('td');td.textContent=valor;tr.appendChild(td);});
            tbody.appendChild(tr);
        });
    },
    pintarAcciones: function (plan, perfil) {
        var config=Pausa.alertas ? Pausa.alertas.configuracion() : {};
        var fechaObjetivo=plan && plan.fecha ? plan.fecha : this.horaLima(new Date()).slice(0,10);
        var listo=!!(config.aguaLista && config.aguaFecha===fechaObjetivo);
        var check=document.getElementById('plan-water-ready');
        if (check) check.checked=listo;
        Pausa.texto('plan-water-status', listo ? '✓ Agua preparada para esta jornada. Guardado correctamente.' : 'Pendiente: confirma si ya tienes agua para esta jornada.');
        Pausa.texto('plan-water-overview', listo ? 'Agua preparada para esta jornada' : 'Agua: pendiente de confirmar');
        var lugar=(config.sombra || '').trim();
        var tipos={arbol:'Árbol o parque',toldo:'Toldo o techo',local:'Local cubierto',otra:'Otro lugar'};
        Pausa.texto('plan-shade-summary',lugar ? '✓ Lugar guardado: ' + (tipos[config.sombraTipo] || 'Sombra') + ' — '+lugar+'. Comprueba que siga disponible antes de usarlo.' : 'Pendiente: elige un lugar de sombra conocido y cercano.');
        Pausa.texto('plan-shade-overview', lugar ? 'Sombra: ' + lugar : 'Sombra: sin lugar guardado');
        var franja=plan && plan.franja;
        Pausa.texto('plan-pause-summary',franja ? (franja.cantidad>1 ? 'Revisa una oportunidad de pausa entre '+franja.inicio+' y '+franja.fin+'.' : 'Revisa una oportunidad de pausa cerca de las '+franja.inicio+'.') + ' Puede ser en tu zona o en un lugar de sombra cercano.' : 'Elige oportunidades de descanso según el esfuerzo y las condiciones de tu jornada.');
    },
    actualizar: function () {
        var perfil=Pausa.perfil.obtener();
        var plan=this.crear(perfil,Pausa.clima.datos,this.horaLima(new Date()));
        var estado=plan.titulo;
        var enHome=document.getElementById('home-plan-items');
        var enPlan=document.getElementById('auto-plan-items');
        if (enHome) {
            enHome.replaceChildren();
            plan.mensajes.slice(0,3).forEach(function(m){enHome.appendChild(Pausa.plan.crearCard(m));});
        }
        if (enPlan) {
            enPlan.replaceChildren();
            plan.mensajes.forEach(function(m){enPlan.appendChild(Pausa.plan.crearCard(m));});
        }
        Pausa.texto('home-plan-status',estado);
        Pausa.texto('auto-plan-status',estado);
        Pausa.texto('plan-date',plan.fecha||'Sin fecha');
        this.pintarFilas(plan.filas);
        this.pintarAcciones(plan, perfil);
        // Evita mostrar un pico viejo si cambió el distrito o no hay datos recientes.
        if (plan.resumen) {
            Pausa.texto('plan-heat', plan.franja && plan.franja.cantidad > 1 ? 'Más calor previsto entre '+plan.franja.inicio+' y '+plan.franja.fin+'. Busca oportunidades de sombra y reorganiza el esfuerzo cuando puedas.' : 'Más calor previsto hacia las '+plan.resumen.mayor.hora+'. Revisa tus pausas y alternativas de sombra.');
            Pausa.texto('plan-weather-note','Pronóstico aproximado de Open-Meteo para '+plan.fecha+'. Consultado el '+new Date(plan.consultado).toLocaleString('es-PE',{timeZone:'America/Lima'})+'. Datos de modelos, no medición en el puesto ni cálculo WBGT.');
        } else {
            Pausa.texto('plan-heat',plan.titulo+'.');
            Pausa.texto('plan-weather-note','Sin información actual suficiente. Las sugerencias generales no provienen de una medición meteorológica reciente.');
        }
    }
};
