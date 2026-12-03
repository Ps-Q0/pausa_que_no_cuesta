// MÓDULO PERFIL: funciones comunes reutilizables por todos los integrantes.
Pausa.perfil = {
    obtener: function () { return Pausa.store.leer('perfil', null); },
    // Los distritos proceden de las zonas que realmente admite weather.js.
    prepararDistritos: function () {
        var selector = document.getElementById('profile-district');
        if (!selector) return;
        var nombres = {};
        for (var clave in Pausa.clima.zonas) {
            var zona = Pausa.clima.zonas[clave];
            // Duplicados como "surco" y "santiago de surco" solo aparecerán una vez.
            var nombre = zona[2];
            if (!nombres[nombre]) nombres[nombre] = true;
        }
        Object.keys(nombres).sort(function(a,b) { return a.localeCompare(b, 'es'); }).forEach(function(nombre) {
            var opcion = document.createElement('option');
            opcion.value = nombre;
            opcion.textContent = nombre;
            selector.appendChild(opcion);
        });
    },
    actualizarInicio: function () {
        var perfil = this.obtener();
        Pausa.texto('home-profile-title', perfil ? 'Tu jornada está lista' : 'Prepara tu primera jornada');
        Pausa.texto('home-profile-status', perfil ?
            'Perfil guardado: ' + (perfil.distrito || 'Lima') + '. Puedes ver tu plan o actualizar tus datos cuando lo necesites.' :
            'Registra tu actividad, horario y distrito una sola vez para personalizar el plan.');
        Pausa.texto('home-profile-button', perfil ? 'Editar mi perfil' : 'Crear mi perfil');
    },
    mostrarFormulario: function () {
        var dato = this.obtener();
        if (!dato) return;
        var f = document.getElementById('profile-form');
        var oficio = f.querySelector('input[name="oficio"][value="' + dato.oficio + '"]');
        if (oficio) oficio.checked = true;
        f.elements.inicio.value = dato.inicio || '08:00';
        f.elements.fin.value = dato.fin || '18:00';
        var distrito = dato.distrito || '';
        // Compatibilidad con perfiles antiguos guardados como texto libre.
        var zona = Pausa.clima.zonas[Pausa.clima.normalizar(distrito)];
        if (zona) distrito = zona[2];
        f.elements.distrito.value = distrito;
        if (f.elements.distrito.value !== distrito) {
            f.elements.distrito.value = '';
            Pausa.texto('profile-message', 'El distrito guardado anteriormente no está disponible. Selecciona una opción de la lista.');
        } else {
            Pausa.texto('profile-message', 'Tu perfil está guardado. Puedes modificarlo.');
        }
        f.elements.movilidad.value = dato.movilidad || 'fijo';
        f.elements.consideracion.checked = !!dato.consideracion;
    },
    iniciar: function () {
        var f = document.getElementById('profile-form');
        this.prepararDistritos();
        this.mostrarFormulario();
        this.actualizarInicio();
        f.addEventListener('submit', function (e) {
            e.preventDefault();
            if (f.elements.inicio.value >= f.elements.fin.value) {
                Pausa.texto('profile-message', 'La hora de finalización debe ser posterior a la de inicio.');
                return;
            }
            var distrito = f.elements.distrito.value;
            if (!distrito || !Pausa.clima.zonas[Pausa.clima.normalizar(distrito)]) {
                Pausa.texto('profile-message', 'Selecciona un distrito de la lista para consultar el clima.');
                f.elements.distrito.focus();
                return;
            }
            var perfil = {
                oficio: f.querySelector('input[name="oficio"]:checked').value,
                inicio: f.elements.inicio.value,
                fin: f.elements.fin.value,
                distrito: distrito,
                movilidad: f.elements.movilidad.value,
                consideracion: f.elements.consideracion.checked
            };
            Pausa.store.guardar('perfil', perfil);
            Pausa.texto('profile-message', 'Perfil guardado correctamente.');
            Pausa.perfil.actualizarInicio();
            Pausa.alertas.reiniciarProgramacion();
            if (Pausa.plan) Pausa.plan.actualizar();
            Pausa.clima.consultar(true);
            Pausa.router.ir('plan');
        });
        document.getElementById('clear-all').addEventListener('click', function () {
            if (!confirm('¿Quieres borrar tu perfil, preferencias e historial de este navegador?')) return;
            Pausa.store.borrarTodo();
            f.reset();
            Pausa.alertas.reiniciarProgramacion();
            if (Pausa.plan) Pausa.plan.actualizar();
            Pausa.clima.consultar(true);
            Pausa.texto('profile-message', 'Los datos de esta aplicación fueron borrados.');
            Pausa.perfil.actualizarInicio();
            Pausa.router.ir('inicio');
        });
    }
};
