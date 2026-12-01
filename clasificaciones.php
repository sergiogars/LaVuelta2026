<?php
declare(strict_types=1);

require_once __DIR__ . '/php/controladorClasificaciones.php';

$controlador = new ControladorClasificaciones();
$contenidoMain = $controlador->obtenerContenidoMain();
?>

<!DOCTYPE HTML>

<html lang="es">

<head>
    <!-- Datos que describen el documento -->
    <meta charset="UTF-8" />
    <title>LaVuelta2026: Clasificaciones</title>

    <meta name="author" content="Sergio García Santamarina" />
    <meta name="description" content="Documento sobre las clasificaciones en el proyecto LaVuelta2026" />

    <meta name="viewport" content="width=device-width, initial-scale=1.0" />

    <!--Enlace a las hojas de estilo-->
    <link rel="stylesheet" type="text/css" href="estilo/estilo.css" />
    <link rel="stylesheet" type="text/css" href="estilo/layout.css" />
    <link rel="icon" href="multimedia/favicon.ico" type="image/x-icon" />
    <script src="js/menu.js" defer="defer"></script>
    <script src="js/buscador.js" defer="defer"></script>
</head>

<body>
    <header>
        <h1><a href="index.html">LaVuelta2026</a></h1>
        <button type="button" aria-label="Abrir menú de navegación" aria-expanded="false"> ☰</button>


        <nav>
            <a href="index.html" title="Ir a la página de inicio">Inicio</a>
            <a href="ciclista.html" title="Consultar la información de Carlos Rodriguez">Ciclista</a>
            <a href="equipo.html" title="Consultar la información de NETCOMPANY INEOS CYCLING TEAM">Equipo</a>
            <a href="etapa.html" title="Consultar la información de la etapa">Etapa</a>
            <a href="meteorologia.html" title="Consultar la meteorología">Meteorología</a>
            <a href="clasificaciones.php" title="Consultar las clasificaciones" aria-current="page">Clasificaciones</a>
            <a href="juegos.html" title="Acceder a los juegos">Juegos</a>
            <a href="ayuda.html" title="Consultar la ayuda del sitio">Ayuda</a>
        </nav>
    </header>
    <div>
    <search aria-label="Buscador">
        <label for="busqueda">
            <img src="multimedia/buscador.png" alt="icono lupa" width="16" height="16" />
        </label>
        <input type="search" id="busqueda" aria-label="Buscar" placeholder="Buscar…" />
    </search>
    <a href="php/admin.php" title="Acceder a la administración">
        <img src="multimedia/admin.png" alt="icono admin" width="16" height="16" />
        Admin
    </a>
    </div>
    <nav aria-label="migas">
        <ol>
            <li><a href="index.html">Inicio</a> | </li>
            <li>Clasificaciones</li>
        </ol>
    </nav>

    <main>
        <?= $contenidoMain ?>
    </main>
    <footer>
        <p>Sergio García Santamarina</p>
        <address>
            <a href="mailto:UO294636@uniovi.es">UO294636@uniovi.es</a>
        </address>
    </footer>
</body>

</html>