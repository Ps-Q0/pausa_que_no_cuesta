// PAUSA QUE NO CUESTA - JavaScript básico
// Conceptos usados: variables, funciones, if, eventos y textContent.

// 1. Obtener elementos de la página.
var formulario = document.getElementById("formPerfil");
var mensajePerfil = document.getElementById("mensajePerfil");
var botonMenu = document.getElementById("botonMenu");
var barraLateral = document.getElementById("barraLateral");
var perfil = null;

// 2. Mostrar una sola pantalla a la vez.
function mostrarVista(nombre) {
    // El plan necesita que exista un perfil guardado.
    if (nombre === "plan" && perfil === null) {
        nombre = "inicio";
        mensajePerfil.textContent = "Primero completa tu perfil para ver el plan.";
    }

    var vistas = document.querySelectorAll(".vista");
    for (var i = 0; i < vistas.length; i++) {
        vistas[i].hidden = (vistas[i].id !== nombre);
    }

    var enlaces = document.querySelectorAll(".enlace-menu");
    for (var j = 0; j < enlaces.length; j++) {
        var seleccionado = (enlaces[j].getAttribute("data-vista") === nombre);
        enlaces[j].classList.toggle("activo", seleccionado);
        if (seleccionado) {
            enlaces[j].setAttribute("aria-current", "page");
        } else {
            enlaces[j].removeAttribute("aria-current");
        }
    }

    // Cerrar el menú desplegable en móviles.
    barraLateral.classList.remove("abierto");
    botonMenu.setAttribute("aria-expanded", "false");

    if (nombre === "plan") {
        mostrarPlan();
    }
    if (nombre === "guardado") {
        mostrarGuardado();
    }
    window.scrollTo(0, 0);
}

// 3. Activar todos los botones que cambian de pantalla.
var botonesNavegacion = document.querySelectorAll("[data-vista]");
for (var i = 0; i < botonesNavegacion.length; i++) {
    botonesNavegacion[i].addEventListener("click", function () {
        mostrarVista(this.getAttribute("data-vista"));
    });
}

// Abrir o cerrar el menú en el celular.
botonMenu.addEventListener("click", function () {
    barraLateral.classList.toggle("abierto");
    var abierto = barraLateral.classList.contains("abierto");
    botonMenu.setAttribute("aria-expanded", String(abierto));
});

// 4. Registrar un perfil con datos del formulario.
formulario.addEventListener("submit", function (evento) {
    evento.preventDefault(); // Evita recargar toda la página.

    var horaInicio = document.getElementById("horaInicio").value;
    var horaFin = document.getElementById("horaFin").value;

    // Se considera una jornada que empieza y termina el mismo día.
    if (horaInicio >= horaFin) {
        mensajePerfil.textContent = "La hora de salida debe ser posterior a la hora de entrada.";
        return;
    }

    perfil = {
        oficio: document.querySelector('input[name="oficio"]:checked').value,
        movilidad: document.querySelector('input[name="movilidad"]:checked').value,
        inicio: horaInicio,
        fin: horaFin,
        distrito: document.getElementById("distrito").value.trim(),
        sensibilidad: document.getElementById("sensibilidad").checked,
        fecha: new Date().toLocaleString("es-PE")
    };

    // localStorage guarda información en este navegador, sin usar SQL.
    localStorage.setItem("pausaPerfil", JSON.stringify(perfil));
    mensajePerfil.textContent = "Perfil guardado correctamente.";
    mostrarVista("plan");
});

// 5. Mostrar consejos orientativos según el oficio y la movilidad.
function mostrarPlan() {
    if (perfil === null) {
        return;
    }

    var nombreOficio = "comerciante ambulante";
    var recomendacion = "Protege la mercadería del sol y organiza las tareas de mayor esfuerzo en los momentos más frescos.";

    if (perfil.oficio === "reciclador") {
        nombreOficio = "reciclador";
        recomendacion = "Procura coordinar los recojos para evitar esperas prolongadas bajo el sol.";
    } else if (perfil.oficio === "obrero") {
        nombreOficio = "obrero de construcción";
        recomendacion = "Coordina las tareas más exigentes y las pausas con quienes trabajan contigo. Consejo general aún por validar con este segmento.";
    }

    var zona = "Lima";
    if (perfil.distrito !== "") {
        zona = perfil.distrito;
    }

    document.getElementById("resumenPerfil").textContent =
        "Trabajo: " + nombreOficio + " · Zona: " + zona +
        " · Jornada: " + perfil.inicio + "–" + perfil.fin + ".";

    document.getElementById("textoHorario").textContent =
        recomendacion + " No hay un horario de calor calculado: consulta avisos oficiales.";

    document.getElementById("textoAgua").textContent =
        "Lleva agua potable y bebe con frecuencia si puedes hacerlo. La cantidad necesaria depende de tu esfuerzo y de tu salud.";

    var textoPausa = "Haz pausas breves en la sombra cerca de tu puesto.";
    if (perfil.movilidad === "itinerante") {
        textoPausa = "Identifica lugares con sombra dentro de tu recorrido para detenerte y recuperarte.";
    }
    if (perfil.sensibilidad) {
        textoPausa += " Marcaste una consideración de salud: evita forzarte y consulta orientación profesional si lo necesitas.";
    }
    document.getElementById("textoPausa").textContent = textoPausa;
}

// 6. Mostrar una orientación simple cuando se marcan síntomas.
function revisarSintomas() {
    var confusion = document.querySelector('input[value="confusion"]').checked;
    var seleccionados = document.querySelectorAll(".sintoma:checked");
    var mensaje = document.getElementById("respuestaSintomas");
    var cuadro = document.querySelector(".indicaciones");

    cuadro.classList.remove("alerta-grave");

    if (confusion) {
        mensaje.textContent = "POSIBLE EMERGENCIA: confusión, desmayo o convulsiones requieren ayuda médica inmediata. Llama al 106.";
        cuadro.classList.add("alerta-grave");
    } else if (seleccionados.length > 0) {
        mensaje.textContent = "Detén el esfuerzo, busca un lugar fresco y pide apoyo. Si los síntomas son intensos, persisten o empeoran, solicita atención médica.";
    } else {
        mensaje.textContent = "Selecciona los síntomas para leer la orientación inicial.";
    }
}

var casillasSintomas = document.querySelectorAll(".sintoma");
for (var k = 0; k < casillasSintomas.length; k++) {
    casillasSintomas[k].addEventListener("change", revisarSintomas);
}

// 7. Mostrar y borrar datos guardados en el navegador.
function mostrarGuardado() {
    var resumen = document.getElementById("resumenGuardado");
    if (perfil === null) {
        resumen.textContent = "Todavía no hay un perfil guardado. Completa el formulario de inicio.";
    } else {
        var nombre = perfil.oficio;
        resumen.textContent = "Último registro: " + perfil.fecha +
            " | Oficio: " + nombre +
            " | Distrito: " + (perfil.distrito || "Lima") +
            " | Horario: " + perfil.inicio + " a " + perfil.fin +
            " | Forma de trabajo: " + perfil.movilidad + ".";
    }
}

document.getElementById("borrarDatos").addEventListener("click", function () {
    var seguro = confirm("¿Quieres borrar el perfil guardado en este navegador?");
    if (seguro) {
        localStorage.removeItem("pausaPerfil");
        perfil = null;
        formulario.reset();
        document.getElementById("horaInicio").value = "07:00";
        document.getElementById("horaFin").value = "17:00";
        document.getElementById("mensajeGuardado").textContent = "Datos borrados correctamente.";
        mostrarGuardado();
    }
});

// 8. Al abrir la página, recuperar los datos anteriores si existen.
var guardado = localStorage.getItem("pausaPerfil");
if (guardado !== null) {
    try {
        perfil = JSON.parse(guardado);
        if (perfil.oficio) {
            var opcionOficio = document.querySelector('input[name="oficio"][value="' + perfil.oficio + '"]');
            if (opcionOficio) opcionOficio.checked = true;
            var opcionMovilidad = document.querySelector('input[name="movilidad"][value="' + perfil.movilidad + '"]');
            if (opcionMovilidad) opcionMovilidad.checked = true;
            document.getElementById("horaInicio").value = perfil.inicio;
            document.getElementById("horaFin").value = perfil.fin;
            document.getElementById("distrito").value = perfil.distrito || "";
            document.getElementById("sensibilidad").checked = perfil.sensibilidad;
            mensajePerfil.textContent = "Encontramos tu perfil guardado. Puedes editarlo o consultar el plan.";
        }
    } catch (error) {
        // Si los datos están dañados, comenzamos con un perfil nuevo.
        perfil = null;
    }
}
mostrarVista("inicio");
