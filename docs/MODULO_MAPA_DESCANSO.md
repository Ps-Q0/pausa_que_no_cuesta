# Módulo: Mapa de lugares de descanso

Propuesta del equipo: un mapa donde la persona marca lugares de descanso. Los códigos de historia viven solo en este documento, no en la interfaz.

## Historias nuevas (continúan la numeración del Product Backlog)

| ID | Historia | MoSCoW | SP |
|---|---|---|---|
| HU-051 | Como trabajador al aire libre, quiero ver un mapa con mis lugares de descanso, para saber adónde ir cuando necesite parar. | Must | 3 |
| HU-052 | Como trabajador, quiero marcar un lugar de descanso en el mapa (sombra, agua, baño u otro), para encontrarlo después. | Must | 5 |
| HU-053 | Como trabajador, quiero editar o quitar un lugar que marqué, para mantener el mapa al día. | Should | 3 |
| HU-054 | Como trabajador, quiero ver mi ubicación en el mapa solo cuando yo lo pida, para orientarme sin ceder mi privacidad. | Should | 3 |
| HU-055 | Como trabajador, quiero saber cuál es mi lugar de descanso más cercano, para llegar rápido. | Should | 3 |
| HU-056 | Como trabajador, quiero seguir viendo mi lista de lugares aunque el mapa no cargue, para no quedarme sin información. | Must | 2 |

Total: 19 puntos de historia. Si el equipo decide que no cuentan dentro de las 24 originales, hay que anotarlo en el informe.

### Criterios de aceptación y cómo se cumplen

| HU | Criterio | Implementación |
|---|---|---|
| 051 | CA-01 El mapa es visible sin desplazarse en un celular de 390 × 844. | Cabecera compacta en móvil; el mapa empieza antes de los 500 px de alto (probado). |
| 051 | CA-02 Cada lugar se distingue por icono y color de borde, no solo por color. | Iconos 🌳 💧 🚻 📍 con borde de color. |
| 051 | CA-03 Si no hay lugares, un mensaje explica cómo marcar el primero. | Texto de lista vacía. |
| 052 | CA-01 Se puede marcar tocando el mapa. | Botón «Marcar un lugar tocando el mapa» + toque. |
| 052 | CA-02 Hay una alternativa sin tocar el mapa (teclado, mano ocupada). | Botón «Marcar en el centro del mapa»; las marcas se pueden arrastrar para ajustarlas. |
| 052 | CA-03 Nombre y nota opcionales; el tipo es obligatorio con valor por defecto. | Formulario de 3 campos; si no hay nombre se usa el tipo. |
| 052 | CA-04 Máximo 50 lugares. | Aviso al llegar al máximo. |
| 053 | CA-01 Editar nombre, tipo y nota desde la lista o el globo del mapa. | Botón «Editar». |
| 053 | CA-02 Quitar pide confirmación. | Doble toque: «¿Seguro? Toca de nuevo» (4 s). |
| 054 | CA-01 La ubicación se pide solo al pulsar el botón. | `getCurrentPosition` únicamente en el clic. |
| 054 | CA-02 Si se niega el permiso, hay un mensaje claro y todo lo demás sigue funcionando. | Mensaje «No diste permiso…». |
| 054 | CA-03 La ubicación no se guarda. | Solo vive en memoria mientras la página está abierta. |
| 055 | CA-01 Con ubicación, la lista se ordena por cercanía y dice «El más cercano a ti». | Fórmula de Haversine en el propio dispositivo. |
| 056 | CA-01 Si el mapa base no carga, aparece un aviso y la lista sigue operativa. | Aviso tras 3 errores de carga de imágenes. |
| 056 | CA-02 Si la librería del mapa no carga, se puede marcar «mi ubicación actual» y guardarla. | Pantalla de respaldo. |

## Cuidado con las APIs (decisiones)

| Tema | Decisión |
|---|---|
| Librería del mapa | Leaflet 1.9.4 (licencia BSD-2) copiada en `lib/leaflet/`. No se carga desde un CDN: no hay dependencia externa de código ni clave. |
| Mapa base | Tres opciones sin clave elegibles desde el botón de capas: OpenStreetMap (calles), Esri calles y Esri satélite, todas con atribución. Se hizo así porque los servicios cambian: OpenStreetMap devolvió «403 Access blocked» al abrir la página sin Referer válido (archivo local) y CARTO pasó a exigir clave («API key required»). Con archivo local se empieza por Esri; con http/https, por OpenStreetMap; la elección se recuerda. Las condiciones de uso de cada proveedor deben revisarse si el proyecto se publica o se usa comercialmente. |
| Claves o cuentas | Ninguna. No hay Google Maps ni Mapbox. |
| Geocodificación | No se usa (los servicios gratuitos, como Nominatim, tienen límites estrictos). Los lugares se marcan en el mapa. |
| Ubicación del dispositivo | Solo al pulsar el botón; necesita HTTPS o localhost; no se guarda ni se envía. |
| Datos | Los lugares se guardan en el navegador (`localStorage` vía `Pausa.store`); no hay servidor. |
| Privacidad | CARTO ve qué zona se está mirando, porque descarga las imágenes. Está dicho en la pantalla. |
| Textos del usuario | Se muestran con `textContent`, nunca con `innerHTML`. |

## Cómo abrirlo
Con Live Server (`http://127.0.0.1:5500`) o GitHub Pages. Aun así, conviene no abrirlo con doble clic: la ubicación del dispositivo no funciona en `file://`.

## Archivos
Nuevos: `js/modules/descanso.js`, `css/descanso.css`, `lib/leaflet/`, `tests/pruebas_mapa.py`, este documento.
Con líneas añadidas: `index.html` (enlaces CSS y scripts, botón de menú, sección «mapa», enlace desde «Ayuda urgente») y `js/app.js` (`Pausa.descanso.iniciar();`).
Sin cambios: `profile.js`, `weather.js`, `planning.js`, `alerts.js`, `health.js`, `router.js`, `store.js`.

## Pruebas
`python3 tests/pruebas_mapa.py` (34 comprobaciones: funciones, marcar, editar, quitar, ubicación, permiso denegado, mapa base sin conexión, respaldo sin Leaflet) y `node tests/pruebas_ayuda.cjs` (43). Requieren `pip install playwright` + `playwright install chromium`, y `npm i jsdom`.

## Pendiente
- Probar con el mapa base real (en el entorno de pruebas no hubo internet, por lo que se verificó el aviso de falla y no la carga de imágenes).
- Probar en un celular real: toque, arrastre de marca y permiso de ubicación.
- Mover una marca ya guardada: hoy hay que quitarla y marcarla de nuevo.
