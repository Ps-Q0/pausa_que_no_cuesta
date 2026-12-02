// PLANTILLA PARA OTROS INTEGRANTES.
// Reglas:
// 1) Trabajar dentro de su módulo. Evitar variables globales como "perfil" o "datos".
// 2) Consultar el perfil con Pausa.perfil.obtener().
// 3) Guardar con Pausa.store.guardar('nombre_modulo', objeto).
// 4) Crear una <section class="page" id="pantalla_nueva" hidden> en index.html.
// 5) Añadir un botón data-page="pantalla_nueva" y registrar la pantalla si necesita actualización.
// 6) Agregar un nuevo <script src="js/modules/mi_modulo.js" defer> antes de js/app.js.
Pausa.equipo = {
    iniciar: function () {
        Pausa.router.registrar('equipo',function(){
            var perfil=Pausa.perfil.obtener();
            Pausa.texto('team-message',perfil ? 'El perfil compartido está disponible para futuras funciones del equipo.' : 'Todavía no hay perfil. Este espacio está reservado para próximas funciones.');
        });
    }
};
