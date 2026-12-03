# Pruebas de la etapa 1 — Datos meteorológicos

1. Abre `index.html` usando Live Server desde VS Code.
2. En **Inicio y perfil** revisa el bloque **Condiciones actuales estimadas**. Debe aparecer temperatura, sensación térmica, humedad y hora del dato. Si no hay conexión, se mostrará una advertencia y no números inventados.
3. Escribe `Chorrillos` como distrito y guarda el perfil; regresa a **Inicio y perfil** y comprueba que el bloque diga Chorrillos. La búsqueda usa coordenadas aproximadas, no GPS.
4. En **Mi plan de hoy** revisa la tarjeta **Horas de mayor calor**. Muestra la hora de temperatura ambiente máxima prevista *dentro de la jornada registrada*; no es un diagnóstico de estrés térmico.
5. Pulsa **Actualizar clima** y verifica que vuelva a consultar el servicio.
6. Desconecta Internet y pulsa **Actualizar clima**: la web debe advertir que los valores guardados **NO son actuales**.
7. Verifica **Centro de alertas**: por ahora sus recordatorios son generales; ningún aviso térmico se activa mediante el pronóstico en esta etapa.
8. Comprueba en móvil el menú y la tarjeta meteorológica.

**Diferencias entre datos:** `current.time` es la hora indicada por el modelo para las condiciones actuales estimadas; la fecha/hora de `Última consulta` es cuando el navegador obtuvo la información. Puede haber diferencia entre ambas.

**Limitaciones:** sin acceso oficial a SENAMHI, sin mediciones en el lugar de trabajo, sin notificaciones push, sin reglas de descansos médicos u ocupacionales. No se solicita ubicación precisa. Se usa Open-Meteo como fuente identificada, bajo sus condiciones de uso.
