# Corrección: preparación de agua y lugar de sombra

## Cambios de interacción
- **Mi plan de hoy** muestra dos confirmaciones independientes al comienzo: preparación del agua para esa fecha y lugar de sombra guardado.
- **Agua antes de salir** conserva su casilla en el propio plan. Se guarda por jornada; si cambia la fecha de la jornada, debe volver a confirmarse.
- **Elegir lugar de sombra** abre la nueva pantalla **Mi lugar de sombra**, sin mezclarla con los ajustes de hidratación o alertas.
- El lugar se guarda al pulsar **Guardar lugar de sombra**, vuelve al plan y se refleja en el resumen y la tarjeta de sombra.
- **Configurar alertas** solo modifica preferencias de avisos y conserva tanto el estado de agua como la sombra previamente guardados.
- La sombra guardada también queda disponible para los recordatorios meteorológicos según las condiciones del plan.

## Pruebas manuales de aceptación
1. Ir a **Mi plan de hoy**: comprobar que aparezcan los estados de agua y sombra.
2. Marcar **Ya tengo agua para esta jornada** y verificar que se actualicen tanto la tarjeta como el resumen.
3. Pulsar **Elegir lugar de sombra**: debe abrir únicamente el formulario de sombra, sin la casilla de agua.
4. Elegir **Árbol o parque**, escribir **Árbol frente al mercado** y pulsar **Guardar lugar de sombra**.
5. Verificar que el plan muestre **Sombra: Árbol frente al mercado** y que el texto de la tarjeta incluya el tipo guardado.
6. Recargar la web; el lugar de sombra debe persistir y el agua debe continuar marcada para la misma jornada.
7. Entrar a **Configurar alertas**, cambiar una preferencia y guardar. Confirmar que el agua y el lugar no desaparezcan.
8. Volver a **Mi lugar de sombra**, modificarlo, guardar y comprobar que el nuevo lugar sustituya al anterior.

**Nota:** los lugares de sombra son registrados por el propio trabajador, no verificados por un servicio de mapas. Los datos se almacenan en el navegador actual.
