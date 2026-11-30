class Formulario {
    constructor() {
        this.puntuacion = 0;
        document.querySelector('form button[type="submit"]')
            .addEventListener("click", this.analizar.bind(this));

        const ninguno = document.querySelector('input[name="hito-ninguno"]');
        const grupoHitos = ninguno.closest("fieldset");

        grupoHitos.addEventListener("change", event => {
            if (event.target === ninguno && ninguno.checked) {
                grupoHitos.querySelectorAll(
                    'input[type="checkbox"]:not([name="hito-ninguno"])'
                ).forEach(casilla => casilla.checked = false);
            } else if (event.target.checked) {
                ninguno.checked = false;
            }
        });
    }

    analizar(event) {
        event.preventDefault();
        const form = event.target.closest("form");
        this.puntuacion = 0;

        this.dureza = form.querySelector('input[name="dificultad"]').value;
        this.descripcion = form.querySelector('textarea[name="descripcion"]').value;
        this.usuario = form.querySelector('input[name="participante"]').value;

        if (form.querySelector('input[name="numero-etapa"]').value === "7") this.puntuacion++;
        if (form.querySelector('input[name="fecha-etapa"]').value === "2026-08-28") this.puntuacion++;
        if (form.querySelector('select[name="salida-etapa"]').value === "vall-alba") this.puntuacion++;
        if (form.querySelector('select[name="llegada-etapa"]').value === "valdelinares") this.puntuacion++;
        if (form.querySelector('input[name="tipo-etapa"]:checked')?.value === "montana") this.puntuacion++;

        const hito = nombre => form.querySelector(`input[name="hito-${nombre}"]`).checked;
        if (hito("puerto") && !hito("especial") && hito("sprint") &&
            hito("bonificado") && !hito("ninguno")) this.puntuacion++;

        if (Number(form.querySelector('input[name="longitud"]').value) === 149.8) this.puntuacion++;
        if (Number(form.querySelector('input[name="desnivel"]').value) === 3685) this.puntuacion++;

        this.calificar();
    }
    calificar() {
        document.querySelector("form + p")?.remove();

        const parrafo = document.createElement("p");
        parrafo.textContent = `${this.usuario} has obtenido ${this.puntuacion} puntos, la dureza que has asignado a la etapa es ${this.dureza} y tu descripción ${this.descripcion}`;

        document.querySelector("form").insertAdjacentElement("afterend", parrafo);
    }
}
const formulario = new Formulario();