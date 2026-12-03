# Etapa 3.1 — Modal y sonido opcional

## Implementado
- Modal superpuesto en cualquier sección de la aplicación y adaptado a móvil (panel inferior).
- Sonido generado con Web Audio API, sin archivos de audio; un tono para recordatorios generales, dos para pronósticos, patrón diferenciado para emergencias.
- Casilla **Reproducir un sonido breve** desactivada por defecto, persistida en `localStorage` al pulsar Guardar configuración.
- Botón **Probar sonido** para activar manualmente Web Audio API y verificar volumen/permisos.
- Navegación de teclado con Tab dentro del modal y restauración del foco tras cerrarlo. Escape no lo descarta.
- Sin códigos de historias de usuario en la interfaz.

## Pruebas manuales
1. Ejecuta en Live Server. Entra a Configurar alertas. Pulsa Probar sonido: debe oírse un tono suave si el navegador lo permite.
2. Marca sonido y pulsa Guardar. En Centro de alertas, pulsa Generar aviso de prueba. Debe mostrarse el modal y oírse un tono.
3. Pulsa Entendido: debe cerrarse, abrir el centro de alertas y guardar la atención en historial.
4. Repite con Recordarme después: debe guardarse como pospuesta.
5. Desmarca sonido, guarda y genera otra alerta de prueba. El modal debe verse sin sonido.
6. En móvil, comprueba que el modal no se salga de la pantalla, que sea desplazable si es necesario y los botones tengan buen tamaño.
7. Con teclado usa Tab y Shift+Tab: el foco debe permanecer dentro del modal.
8. Recarga: la preferencia de sonido debe conservarse.

## Limitaciones
- Navegadores pueden bloquear el audio hasta una interacción previa con la página, y pueden silenciar pestañas en segundo plano.
- No hay reproducción con página cerrada, ni notificaciones push.
- El sonido no sustituye el aviso visual; usuarios con discapacidad auditiva pueden usar el modal.
- No usar auriculares a volumen alto durante actividades laborales.
