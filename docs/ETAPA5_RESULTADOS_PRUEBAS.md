# Etapa 5 — Informe de pruebas técnicas

## Alcance de esta versión

Proyecto recibido: etapa 4, módulo de alertas y clima para **Pausa que no cuesta**. No se han modificado las historias del informe ni las áreas del equipo. Se añadieron pruebas de lógica y correcciones puntuales.

## Pruebas automatizadas realizadas

**17/17 pruebas de lógica correctas**, mediante Node.js con dependencias del navegador simuladas. Ejecutar desde la raíz de la carpeta del proyecto:

```bash
node tests/pruebas_etapa5.cjs
```

Comprobaciones: pronóstico horario para la jornada, hora máxima, cambio de oficio, ausencia de perfil, clima no disponible, antigüedad de datos, distrito distinto, programación de recordatorios generales, programación asociada a pronóstico, respeto de horarios, agua preparada/no preparada, preferencias desactivadas, no duplicación de avisos emitidos, comparaciones entre ubicaciones, rechazo de datos antiguos como línea base y restricción de posposición en avisos de emergencia.

**Nota:** estas pruebas son unitarias de lógica; no prueban visualmente la aplicación ni la conectividad externa con Open-Meteo.

## Correcciones implementadas

1. **Vigencia meteorológica:** `planning.js` rechaza consultas de más de 45 minutos o cuya fecha no sea válida, en lugar de seguir usando el pronóstico como actual.
2. **Cambio de distrito durante la descarga:** `weather.js` verifica de nuevo la ubicación antes de publicar la respuesta.
3. **Datos guardados al fallar:** el pronóstico histórico se maneja como copia y no se modifica accidentalmente el objeto de respaldo.
4. **Sin mezcla visual de distritos:** el panel meteorológico no muestra métricas de un distrito distinto al que está seleccionado.
5. **Alertas pospuestas:** se comprueban antes de los nuevos recordatorios del mismo minuto.
6. **Navegación:** al atender/posponer una alerta el usuario permanece en su página anterior.
7. **Duplicados:** se evita agregar dos veces el mismo identificador de aviso a la lista de emitidos.
8. **Modal:** se evita desplazar el fondo mientras está abierto y se mejora el retorno del foco.

## Pruebas de navegador aún requeridas

Estas pruebas **no están marcadas como aprobadas**: aunque Chromium está disponible, el entorno bloqueó tanto el acceso local `http://127.0.0.1` como las rutas `file://`. Por tanto, no se pudo realizar una prueba funcional de navegador aquí:

| ID | Procedimiento | Resultado esperado | Marca después de probar |
|---|---|---|---|
| B01 | Abrir con Live Server | Inicio y menú funcionan sin errores de consola | [ ] |
| B02 | Crear perfil y cambiar distrito | Carga clima del nuevo distrito; no muestra el anterior | [ ] |
| B03 | Cambiar oficio y horario | Cambian recomendaciones y horas del plan | [ ] |
| B04 | Cortar internet y actualizar | Se informa el fallo y se distingue el dato guardado | [ ] |
| B05 | Abrir un aviso de prueba desde Inicio | Modal visible y fondo bloqueado | [ ] |
| B06 | Pulsar «Entendido» desde Inicio | Se cierra el modal y permanece en Inicio | [ ] |
| B07 | Pulsar «Recordarme después» | Se registra posposición sin avisos duplicados | [ ] |
| B08 | Activar audio y generar aviso | Tono audible si el navegador lo permite | [ ] |
| B09 | Silenciar aviso | Se detiene el sonido sin cerrar la alerta | [ ] |
| B10 | Usar teclado Tab / Shift+Tab en modal | Foco dentro del modal y restauración al cerrar | [ ] |
| B11 | Desplazar pantalla larga en escritorio | Menú lateral permanece visible | [ ] |
| B12 | Abrir en vista móvil | Modal y navegación utilizables | [ ] |
| B13 | Actualizar dos veces con pronóstico diferente | Registro solo de cambios relevantes y del mismo distrito | [ ] |

## Criterio de cierre

No se consideran «cumplidas formalmente» las 12 HU hasta contrastar la **última versión de sus criterios de aceptación** con el código, completar las pruebas de navegador y adjuntar evidencia. En particular, HU-011, HU-015, HU-016, HU-017 y HU-044 mantienen alcance parcialmente pendiente (consultar matriz). HU-049 no entrega notificaciones push con la pestaña cerrada, y HU-050 no autoriza llamadas automáticas a emergencias.
