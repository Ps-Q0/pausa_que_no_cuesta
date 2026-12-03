# Etapa 5 — Matriz de verificación de las 12 User Stories

**Criterio de lectura:** una historia solo puede marcarse como **Validada** tras pasar sus criterios de aceptación reales del informe y una prueba funcional en el navegador. Este documento es una auditoría técnica del módulo, no una constancia de pruebas con usuarios finales. No se ha utilizado el informe actualizado que contiene las HU-049/050, por lo que sus criterios deben contrastarse con el texto exacto del equipo.

| HU | Función esperada | Evidencia actual en código | Evaluación técnica | Comprobación manual sugerida |
|---|---|---|---|---|
| HU-009 | Consultar plan del día | `planning.js`, vista Plan | Implementada; validación manual pendiente | Guardar perfil y confirmar fecha y recomendaciones |
| HU-011 | Consultar horas de mayor calor | Cálculo de máximo/mínimo en `planning.js` | Parcial: no define franja horaria continua | Ver tabla y comprobar horas extremas |
| HU-013 | Consultar recomendaciones | Consejos por oficio y movilidad en `planning.js` | Implementada; validación manual pendiente | Comparar ambulante, obrero y reciclador |
| HU-015 | Organizar pausas | Sugerencia general dentro de `alerts.js` | Parcial: no existe plan de pausas laboral individual validado | Revisar avisos automáticos para diferentes horarios |
| HU-016 | Preparar agua | Alerta al comienzo si no se marcó agua lista | Parcial: solo si web está abierta a la hora | Probar checkbox y alertas con dos estados |
| HU-017 | Identificar sombra | Consejos generales y preferencias | Parcial: no existe todavía mapa de puntos guardados | Confirmar sugerencias según movilidad |
| HU-032 | Elegir recordatorios | Preferencias y modo automático en `alerts.js` | Implementada; validación manual pendiente | Desactivar tipos y confirmar programación |
| HU-043 | Actualizar pronóstico | `weather.js`, botones y consulta periódica | Implementada con Open-Meteo; validar conectividad | Actualizar y revisar hora del dato |
| HU-044 | Ver fuente oficial y estado | Fuente y vigencia en pantalla Historial | Parcial: **no utiliza SENAMHI** | Comprobar atribución Open-Meteo y fallo de conexión |
| HU-045 | Consultar cambios relevantes | `compararPronosticos` e historial | Implementación básica; validación manual pendiente | Probar cambio ≥2 °C y cambio de distrito |
| HU-049 | Recibir alertas automáticas | `calcularPrograma`, modal y revisión periódica | Implementada solo con página abierta; validación manual pendiente | Simular hora próxima y revisar no duplicados |
| HU-050 | Gestionar una alerta | Entendido, posponer, silenciar, historial | Implementación básica; falta verificación de escenarios prioritarios | Probar botones, teclado, cierre y sonido |

## Limitaciones que deben constar en la entrega

- Los datos meteorológicos son **pronósticos estimados de Open-Meteo**, no de SENAMHI ni mediciones directas en el lugar de trabajo.
- Las alertas funcionan **solo mientras la aplicación esté abierta**. No son notificaciones push en segundo plano.
- Los intervalos de recordatorios son reglas de demostración, **no** prescripciones médicas ni tiempos de descanso seguros.
- El módulo de puntos de descanso sobre un mapa se ha pospuesto y no debe darse por implementado.
- No existe llamada automática a emergencias por falta de respuesta; esa inferencia sería insegura.

## Evidencias para capturar en el informe

1. Crear/editar perfil con validación de distrito y horario.
2. Inicio con clima y fuente, hora de actualización.
3. Plan con pronóstico horario y recomendaciones diferentes por oficio.
4. Programación automática y preferencias guardadas.
5. Modal de alerta visible con sonido opcional y silenciar.
6. Posposición, entendido e historial.
7. Estado sin conexión (no anunciar datos antiguos como actuales).
8. Menú lateral fijo al desplazarse en escritorio.
9. Historial de cambios de pronóstico; si no hay cambios reales, usar prueba controlada y rotularla como simulación.

## Regla de documentación

Mantener historias y códigos HU en el informe y en esta matriz. **No mostrarlos en las pantallas de la aplicación.** Para marcar «validada» cada fila se necesita un resultado real del navegador y su captura.
