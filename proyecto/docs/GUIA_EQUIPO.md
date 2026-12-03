> **Nota de cierre:** el proyecto quedó completo con los módulos de perfil, clima, plan, alertas, salud, ayuda y descanso. El espacio de ejemplo «Otro módulo del equipo» (`team.js`) se retiró; esta guía se conserva solo como registro del proceso.

# Guía para integrantes del equipo

## Acuerdo de integración

La idea es que cada integrante modifique **su propio archivo** en `js/modules/` y, cuando sea necesario, su propia sección `<section class="page">` en `index.html`. Todos comparten un único menú, el mismo perfil y la misma hoja CSS. Evita copiar de nuevo todo el proyecto o duplicar el menú.

### Ejemplo de integración en cuatro pasos

**Paso 1:** agrega un botón al menú lateral de `index.html`:

```html
<button class="nav-link" type="button" data-page="mi-modulo">Mi nueva función</button>
```

**Paso 2:** agrega una sección al final de `<main>`:

```html
<section class="page" id="mi-modulo" hidden>
  <div class="heading"><h1>Mi nueva función</h1></div>
  <div class="card"><p id="resultado-mi-modulo">Contenido de ejemplo</p></div>
</section>
```

**Paso 3:** crea `js/modules/mi-modulo.js`:

```javascript
Pausa.miModulo = {
    iniciar: function () {
        Pausa.router.registrar('mi-modulo', function () {
            var perfil = Pausa.perfil.obtener();
            Pausa.texto('resultado-mi-modulo', perfil ? perfil.oficio : 'No hay perfil');
        });
    }
};
```

**Paso 4:** agrega `<script src="js/modules/mi-modulo.js" defer></script>` antes de `js/app.js` y `Pausa.miModulo.iniciar();` dentro del DOMContentLoaded de `js/app.js`.

## Variables compartidas

- `Pausa.perfil.obtener()` devuelve el perfil actual o `null`.
- `Pausa.router.ir('plan')` abre una pantalla por ID.
- `Pausa.router.registrar('pantalla', funcion)` ejecuta código al abrir una pantalla.
- `Pausa.store.leer('clave', valorPorDefecto)` lee datos locales.
- `Pausa.store.guardar('clave', valor)` guarda datos locales.
- `Pausa.texto('id', texto)` escribe texto de manera segura en un elemento.

## Reglas de trabajo

1. Cada integrante utiliza un nombre de archivo y nombres de IDs propios para evitar duplicados.
2. Nunca repetir `<script src="...">` ni reescribir `window.Pausa` desde cero.
3. No cambiar los IDs del perfil ni del módulo de alertas sin coordinarlo.
4. Mantener el JS de cada módulo separado de los demás.
5. Probar en móvil y escritorio, y comprobar que perfil/alertas siguen funcionando.
6. Subir commits identificables por módulo y hacer respaldo antes de fusionar cambios.
7. **No incluir códigos de historias de usuario en las pantallas**, sí en la documentación de trazabilidad.
8. No afirmar conexión a SENAMHI hasta verificar realmente una fuente oficial, vigencia y permiso de consumo.

## GitHub recomendado

Crear una rama por integrante (ej. `modulo-alertas`, `modulo-equipo-2`) y unir cambios con Pull Requests cuando sea posible. Mantener `main` siempre ejecutable. Para GitHub Pages, subir `index.html` a la raíz y publicar la rama principal carpeta `/ (root)`.
