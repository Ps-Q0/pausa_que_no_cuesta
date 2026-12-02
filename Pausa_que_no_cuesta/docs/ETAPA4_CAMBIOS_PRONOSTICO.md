# Etapa 4 — Cambios de pronóstico y mejoras de alarmas

## Cambios

- Comparación de dos consultas exitosas Open-Meteo para el mismo distrito y las horas restantes de la jornada. Si existe una variación de al menos 2 °C para una hora o un desplazamiento del máximo previsto de al menos 2 horas, se registra el cambio en **Historial y fuentes** y, si no hay otra alarma visible, se muestra una alerta.
- Esos umbrales son **criterios de interfaz académicos**, no umbrales médicos ni una evaluación de estrés térmico ocupacional.
- El horario de los recordatorios futuros se actualiza automáticamente con cada consulta meteorológica exitosa, como en etapa 3.
- La navegación izquierda permanece visible en escritorio al desplazar la página; en móvil conserva el menú desplegable.
- El sonido opcional es más notable y se repite cada 4,5 segundos **solo mientras el modal está abierto y la página visible**, hasta pulsar «Entendido», «Recordarme después» o «Silenciar esta alarma». El aviso permanece visible si se silencia.
- El navegador puede bloquear o suspender el audio. No se garantiza sonido si la pestaña está cerrada.

## Emergencias

**No se implementó el contacto automático con servicios de emergencia.** Un aviso no atendido no indica por sí mismo un accidente, y no debemos contactar emergencias sin consentimiento y una evaluación de seguridad adecuada. No usar este sitio como sistema de monitoreo o rescate.

## Pruebas de aceptación sugeridas

1. En escritorio, desplazarse varias pantallas y confirmar que la barra lateral permanece a la vista.
2. En móvil, confirmar que el menú desplegable sigue disponible.
3. En Configurar alertas, activar sonido, guardar y generar una alerta de prueba.
4. Comprobar repeticiones de sonido; «Silenciar esta alarma» detiene el sonido pero mantiene la ventana.
5. En otra alerta, probar «Entendido» y «Recordarme después»: ambos detienen las repeticiones.
6. Desactivar sonido y confirmar que no se reproduce.
7. Actualizar pronóstico del mismo distrito y revisar Historial y fuentes; si no hubo cambios relevantes, no debe aparecer una notificación artificial.
8. Cambiar de distrito y comprobar que no se comparan pronósticos de ubicaciones distintas.
9. Sin Internet: no se generan alertas nuevas basadas en cambios no verificados.

Las comparaciones de umbral deben probarse además con datos controlados en JavaScript: los pronósticos reales no garantizan cambios durante las pruebas.
