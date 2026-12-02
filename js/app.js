// ARRANQUE CENTRAL. Mantener este archivo pequeño: los módulos van en js/modules/.
document.addEventListener('DOMContentLoaded', function () {
    Pausa.router.iniciar();
    Pausa.perfil.iniciar();
    Pausa.salud.iniciar();
    Pausa.equipo.iniciar();
    Pausa.ayuda.iniciar();
    Pausa.descanso.iniciar();
    Pausa.router.registrar('plan',function(){Pausa.clima.mostrarPlan();Pausa.alertas.pintarSiguientes()});
    Pausa.alertas.iniciar();
    Pausa.clima.iniciar();
    Pausa.router.ir('inicio');
});
