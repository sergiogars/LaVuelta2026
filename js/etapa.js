class Etapa {
    constructor() {
        this.xml = null;
        this.selector = document.getElementById("archivoXML");
        this.selector.addEventListener("change", () => this.cargarArchivo());
    }

    cargarArchivo() {
        const archivo = this.selector.files[0];
        if (!archivo) {
            return;
        }

        const lector = new FileReader();

        lector.onload = () => {
            const documento = new DOMParser().parseFromString(
                lector.result, "application/xml"
            );

            if (documento.documentElement.localName !== "etapa" ||
                documento.getElementsByTagName("parsererror").length > 0) {
                this.selector.value = "";
                alert("Selecciona un archivo XML válido de una etapa.");
                return;
            }

            this.xml = documento;
            this.procesarXML();
        };

        lector.onerror = () => {
            this.selector.value = "";
            alert("No se ha podido leer el archivo seleccionado.");
        };

        lector.readAsText(archivo);
    }

    procesarXML() {
    this.actualizarTitulo();
    this.generarInformacionGeneral();
    this.generarClasificaciones();
    this.generarMultimedia();
    this.generarAltimetria();

    const cargador = new CargadorKML("xml/etapa.kml");
    cargador.leerArchivoKML();

    this.limpiarSelector();
}

    actualizarTitulo() {
        const raiz = $(this.xml.documentElement);
        const numero = raiz.children("numero").text();
        const recorrido = raiz.children("nombre").text();
        const fecha = raiz.children("fecha").text().split("-").reverse().join("/");

        $("main > h2").text(`Etapa ${numero}: ${recorrido} (${fecha})`);
    }

    generarInformacionGeneral() {
        const raiz = $(this.xml.documentElement);
        const seccion = $("<section></section>").appendTo("main");

        $("<h3></h3>").text("Datos").appendTo(seccion);
        const lista = $("<ul></ul>").appendTo(seccion);

        for (const [etiqueta, titulo] of [
            ["longitud_etapa", "Longitud"],
            ["desnivel", "Desnivel"]
        ]) {
            const dato = raiz.children(etiqueta);
            $("<li></li>")
                .text(`${titulo}: ${dato.text()} ${dato.attr("unidades")}`)
                .appendTo(lista);
        }

        const tiempo = this.formatearTiempo(raiz.children("tiempo_ganador").text());
        $("<li></li>").text(`Tiempo del ganador: ${tiempo}`).appendTo(lista);

        for (const [etiqueta, titulo] of [["salida", "Salida"], ["llegada", "Meta"]]) {
            const lugar = raiz.children(etiqueta);
            const coords = lugar.children("coordenadas");
            const latitud = coords.children("latitud").text();
            const longitud = coords.children("longitud").text();
            const altitud = coords.children("altitud");

            $("<li></li>").text(
                `${titulo}: ${lugar.children("lugar").text()}. ` +
                `Latitud: ${latitud}; longitud: ${longitud}; ` +
                `altitud: ${altitud.text()} ${altitud.attr("unidades")}.`
            ).appendTo(lista);
        }

        $("<h4></h4>").text("Referencias").appendTo(seccion);
        const referencias = $("<ul></ul>").appendTo(seccion);

        raiz.find("referencias > referencia").each(function () {
            const url = $(this).text().trim();
            const elemento = $("<li></li>").appendTo(referencias);

            $("<a></a>").attr({
                href: url,
                target: "_blank",
                rel: "noopener"
            }).text(url).appendTo(elemento);
        });
    }

    generarClasificaciones() {
        const raiz = $(this.xml.documentElement);
        const seccion = $("<section></section>").appendTo("main");
        $("<h3></h3>").text("Clasificaciones").appendTo(seccion);

        const tipos = [
            ["clasificacion_etapa", "Etapa"],
            ["clasificacion_general", "General"],
            ["clasificacion_equipos", "General por equipos"]
        ];

        for (const [etiqueta, titulo] of tipos) {
            $("<h4></h4>").text(titulo).appendTo(seccion);
            const lista = $("<ol></ol>").appendTo(seccion);

            for (const entrada of raiz.children(etiqueta).children()) {
                const fila = $(entrada);
                const nombre = fila.children("nombre").text().trim();
                const equipo = fila.children("equipo").text().trim();
                const diferencia = fila.children("diferencia").text().trim();

                let texto = nombre;
                if (equipo) {
                    texto += ` (${equipo})`;
                }
                if (diferencia) {
                    texto += `, a ${this.formatearTiempo(diferencia)}`;
                }

                $("<li></li>").attr("value", fila.attr("posicion"))
                    .text(texto).appendTo(lista);
            }
        }
    }

    formatearTiempo(duracion) {
        return duracion.replace(/^PT/, "")
            .replace("H", " h ")
            .replace("M", " min ")
            .replace("S", " s")
            .trim();
    }

    generarMultimedia() {
        const raiz = $(this.xml.documentElement);
        const seccion = $("<section></section>").appendTo("main");
        $("<h3></h3>").text("Multimedia").appendTo(seccion);

        raiz.find("fotografias > fotografia").each(function () {
            $("<img />").attr({
                src: $(this).attr("archivo"),
                alt: $(this).attr("descripcion")
            }).appendTo(seccion);
        });

        raiz.find("videos > video, sonidos > sonido").each(function () {
            const recurso = $(this);
            const medio = this.localName === "video"
                ? $("<video></video>")
                : $("<audio></audio>");

            medio.attr({
                src: recurso.attr("archivo"),
                controls: "controls",
                "aria-label": recurso.attr("descripcion")
            }).appendTo(seccion);
        });
    }

    generarAltimetria() {
        const seccion = $("<section></section>").appendTo("main");
        $("<h3></h3>").text("Altimetría").appendTo(seccion);

        $("<img />").attr({
            src: "xml/altimetria.svg",
            alt: "Perfil de altitud de la etapa 7, de Vall d’Alba a Aramón Valdelinares"
        }).appendTo(seccion);
    }

    limpiarSelector() {
        $("main > label[for='archivoXML']").remove();
        this.selector.remove();
    }
}

class CargadorKML {
    constructor(ruta) {
        this.ruta_kml = ruta;
        this.xml = null;
        this.puntos_kml = [];
        this.salida = null;
    }

    async leerArchivoKML() {
        try {
            const respuesta = await fetch(this.ruta_kml);

            if (!respuesta.ok) {
                throw new Error(`No se pudo leer el KML (HTTP ${respuesta.status}).`);
            }

            const texto = await respuesta.text();
            this.xml = new DOMParser().parseFromString(texto, "application/xml");

            this.procesarArchivoKML();
            this.insertarCapaKML();
        } catch (error) {
            $("<p></p>")
                .text("No se ha podido mostrar el mapa de la etapa.")
                .appendTo("main");
            console.error(error.message);
        }
    }

    procesarArchivoKML() {
        const coordenadas = this.xml.querySelector("LineString > coordinates");

        if (!coordenadas || !coordenadas.textContent.trim()) {
            throw new Error("El KML no contiene las coordenadas del recorrido.");
        }

        this.puntos_kml = coordenadas.textContent.trim().split(/\s+/).map(punto => {
            const [longitud, latitud] = punto.split(",").map(Number);
            return [latitud, longitud];
        });

        this.salida = this.puntos_kml[0];
    }

    insertarCapaKML() {
        const principal = document.querySelector("main");
        const seccion = $("<section></section>").appendTo(principal);

        $("<h3></h3>").text("Mapa dinámico").appendTo(seccion);

        const contenedor = document.createElement("div");
        contenedor.setAttribute("role", "region");
        contenedor.setAttribute("aria-label", "Mapa del recorrido de la etapa 7");
        seccion.append(contenedor);

        const mapa = L.map(contenedor).setView(this.salida, 12);

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(mapa);

        L.marker(this.salida, {
            alt: "Salida de la etapa 7",
            title: "Salida de la etapa 7"
        }).addTo(mapa);

        const recorrido = L.polyline(this.puntos_kml, {
            color: "#A32020"
        }).addTo(mapa);

        // Mantiene el centro en la salida y aleja el mapa hasta ver toda la etapa.
        const limites = recorrido.getBounds().pad(0.05);
        while (!mapa.getBounds().contains(limites) && mapa.getZoom() > 0) {
            mapa.setZoom(mapa.getZoom() - 1, { animate: false });
        }
    }
}

const etapa = new Etapa();