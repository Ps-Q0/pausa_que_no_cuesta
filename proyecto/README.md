# Pausa que no cuesta — versión final

## Cómo ejecutar

1. Abrir esta carpeta en **Visual Studio Code**.
2. Abrir `index.html` con **Live Server** o publicarlo en **GitHub Pages** (el archivo `.nojekyll` ya está incluido). Evita abrirlo con doble clic: el mapa y la ubicación del dispositivo necesitan `http://localhost` o `https://`.
3. Registrar perfil y guardar configuración de avisos.
4. Probar la ventana de aviso con el botón **Generar aviso de prueba**.

Sin instalación de paquetes, sin React, sin SQL y sin servidor de backend.

## Estructura

- `index.html`: pantallas y navegación compartidas.
- `css/styles.css`: diseño responsive y paleta original.
- `js/core/store.js`: acceso a `localStorage`, usando prefijo `pqn_`.
- `js/core/router.js`: muestra y oculta las pantallas mediante `data-page`.
- `js/modules/profile.js`: perfil, horario y datos comunes del trabajador.
- `js/modules/weather.js`: consulta Open-Meteo, muestra condiciones actuales estimadas, humedad, sensación térmica y mayor temperatura prevista durante el horario declarado.
- `js/modules/alerts.js`: recordatorios ordinarios, ventanas, posponer, historial.
- `js/modules/health.js`: síntomas y ayuda inicial a terceros.
- `js/modules/ayuda.js`: ayuda urgente, señales de alarma, contactos de confianza y lectura accesible (texto grande, alto contraste, teclado).
- `js/modules/descanso.js`: mapa de lugares de descanso (Leaflet incluido en `lib/leaflet/`, sin claves de API).
- `css/ayuda.css`, `css/descanso.css`: estilos de esos dos módulos.
- `js/app.js`: inicia los módulos. No colocar aquí toda la lógica.
- `docs/GUIA_EQUIPO.md`: guía de integración usada durante el desarrollo (el proyecto se cerró sin más módulos).
- `docs/MODULO_AYUDA_URGENTE.md`, `docs/MODULO_MAPA_DESCANSO.md`: historias, criterios, decisiones y pruebas de esos módulos.
- `docs/PRUEBAS.md`: casos de prueba manuales y limitaciones actuales.

## Qué se implementó / qué no

Sí: perfil, plan general orientativo por oficio, preferencias, recordatorios cuando la página permanece abierta, aviso de demostración, atender/posponer, historial local, ayuda ante síntomas, responsive.

No: integración con SENAMHI, cálculos validados de estrés térmico, intervalos de descanso clínicamente u ocupacionalmente prescritos, notificaciones push con página cerrada, registro de usuarios en servidor, pruebas de campo con participantes, aceptación formal de todas las historias.

No mostrar etiquetas de historias de usuario en interfaz. Los IDs quedan exclusivamente en documentación académica.

## Advertencia

Este es un prototipo académico, no una herramienta médica certificada. Si hay síntomas graves, detener actividad y solicitar ayuda urgente. Los recordatorios generales no significan que las condiciones de trabajo sean seguras.

## Etapa 1: Clima real en la página principal

- Al abrir la web se consultan condiciones actuales **estimadas por Open-Meteo** para coordenadas aproximadas del distrito registrado. No es una lectura de sensor ni una fuente oficial del Perú.
- Se usan temperatura, sensación térmica y humedad; el pronóstico horario permite mostrar la temperatura ambiental más alta dentro de la jornada. **No es una evaluación de riesgo térmico laboral ni una regla para descansar.**
- Para los distritos reconocidos se usan coordenadas aproximadas en `js/modules/weather.js`. Si se introduce un distrito desconocido se usa **Lima centro**, avisándolo en pantalla. No usamos geolocalización precisa.
- Botón «Actualizar clima». La consulta automática reutiliza información durante 20 minutos para evitar peticiones innecesarias. La web abierta revisa periódicamente.
- Sin internet: solo puede verse la última consulta guardada, rotulada expresamente como «NO actual». No se programan alarmas por ese dato.
- **Siguiente etapa:** generación automática de alertas usando información meteorológica y criterios preventivos validados. Los recordatorios existentes siguen siendo generales.
- **Crédito de datos:** [Open-Meteo](https://open-meteo.com/) (CC BY 4.0). Uso académico no comercial.
- Se recomienda ejecutar con **Live Server**, no abriendo el HTML como `file://`.


## Actualización: perfil separado
La pantalla principal es **Inicio · Clima** y el perfil está en **Mi perfil**. El lugar de trabajo se elige desde un desplegable alimentado por las zonas soportadas por `weather.js`. Consulta `docs/CAMBIOS_PERFIL.md`.


## Etapa 2 — Plan personalizado
Se añadió `js/modules/planning.js` para comparar pronósticos horarios dentro del turno y mostrar recomendaciones por oficio y movilidad. Ver `docs/ETAPA2_PLAN_AUTOMATICO.md`. Las alarmas basadas en el pronóstico todavía no se activan automáticamente.


## Etapa 3: alarmas automáticas
Ver `docs/ETAPA3_ALERTAS_AUTOMATICAS.md`. El modo automático se activa por defecto y puede desactivarse en Configurar alertas.


## Etapa 3.1 — Experiencia de avisos
Se añadió sonido opcional con Web Audio API, botón de prueba y modal adaptado a móviles. Ver `docs/ETAPA3_1_EXPERIENCIA_ALERTAS.md`. El sonido está desactivado por defecto y puede ser restringido por el navegador.


## Etapa 4

Consulte `docs/ETAPA4_CAMBIOS_PRONOSTICO.md`. Incluye comparación de pronósticos, alarmas sonoras repetidas y menú lateral fijo en escritorio. La detección del cambio se basa en estimaciones Open-Meteo, no sensores locales ni una clasificación clínica.


## Etapa 5 — Validación y correcciones

Revisa `docs/ETAPA5_MATRIZ_ACEPTACION.md` y `docs/ETAPA5_RESULTADOS_PRUEBAS.md`. Se corrigieron la antigüedad del pronóstico, el cambio de distrito durante consultas y la navegación al atender avisos, además de priorizar avisos pospuestos. Las pruebas lógicas automatizadas se encuentran en `tests/pruebas_etapa5.cjs` y pueden ejecutarse con `node tests/pruebas_etapa5.cjs`.

**Verificación:** 17 pruebas de lógica pasaron. Las pruebas completas de navegador requieren abrir el proyecto en Live Server localmente; el entorno de prueba impidió navegar a orígenes locales.


## Corrección del panel 5.3

La versión 5.2 tenía estilos y funciones para la gráfica, pero su `index.html` no contenía el elemento SVG ni la cuarta tarjeta. Esa omisión impedía que la gráfica se mostrara. Esta versión agrega los elementos faltantes y conserva perfil, clima, planificación y alertas.

Para probar: abre este `index.html` mediante Live Server; en Inicio deben aparecer cuatro tarjetas a la izquierda, reloj y gráfica a la derecha. Comprueba Network > Offline para la advertencia de datos guardados.


## Etapa 5.4
- Simplificación del panel climático principal.
- Tarjeta “Pico de calor” en la columna izquierda.
- Sección “Más información” con guía de uso y datos de la fuente meteorológica.
- Botón de ayuda (?) en el panel climático.


## Corrección de agua y sombra
- La elección de sombra ahora tiene pantalla y botón de guardado propios.
- La configuración de avisos ya no mezcla el formulario de sombra con la casilla de agua.
- En Mi plan de hoy se ve la confirmación de agua para la fecha de la jornada y el lugar de sombra persistente.
- La configuración de alarmas conserva esos datos; no los borra al guardar.
