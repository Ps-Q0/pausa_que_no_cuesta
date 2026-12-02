# Cierre funcional — candidato a versión final

## Alcance
La interfaz se concentra en clima de un vistazo, plan, preparación de agua, alternativa de sombra y alertas.

## Comprobaciones manuales
1. Crear perfil y comprobar la zona.
2. Consultar clima en Inicio, con hora y fuente en Más información.
3. Ir a Mi plan de hoy y verificar la franja de mayor calor cuando hay datos vigentes.
4. Marcar «Ya tengo agua para hoy». Recargar; debe conservarse solo para el día de Lima actual.
5. Elegir un tipo de sombra, indicar un punto conocido y guardar; volver al plan y comprobar el resumen.
6. Probar aviso, atender y posponer.
7. Cambiar oficio y verificar recomendaciones.
8. Poner Network Offline y pulsar Actualizar; debe aparecer estado de error o copia guardada.
9. Comprobar comportamiento en pantalla de 390 px y el menú móvil.

## Limitaciones que NO deben declararse completas
- HU-044 menciona fuente oficial. Los datos proceden de Open-Meteo y no de SENAMHI. Es implementación parcial respecto de ese criterio.
- El mapa de puntos de descanso no es parte de HU-017, que pide guardar una alternativa de sombra cercana; no está construido en esta versión.
- La pausa de 10 a 15 minutos es una referencia organizativa de la historia del informe, NO una duración médicamente segura ni una pauta calculada con WBGT. Los intervalos de aviso son orientativos.
- Los sonidos y avisos requieren página abierta y permisos/condiciones del navegador.
- Esta entrega requiere evaluación de tareas con usuarios para afirmar usabilidad, no basta con pasar pruebas de lógica.
