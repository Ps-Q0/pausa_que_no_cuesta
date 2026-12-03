// ORIENTACIÓN INICIAL: conservada como módulo compartido del prototipo original.
Pausa.salud = {
    iniciar: function() {
        var casillas=document.querySelectorAll('.symptom');
        function revisar() {
            var grave=document.querySelector('.symptom[value="grave"]').checked;
            var alguno=document.querySelectorAll('.symptom:checked').length>0;
            var cuadro=document.getElementById('symptom-result');
            cuadro.classList.toggle('notice-danger',grave);
            cuadro.classList.toggle('notice-warning',!grave);
            if (grave) cuadro.textContent='POSIBLE EMERGENCIA. Si hay confusión, desmayo o convulsiones, detén la actividad y solicita ayuda médica urgente. Llama al 106. No esperes un recordatorio.';
            else if (alguno) cuadro.textContent='Detén el esfuerzo, busca un lugar fresco y pide apoyo. Si los síntomas son intensos, persistentes o empeoran, solicita atención médica.';
            else cuadro.textContent='Selecciona un síntoma para consultar una orientación inicial.';
        }
        for (var i=0;i<casillas.length;i++) casillas[i].addEventListener('change',revisar);
    }
};
