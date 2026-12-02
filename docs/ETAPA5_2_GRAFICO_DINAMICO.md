# Etapa 5.2 — Panel de clima dinámico

- Gráfico de cinco horas: hora actual (redondeada hacia abajo) y cuatro horas anteriores. Por ejemplo, a las 22:35: 18:00, 19:00, 20:00, 21:00 y 22:00.
- No se restringe al horario laboral; este sigue usándose solo para plan y avisos.
- Se solicita `past_days=1` a Open-Meteo para cubrir las horas del día anterior cuando la ventana cruza medianoche.
- Reloj de Lima destacado, centrado y actualizado cada minuto.
- Columna de datos: temperatura, sensación térmica, humedad y condición (WMO para nubosidad/lluvia; temperatura en otros casos).
- No se diagnostica riesgo de salud por temperatura ni por emoji.
- El gráfico muestra datos estimados horarios del modelo, NO mediciones de temperatura del usuario.
- Si no hay datos recientes, se conserva la indicación de falta de conexión o de copia antigua.

## Pruebas manuales

1. A las 22:xx de Lima debe aparecer un gráfico con las horas 18:00 a 22:00 cuando la API dispone de las cinco.
2. La ventana debe funcionar también después de la medianoche, por ejemplo de 21:00 del día anterior a 01:00.
3. Comprobar que la hora aparece centrada y con el tamaño mayor.
4. Verificar que haya una cuarta tarjeta con descripción (por ejemplo, «Nublado»).
5. Cambiar de distrito y comprobar que gráfico, temperatura y condición se actualicen sin afectar las alertas.
6. Probar Network → Offline y verificar que aparezca una advertencia de datos no actuales.
