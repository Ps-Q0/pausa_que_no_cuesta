# Módulo: Ayuda urgente y lectura accesible (8 historias del integrante 2)

Los códigos de historia viven solo en este documento; no aparecen en la interfaz.

## Historias desarrolladas

| HU | Nombre | Dónde está | Cómo cumple los criterios |
|---|---|---|---|
| HU-19 | Notificación rápida a un contacto de confianza | «Ayuda urgente» + botón persistente | CA-01 contacto guardado (Mis contactos o formulario rápido). CA-02 mensaje con distrito del perfil (o «Lima») y estado, visible antes de enviar. CA-03 máximo 2 toques: botón persistente → «Avisar por WhatsApp». Sin contacto: se muestran SAMU/Bomberos y el formulario rápido. |
| HU-20 | Consultar señales de alarma | «Señales de alarma» | CA-01 lista en lenguaje llano (4 de cansancio, 5 de peligro). CA-02 amarillo/rojo + icono + texto + etiqueta «Marcada» (no depende solo del color). CA-03 botón persistente «Ayuda urgente» en todas las pantallas. Al marcar una señal roja se indica detener el trabajo y llamar al 106. |
| HU-22 | Acceder a instrucciones inmediatas | «Ayuda urgente» | CA-01 lista numerada de 4 pasos. CA-02 una sola pantalla, sin pestañas. CA-03 botones de 60 px (mínimo pedido: 44 px). |
| HU-23 | Llamar a un contacto de confianza | «Mis contactos de confianza» + «Ayuda urgente» | CA-01 hasta 2 contactos. CA-02 `tel:` abre el marcador del celular. CA-03 nombre y parentesco junto al botón. Sin contacto: ofrece registrarlo al instante o llamar a emergencias. |
| HU-26 | Acceder a un servicio de emergencia | «Ayuda urgente», barra en «Evaluar síntomas», «Límites» | CA-01 SAMU 106 y Bomberos 116. CA-02 barra destacada al inicio de «Evaluar síntomas». CA-03 `tel:` usa la red telefónica, no datos. |
| HU-27 | Alto contraste y texto grande | «Lectura y teclado» + «Mi plan de hoy» | CA-01 en el plan: cuerpo ≥ 16 px, títulos ≥ 20 px. CA-02 contrastes medidos: tinta/fondo del plan 14,1:1; gris secundario 5,7:1; modo alto contraste 17,0:1 y 12,6:1 (mínimo AA 4,5:1). CA-03 fondos crema `#F7F3EA`/`#F5F0E3`, sin blanco brillante. Escenario 2: casillas «Texto grande» y «Alto contraste», se guardan. |
| HU-33 | Usar la plataforma con teclado | Toda la aplicación | CA-01 foco visible (borde amarillo sobre el menú oscuro) y, al cambiar de pantalla, el foco pasa al título para no volver al inicio de la página. CA-02 todo es `<button>`, `<a>`, `<input>`: Enter/Espacio nativos. CA-03 enlace «Ir al contenido» ya existente. Se añadió `Esc` para cerrar el menú móvil. |
| HU-38 | Comprender los límites de la orientación | «Límites de la orientación» | CA-01 aviso de que no es diagnóstico ni tratamiento. CA-02 SAMU/Bomberos con llamada directa. CA-03 enlace en el pie de todas las pantallas y nota en «Evaluar síntomas». |

## Archivos

Nuevos: `js/modules/ayuda.js`, `css/ayuda.css`, `tests/pruebas_ayuda.cjs`, este documento.
Solo con líneas añadidas: `index.html` (enlace CSS, script, 4 botones de menú, 5 pantallas, botón persistente) y `js/app.js` (una línea: `Pausa.ayuda.iniciar();`).
Sin cambios (comprobado byte a byte): `profile.js`, `weather.js`, `planning.js`, `alerts.js`, `health.js`, `router.js`, `store.js`.
El módulo agrega la barra de emergencia y el aviso en «Evaluar síntomas» y el enlace del pie desde JavaScript, sin editar esos bloques de HTML.
Cambio visible en un módulo ajeno: `css/ayuda.css` fija letra mínima y fondo crema en `#plan` (exigido por HU-27). Hay que revisarlo con él.

## Limitaciones declaradas (para el informe)

- Una página web no puede enviar SMS/WhatsApp ni marcar sola. Se abre la aplicación con el mensaje listo y la persona pulsa «Enviar» o «Llamar». El criterio de «envío automático» queda cumplido solo en parte.
- `tel:` solo marca en dispositivos con telefonía; en computadora depende del programa de llamadas.
- El mensaje usa el distrito del perfil (ubicación aproximada), no geolocalización.
- Los contactos se guardan en el navegador (`localStorage`), no se envían a ningún servidor.

## Pruebas

Automáticas: `npm i jsdom` y luego `node tests/pruebas_ayuda.cjs` (43 comprobaciones, 0 fallos: funciones, recorrido y que las 11 pantallas anteriores abran).
Manuales pendientes (HCI): probar en un celular real, con 3 personas: (1) avisar a un contacto desde «Inicio» (esperado ≤ 2 toques); (2) identificar si una señal es roja o amarilla; (3) activar texto grande y leer el plan al aire libre; (4) recorrer con solo teclado. Anotar tiempos y errores.
