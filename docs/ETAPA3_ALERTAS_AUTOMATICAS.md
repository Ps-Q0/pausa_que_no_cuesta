# Etapa 3 — Alertas automáticas (HTML, CSS, JavaScript)

## Objetivo
El trabajador guarda su perfil una vez. Al abrir la página, el programa obtiene un pronóstico estimado de Open-Meteo y propone recordatorios durante la jornada. El modo automático está habilitado de forma predeterminada; los ajustes manuales son opcionales.

## Módulos
- `profile.js`: perfil, oficio, distrito y jornada.
- `weather.js`: información actual y pronóstico por horas. Al actualizar llama a `Pausa.alertas.alActualizarClima()`.
- `planning.js`: filtra el pronóstico a la jornada y produce el resumen horario.
- `alerts.js`: `calcularPrograma()` devuelve los avisos basados en perfil, preferencias y pronóstico; `revisar()` los muestra cuando la página está abierta.

## Reglas de la etapa
1. Para obrero o reciclador, la propuesta inicial revisa agua/sombra cada 60 minutos; para ambulante cada 90. **No son frecuencias médicas de hidratación ni intervalos obligatorios de descanso**, solo recordatorios para comprobar necesidades.
2. Se propone un aviso general de pausa alrededor del punto medio de la jornada; no se determina cuánto descansar.
3. Si existen datos meteorológicos vigentes (consulta menor a 45 minutos), se avisa hasta 30 min antes de la mayor temperatura ambiente prevista dentro del horario. Con índice UV previsto 3 o superior se propone otro aviso de protección solar.
4. Cuando falta información vigente o se consultó otro distrito, no se programa una alerta presentada como pronóstico actual: continúan solo los recordatorios generales.
5. Los avisos se identifican por día, hora y finalidad, y se registran para no volver a mostrarlos repetidamente.
6. Un aviso normal admite «Entendido» o «Recordarme después». Un aviso de emergencia no se pospone.
7. Los avisos solo funcionan **mientras la pestaña permanezca abierta y visible**. Los cambios de pronóstico recalculan avisos futuros. No hay notificaciones push ni garantía de notificación en segundo plano.

## Comprobaciones manuales
1. Abrir en Live Server, guardar perfil de reciclador de 08:00 a 18:00 y consultar Centro de alertas. Debe decir «Modo automático activo» y mostrar próximo evento.
2. Guardar perfil de ambulante con horario similar: debe cambiar la frecuencia propuesta (sin afirmar seguridad médica).
3. Desactivar «Activar avisos automáticos sugeridos», guardar: debe volver a la programación manual.
4. Desconectar internet, actualizar pronóstico: el historial puede mostrar datos antiguos pero **no debe crear nuevas alertas basadas en pronóstico antiguo**.
5. Pulsar «Generar aviso de prueba», luego «Entendido» o «Recordarme después»; revisar historial.
6. Cambiar distrito en perfil: debe volver a obtener información correspondiente al nuevo distrito.

## Limitaciones
- Open-Meteo utiliza pronósticos modelados y coordenadas aproximadas por distrito; NO son mediciones oficiales de SENAMHI ni mediciones in situ.
- La temperatura ambiente y el índice UV NO representan WBGT ni estiman períodos seguros de trabajo.
- Se requerirán notificaciones push, permisos y servicio adicional para alertas al cerrar la página.
- La hora local se interpreta mediante `America/Lima`.
