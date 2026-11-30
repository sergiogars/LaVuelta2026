class Buscador {
    constructor() {
        document.querySelector("search label img")
            .addEventListener("click", this.buscar.bind(this));
        document.querySelector("search input")
            .addEventListener("keypress", event => {
                if (event.key === "Enter") this.buscar();
            });
    }

    buscar() {
        this.limpiar_busqueda();
        const resultados = [];
        const texto = document.querySelector("search input").value.trim();
        if (!texto) return;

        const regexp = new RegExp(texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
        const walker = document.createTreeWalker(document.querySelector("body"), NodeFilter.SHOW_TEXT);
        let node = walker.nextNode();

        while (node) {
            regexp.lastIndex = 0;
            if (regexp.test(node.textContent)) resultados.push(node);
            node = walker.nextNode();
        }

        resultados.forEach(node => {
            const fragmento = document.createDocumentFragment();
            let inicio = 0;
            regexp.lastIndex = 0;

            for (const coincidencia of node.textContent.matchAll(regexp)) {
                fragmento.append(document.createTextNode(node.textContent.slice(inicio, coincidencia.index)));
                const marca = document.createElement("mark");
                marca.textContent = coincidencia[0];
                fragmento.append(marca);
                inicio = coincidencia.index + coincidencia[0].length;
            }

            fragmento.append(document.createTextNode(node.textContent.slice(inicio)));
            node.replaceWith(fragmento);
        });
    }

    limpiar_busqueda() {
        document.querySelectorAll("mark").forEach(marca => {
            marca.replaceWith(document.createTextNode(marca.textContent));
        });
        document.body.normalize();
    }
}

const buscador = new Buscador();