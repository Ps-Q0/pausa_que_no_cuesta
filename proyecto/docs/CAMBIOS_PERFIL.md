# Cambio de navegación: perfil separado del inicio

- Inicio ahora muestra el clima y accesos al plan y al perfil.
- Mi perfil está en una pantalla independiente, accesible desde el menú.
- El selector de distritos utiliza exclusivamente las zonas previstas por `js/modules/weather.js`.
- Si un perfil antiguo tiene un distrito no reconocido, se solicita elegir uno; ya no se acepta texto libre ni se cambia silenciosamente la ubicación.
- El guardado reutiliza `Pausa.perfil.obtener()` para el resto de módulos y sigue recalculando el pronóstico.

## Verificación manual
1. Abrir con Live Server sin perfil: Inicio muestra clima y botón Crear mi perfil.
2. Pulsar Crear mi perfil: solo se muestra el formulario; seleccionar Chorrillos y guardar.
3. Verificar que abre Mi plan de hoy y que el clima se recalcula para Chorrillos.
4. Regresar a Inicio y comprobar que aparece Editar mi perfil.
5. Editar el distrito a Comas y guardar. Verificar que el lugar cambia.
6. Cerrar y reabrir la página: el perfil permanece guardado y puede editarse.
7. Abrir Configurar avisos y Centro de alertas; comprobar que siguen funcionando.
8. Con conexión deshabilitada, el clima muestra estado no actualizado (no inventa datos).
