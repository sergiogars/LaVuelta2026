class Noticias {
    constructor(busqueda) {
        this.busqueda = busqueda;
        this.url = "https://api.thenewsapi.com/v1/news/all";
    }

    async buscar() {
        const parametros = new URLSearchParams({
            api_token: "Euxv86muwAADhhmGpeRkr8UGmdaJWLulSaLQkcrd",
            search: this.busqueda,
            language: "es",
            published_after: "2026-01-01",
            published_before: "2027-01-01"
        });

        try {
            const respuesta = await fetch(`${this.url}?${parametros}`);

            if (!respuesta.ok) {
                throw new Error(`El servicio ha respondido con HTTP ${respuesta.status}.`);
            }

            const datos = await respuesta.json();
            this.procesarInformacion(datos);
        } catch (error) {
            $("main > section").append(
                $("<p></p>").text("No se han podido cargar las noticias.")
            );
            console.error(error.message);
        }
    }

    procesarInformacion(datos) {
        const seccion = $("main > section");

        if (datos.data.length === 0) {
            seccion.append(
                $("<p></p>").text("No se han encontrado noticias para esta búsqueda.")
            );
            return;
        }

        const lista = $("<ul></ul>").appendTo(seccion);

        for (const noticia of datos.data) {
            const elemento = $("<li></li>").appendTo(lista);

            $("<h3></h3>").text(noticia.title).appendTo(elemento);

            $("<p></p>")
                .text(noticia.description || noticia.snippet || "Entradilla no disponible.")
                .appendTo(elemento);

            $("<a></a>")
                .attr("href", noticia.url)
                .text(`Leer en ${noticia.source}`)
                .appendTo(elemento);
        }
    }
}

const noticias = new Noticias('("Vuelta a España" | "La Vuelta") + INEOS');
noticias.buscar();