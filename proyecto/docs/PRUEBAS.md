# Pruebas manuales sugeridas (no ejecutadas con usuarios)

| Nº | Acción | Resultado esperado |
|---|---|---|
| 1 | Abrir sin datos guardados | Inicio muestra perfil editable y navegación funcional. |
| 2 | Guardar inicio 08:00 y fin 18:00 | Perfil se guarda y el plan muestra oficio y horario. |
| 3 | Guardar inicio >= fin | Mensaje de validación y no cambia de pantalla. |
| 4 | Recargar página | El perfil y configuración persisten. |
| 5 | Guardar preferencias | Aparecen próximos avisos según horario y frecuencia. |
| 6 | Pulsar «Generar aviso de prueba» | Aparece modal señalado como aviso simulado. |
| 7 | Pulsar «Entendido» | Cierra modal y añade entrada atendida al historial. |
| 8 | Generar otra prueba y «Recordarme después» | Cierra modal, registra aplazamiento y guarda fecha/hora. |
| 9 | Abrir historial | Muestra registros locales y fuente aún no conectada. |
| 10 | Marcar síntoma grave | Indicación de ayuda urgente y teléfono 106. |
| 11 | Borrar mis datos y recargar | No queda perfil, configuración ni historial. |
| 12 | Pantalla de 390px | Menú se abre/cierra y tarjetas se apilan verticalmente. |

## Límites que deben ser explícitos

- Los avisos temporizados dependen de que la página siga abierta. Se detienen si el navegador suspende la pestaña o está cerrado.
- Solo se programan recordatorios **generales** dentro del horario guardado y del mismo día; no alertas de calor basadas en sensores.
- No hay notificaciones de sistema (Push API) ni SMS/WhatsApp automáticos.
- No hay mediciones oficiales SENAMHI ni estimación WBGT integrada.
- La prueba manual no sustituye pruebas de aceptación con usuarios ni validación de criterios del handbook.

## Integración futura de SENAMHI

Revisar primero si existe un endpoint oficial accesible y apto para navegador, licencia, frecuencia, ubicación y formato. Si se usa backend/proxy, documentarlo. Solo activar avisos de cambios meteorológicos si se verifica fuente, antigüedad de datos y relación con la zona del trabajador. Nunca convertir grados de temperatura en «pausas obligatorias» sin un protocolo ocupacional válido.
