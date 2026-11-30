class Ciclista {
    constructor(dorsal, nacionalidad, nacionalidadCodigo, nombre, apellidos, fechaNacimiento) {
        this.dorsal = dorsal;
        this.nacionalidad = nacionalidad;
        this.nacionalidadCodigo = nacionalidadCodigo;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.fechaNacimiento = fechaNacimiento;
    }

    getNombreCompleto() {
        return `${this.nombre} – ${this.apellidos}`;
    }

    getDorsal() {
        return this.dorsal;
    }

    getInformacionAdicional() {
        return `${this.fechaNacimiento}, ${this.nacionalidad}`;
    }
}

class Equipo {
    constructor (nombre,codigoUCI,pais){
        this.nombre = nombre;
        this.codigoUCI = codigoUCI;
        this.pais = pais;
        this.director = "";
        this.categoria = "";
        this.paginaWeb = "";
        this.alineacion = [];
    }
    rellenarAtributos() {
        this.director = "Imanol Erviti";
        this.categoria = "UCI WorldTeam";
        this.paginaWeb = "https://www.lavuelta.es/es/equipo/NCI/netcompany-ineos-cycling-team";
    }

    datosBasicos() {
        return `${this.nombre} (${this.codigoUCI})`;
    }

    getPais() {
        return this.pais;
    }

    getInformacionSecundaria() {
        return `<ul>
            <li>Director deportivo: ${this.director}</li>
            <li>Categoría: ${this.categoria}</li>
        </ul>`;
    }

    getPaginaWeb() {
        const parrafo = document.createElement("p");
        const enlace = document.createElement("a");
        enlace.href = this.paginaWeb;
        enlace.textContent = "Ficha del equipo en La Vuelta";
        parrafo.appendChild(enlace);
        document.querySelector("main > section").appendChild(parrafo);
    }

    async leerEquipo() {
        const respuesta = await fetch("js/lavuelta.json");
        const datos = await respuesta.json();
        const equipoLeido = datos.equipos.find(dato =>
            dato.codigo_uci === this.codigoUCI || dato.nombre === this.nombre
        );
        this.alinearCiclistas(equipoLeido);
    }

     alinearCiclistas(equipoLeido) {
        equipoLeido.corredores.forEach(corredor => {
            this.alineacion.push(new Ciclista(
                corredor.dorsal,
                corredor.nacionalidad,
                corredor.nacionalidad_codigo,
                corredor.nombre,
                corredor.apellidos,
                corredor.fecha_nacimiento
            ));
        });
    }

    mostrarAlineacion() {
        const seccionAlineacion = document.querySelector("main > section:last-of-type");
        this.alineacion.sort((a, b) => a.getDorsal() - b.getDorsal());

         this.alineacion.forEach(ciclista => {
            const articulo = `<article>
                <h4>${ciclista.getNombreCompleto()}</h4>
                <img src="multimedia/ciclista-generico.png"
                     alt="Icono genérico de un ciclista"
                     width="128"
                     height="128" />
                <p>${ciclista.getDorsal()}</p>
                <p>${ciclista.getInformacionAdicional()}</p>
            </article>`;

            seccionAlineacion.insertAdjacentHTML("beforeend", articulo);
        });
    }

}
const equipo = new Equipo("NETCOMPANY INEOS CYCLING TEAM", "NCI", "Reino Unido");
equipo.rellenarAtributos();

const seccion = document.createElement("section");
const encabezado = document.createElement("h3");
encabezado.textContent = `${equipo.datosBasicos()} - ${equipo.getPais()}`;
seccion.appendChild(encabezado);
seccion.insertAdjacentHTML("beforeend", equipo.getInformacionSecundaria());

document.querySelector("main > h2").insertAdjacentElement("afterend", seccion);
equipo.getPaginaWeb();
equipo.leerEquipo().then(() => equipo.mostrarAlineacion());

