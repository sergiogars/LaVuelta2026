class Carrusel {
    constructor(busqueda) {
        this.busqueda = busqueda;
        this.actual = 0;
        this.maximo = 4;
        this.fotografias = [];
    }

    getFotografias() {
        const url = "https://www.flickr.com/services/feeds/photos_public.gne";

        $.getJSON(`${url}?format=json&tags=${encodeURIComponent(this.busqueda)}&jsoncallback=?`,
            this.procesarJSONFotografias.bind(this))
            .fail(function () {
                $("main").append($("<p></p>").text("No se han podido cargar las fotografías de Flickr."));
            });
    }

    procesarJSONFotografias(datos) {
        this.fotografias = datos.items
            .filter(foto => foto.media && foto.media.m && foto.link)
            .slice(0, this.maximo + 1)
            .map(foto => ({
                titulo: foto.title || "La Vuelta a España 2026",
                enlace: foto.link,
                imagen: foto.media.m.replace(/_m(?=\.(?:jpg|jpeg|png)(?:\?|$))/i, "_z")
            }));

        if (this.fotografias.length === 0) {
            $("main").append($("<p></p>").text("Flickr no ha devuelto fotografías para esta búsqueda."));
            return;
        }

        this.maximo = this.fotografias.length - 1;
        this.mostrarFotografias();
    }

    mostrarFotografias() {
        const foto = this.fotografias[this.actual];
        const articulo = $("<article></article>").append(
            $("<h2></h2>").text("Instantáneas de LaVuelta"),
            $("<img />").attr({src: foto.imagen, alt: foto.titulo}),
            $("<p></p>").append($("<a></a>").attr("href", foto.enlace).text("Ver fotografía en Flickr"))
        );

        $("main > h2").after(articulo);
        if (this.maximo > 0) {
            setInterval(this.cambiarFotografia.bind(this), 3000);
        }
    }

    cambiarFotografia() {
        this.actual = (this.actual + 1) % (this.maximo + 1);
        const foto = this.fotografias[this.actual];
        const articulo = $("main > article");

        articulo.find("h2 + img").attr({src: foto.imagen, alt: foto.titulo});
        articulo.find("p > a").attr("href", foto.enlace);
    }
}

