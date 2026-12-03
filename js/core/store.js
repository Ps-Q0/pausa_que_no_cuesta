// BASE COMPARTIDA: un espacio de nombres evita choques entre archivos del equipo.
window.Pausa = window.Pausa || {};
Pausa.store = {
    leer: function (clave, valorDefecto) {
        try {
            var texto = localStorage.getItem('pqn_' + clave);
            return texto === null ? valorDefecto : JSON.parse(texto);
        } catch (error) {
            return valorDefecto;
        }
    },
    guardar: function (clave, valor) {
        try {
            localStorage.setItem('pqn_' + clave, JSON.stringify(valor));
            return true;
        } catch (error) {
            return false;
        }
    },
    borrarTodo: function () {
        var claves = Object.keys(localStorage);
        for (var i = 0; i < claves.length; i++) {
            if (claves[i].indexOf('pqn_') === 0) localStorage.removeItem(claves[i]);
        }
    }
};
Pausa.texto = function (id, valor) {
    var elemento = document.getElementById(id);
    if (elemento) elemento.textContent = valor;
};
