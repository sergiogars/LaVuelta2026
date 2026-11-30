class Ciudad{
    constructor(nombre,pais,gentilicio){
        this.nombre = nombre;
        this.pais = pais;
        this.gentilicio = gentilicio;
        this.poblacion = 0;
        this.latitud = "";
        this.longitud = "";
    }

    rellenarAtributos(){
        this.poblacion = 3218;
        this.latitud = "40º 10' 31'' N";
        this.longitud = "0º 02' 06'' O";
    }

    getCiudad(){
        return this.nombre;
    }

    getPais(){
        return this.pais;
    }

    getInformacionSecundaria(){
        return `<ul>
        <li>Gentilicio : ${this.gentilicio}</li>
        <li>Población : ${this.poblacion} habitantes </li>
        </ul>`;
    }

    escribeCoordenadas(){
        const parrafo = document.createElement("p");
        parrafo.textContent = `Coordenadas del centro de ${this.nombre}: latitud ${this.latitud}; longitud ${this.longitud}.`;
        document.querySelector("main > section").appendChild(parrafo);
    }  
    
    getMeteorologia() {
    $.ajax({
        url: "https://api.openweathermap.org/data/2.5/weather",
        dataType: "xml",
        data: {
            lat: 40.159,
            lon: -0.04,
            appid: "f0ac348a913d9d6e7bf1b5d7c1d3613d",
            mode: "xml",
            units: "metric",
            lang: "es"
        }
    })
    .done(xml => {
    console.log("1. XML recibido:", xml.documentElement.nodeName);
    this.procesarXML(xml);
    console.log("2. Contenido de main:", $("main").text());
});
}

procesarXML(xml) {
    const datos = $(xml);
    const zona = "Europe/Madrid";

    const fecha = new Date().toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: zona
    });

    const valor = (selector, unidad) => {
        const dato = datos.find(selector).attr("value");
        return dato ? `${dato} ${unidad}` : "No disponible";
    };

    const horaSolar = atributo => {
        const instante = datos.find("city > sun").attr(atributo);
        if (!instante) {
            return "No disponible";
        }

        // OpenWeather devuelve estas horas en UTC sin indicar la Z.
        return new Date(instante + "Z").toLocaleTimeString("es-ES", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: zona
        });
    };

    const seccion = $("<section></section>");
    $("<h3></h3>")
        .text(`El tiempo meteorológico hoy (${fecha})`)
        .appendTo(seccion);

    const tiempo = datos.find("weather");
    const icono = tiempo.attr("icon");
    if (icono) {
        $("<img />").attr({
            src: `https://openweathermap.org/img/wn/${icono}@2x.png`,
            alt: tiempo.attr("value") || "Estado actual del cielo"
        }).appendTo(seccion);
    }

    const lista = $("<ul></ul>").appendTo(seccion);
    const medidas = [
        ["Temperatura actual", valor("temperature", "°C")],
        ["Sensación térmica", valor("feels_like", "°C")],
        ["Humedad", valor("humidity", "%")],
        ["Presión atmosférica", valor("pressure", "hPa")],
        ["Velocidad del viento", valor("wind > speed", "m/s")],
        ["Dirección del viento", valor("wind > direction", "°")],
        ["Salida del sol", horaSolar("rise")],
        ["Puesta del sol", horaSolar("set")]
    ];

    for (const [nombre, medida] of medidas) {
        $("<li></li>").text(`${nombre}: ${medida}`).appendTo(lista);
    }

    seccion.appendTo("main");
}
}

const ciudad = new Ciudad("Vall d'Alba","España", "valladalbino/a");
ciudad.rellenarAtributos();

const seccion = document.createElement("section");
const encabezado = document.createElement("h3");
encabezado.textContent = `${ciudad.getCiudad()} (${ciudad.getPais()})`;
seccion.appendChild(encabezado);
seccion.insertAdjacentHTML("beforeend", ciudad.getInformacionSecundaria());
document.querySelector("main > h2").insertAdjacentElement("afterend", seccion);
ciudad.escribeCoordenadas();    
ciudad.getMeteorologia();