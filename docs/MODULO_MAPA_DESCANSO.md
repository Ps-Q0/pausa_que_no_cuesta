# Módulo: Mapa de lugares de descanso

Propuesta del equipo: un mapa donde la persona marca lugares de descanso. Los códigos de historia viven solo en este documento, no en la interfaz.

## Historias nuevas (continúan el Product Backlog después de HU-50)

Las 6 historias propuestas al inicio se consolidaron en 4 para que el total del proyecto quede en 24 (20 del backlog original + 4 nuevas). El texto completo, en el formato del informe, está en `US_mapa_formato_informe.docx`.

| ID | Historia | MoSCoW | SP | Origen |
|---|---|---|---|---|
| HU-51 | Consultar mis lugares de descanso en el mapa | Must | 5 | Antes HU-051 y HU-056 |
| HU-52 | Marcar un lugar de descanso en el mapa | Must | 5 | Antes HU-052 |
| HU-53 | Editar o quitar un lugar de descanso | Should | 3 | Antes HU-053 |
| HU-54 | Ubicar el lugar de descanso más cercano | Should | 5 | Antes HU-054 y HU-055 |

Total: 18 puntos de historia.

### Criterios de aceptación y cómo se cumplen

| HU | Criterio | Implementación |
|---|---|---|
| 51 | CA-01 Una marca por lugar, distinguida por icono. | Iconos 🌳 💧 🚻 📍 con borde de color. |
| 51 | CA-02 Lista con nombre, tipo y nota; permite centrar el mapa en un lugar. | Lista «Mis lugares de descanso» con «Ver en el mapa». |
| 51 | CA-03 Mensaje cuando no hay lugares. | Texto de lista vacía. |
| 51 | CA-04 Aviso si el mapa no carga, lista operativa y otro mapa base. | Aviso tras 3 errores de carga, pantalla de respaldo sin Leaflet y botón de capas. |
| 52 | CA-01 Marcar tocando, en el centro o (sin mapa) en la ubicación actual; marca arrastrable. | Botones «Marcar tocando el mapa», «Marcar en el centro del mapa» y «Marcar mi ubicación actual». |
| 52 | CA-02 Tipo con valor por defecto; nombre y nota opcionales. | Formulario de 3 campos; sin nombre usa el tipo. |
| 52 | CA-03 Guardado solo en el dispositivo; máximo 50. | `Pausa.store`; aviso al llegar al máximo. |
| 53 | CA-01 Editar nombre, tipo y nota desde la lista o el globo. | Botón «Editar». |
| 53 | CA-02 Confirmación antes de quitar. | Doble toque «¿Seguro? Toca de nuevo» (4 s). |
| 53 | CA-03 Mapa y lista se actualizan al instante. | Se vuelven a pintar tras guardar o quitar. |
| 54 | CA-01 La ubicación se pide solo al pulsar el botón y no se guarda. | `getCurrentPosition` únicamente en el clic; solo vive en memoria. |
| 54 | CA-02 Lista ordenada por cercanía con distancia y «más cercano». | Fórmula de Haversine en el dispositivo. |
| 54 | CA-03 Mensaje claro si se niega el permiso. | «No diste permiso de ubicación…». |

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
