// NAVEGACIÓN COMPARTIDA: cada página es una <section class="page" id="...">.
Pausa.router = {
    hooks: {},
    registrar: function (nombre, funcion) { this.hooks[nombre] = funcion; },
    ir: function (nombre) {
        var destino = document.getElementById(nombre);
        if (!destino || !destino.classList.contains('page')) return;
        var paginas = document.querySelectorAll('.page');
        for (var i = 0; i < paginas.length; i++) paginas[i].hidden = paginas[i] !== destino;
        var enlaces = document.querySelectorAll('.nav-link');
        for (var j = 0; j < enlaces.length; j++) {
            var activo = enlaces[j].getAttribute('data-page') === nombre;
            enlaces[j].classList.toggle('active', activo);
            if (activo) enlaces[j].setAttribute('aria-current', 'page');
            else enlaces[j].removeAttribute('aria-current');
        }
        document.getElementById('sidebar').classList.remove('open');
        document.getElementById('mobile-menu').setAttribute('aria-expanded', 'false');
        if (this.hooks[nombre]) this.hooks[nombre]();
        window.scrollTo(0, 0);
    },
    iniciar: function () {
        document.addEventListener('click', function (evento) {
            var enlace = evento.target.closest('[data-page]');
            if (enlace) Pausa.router.ir(enlace.getAttribute('data-page'));
        });
        document.getElementById('mobile-menu').addEventListener('click', function () {
            var sidebar = document.getElementById('sidebar');
            var abierto = sidebar.classList.toggle('open');
            this.setAttribute('aria-expanded', String(abierto));
        });
    }
};
