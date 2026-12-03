# Etapa 2 — Plan automático con clima real

## Qué se implementó

- Al tener un perfil guardado, se consultan datos horarios ya descargados de Open-Meteo y se muestran recomendaciones por oficio y movilidad.
- El inicio muestra hasta tres recomendaciones; «Mi plan de hoy» muestra las recomendaciones completas y una tabla del pronóstico durante la jornada.
- Se compara la mayor y menor temperatura **dentro del horario del trabajador**. Son comparaciones relativas, no un cálculo de riesgo térmico seguro.
- Si la jornada del día terminó, el sistema utiliza el pronóstico de la jornada siguiente (si está disponible).
- Cuando no hay conexión o la información es antigua, el módulo no finge que los datos son actuales: ofrece precauciones generales.
- Los códigos de historias de usuario no aparecen en las pantallas.

## Qué NO se implementó

- Alarmas generadas automáticamente según el pronóstico (etapa 3).
- Diagnóstico de enfermedades por calor, índice WBGT ni cálculo de minutos obligatorios de descanso.
- Mapa de puntos de descanso (módulo posterior).
- Fuente SENAMHI; esta etapa utiliza Open-Meteo y muestra la atribución correspondiente.

## Navegación y estructura

- `js/modules/profile.js`: lee/guarda datos del trabajador.
- `js/modules/weather.js`: solicita datos por distrito y muestra datos actuales.
- `js/modules/planning.js`: **nuevo**; interpreta pronóstico horario y muestra recomendaciones.
- `js/modules/alerts.js`: recordatorios anteriores sin cambiar (no integrados todavía con pronóstico).
- `js/core/router.js`: controla las pantallas sin recargar el documento.

`weather.js` llama a `Pausa.plan.actualizar()` tras actualizar el contenido del pronóstico. `planning.js` no realiza peticiones a Internet ni guarda datos sensibles adicionales.

## Pruebas manuales sugeridas

1. Abre Live Server, crea perfil de «reciclador», horario 08:00–18:00, distrito Chorrillos. Comprueba el clima y las recomendaciones del inicio.
2. Abre «Mi plan de hoy». Comprueba que la tabla tenga horas dentro de la jornada, y que los máximos / mínimos coincidan con esa tabla.
3. Cambia a «obrero» y verifica que cambie el texto de recomendaciones.
4. Cambia a trabajador itinerante y verifica la recomendación para desplazamientos.
5. Prueba un horario corto (p. ej., 08:00–10:00). No deben aparecer datos de otras horas.
6. Después de la jornada laboral, el plan mostrará la jornada siguiente cuando exista pronóstico horario.
7. Sin Internet, pulsa «Actualizar clima» y comprueba que no muestre pronósticos viejos como actuales.
8. Verifica que «Configurar avisos», «Centro de alertas» y «Evaluar síntomas» sigan funcionando.

## Fuentes

- API Open-Meteo: https://open-meteo.com/en/docs
- NIOSH sobre prevención del calor laboral: https://www.cdc.gov/niosh/heat-stress/recommendations/
