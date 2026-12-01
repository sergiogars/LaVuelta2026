<?php
/*
 * Clase GestorBaseDatos - Capa de Modelo y Persistencia (LaVuelta2026)
 * 
 * Gestiona la conexión con el servidor MySQL, la creación y mantenimiento de la
 * base de datos en Tercera Forma Normal (3FN), la importación de datos desde
 * ficheros heterogéneos (SQL, CSV, JSON y XML), la extracción web mediante scraping
 * y las consultas SQL necesarias para generar las clasificaciones oficiales de LaVuelta 2026.
 *
 * v1 - Jaime Solís Martínez 
 * v2 - B. Cristina Pelayo García-Bustelo
 */

declare(strict_types=1);
require_once 'scraper.php';

class GestorBaseDatos
{
    /* URL base que contiene las clasificaciones para usar en el scraper */
    private string $urlBaseEtapa = "https://www.lavuelta.es/es/clasificaciones/etapa-";

    private string $server;
    private string $username;
    private string $password;
    private string $database;

    public function __construct()
    {
        $this->server = 'localhost';
        $this->username = 'DBUSERSEW';
        $this->password = 'DBPSWDSEW';
        $this->database = 'lavuelta2026';
    }
    
    /* Establece una conexión con el servidor de bases de datos MySQL */
    private function conectarServidor(): mysqli
    {
        try {
            return new mysqli($this->server, $this->username, $this->password);
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con el servidor de base de datos: " . $e->getMessage());
        }
    }   

    /* Establece una conexión con la base de datos */
    private function conectarBaseDatos(): mysqli
    {
        try {
            $conexion = new mysqli($this->server, $this->username, $this->password, $this->database);
            $conexion->set_charset("utf8mb4"); /* Codificación de caracteres para nombres con tildes */
            return $conexion;
        } catch (mysqli_sql_exception $e) {
            throw new Exception("No se pudo conectar con la base de datos '{$this->database}': " . $e->getMessage());
        }
    }

    /* Lee y valida el contenido de un archivo .sql ubicado en la carpeta scripts-SQL */
    private function leerScriptSQL(string $nombreScript): string
    {
        $ruta = __DIR__ . '/scripts-SQL/' . $nombreScript;

        if (!file_exists($ruta)) {
            throw new Exception("No se encuentra el archivo '$ruta'.");
        }

        $contenido = file_get_contents($ruta);
        if ($contenido === false) {
            throw new Exception("No se pudo leer el contenido de '$ruta'.");
        }

        return $contenido;
    }

    /* TODO: Crea la base de datos y todas sus tablas ejecutando el script SQL inicial */
    /* Requiere control de excepciones y finally */
    public function crearBaseDatos(): string
    {
       $conexion = null;

        try {
            $sql = $this->leerScriptSQL('crearBD-Lavuelta2026.sql');
            $conexion = $this->conectarServidor();

            $conexion->multi_query($sql);

            while ($conexion->more_results()) {
                $conexion->next_result();
            }

        return 'Base de datos lavuelta2026 creada correctamente.';
        } catch (Exception $e) {
        return 'No se pudo crear la base de datos: ' . $e->getMessage();
        } finally {
        $conexion?->close();
        }
    }

    /* TODO: Elimina por completo la base de datos (estructura y datos) ejecutando el script SQL de borrado */
    /* Requiere control de excepciones y finally */
    public function borrarBaseDatos(): string
    {
        $conexion = null;

        try {
            $sql = $this->leerScriptSQL('borrarBD-Lavuelta2026.sql');
            $conexion = $this->conectarServidor();
            $conexion->query($sql);

            return 'Base de datos lavuelta2026 borrada correctamente.';
        } catch (Exception $e) {
            return 'No se pudo borrar la base de datos: ' . $e->getMessage();
        } finally {
            $conexion?->close();
        }
    }
    
    /* TODO: Vacía el contenido de todas las tablas ejecutando el script SQL de reinicialización */
    /* Es necesario rereactivar las claves foráneas antes de finalizar el método */ 
    /* Requiere control de excepciones y finally */
    public function inicializarBaseDatos(): string
    {
       $conexion = null;

        try {
            $sql = $this->leerScriptSQL('reinicializarBD-Lavuelta2026.sql');
            $conexion = $this->conectarServidor();
            $conexion->multi_query($sql);

            while ($conexion->more_results()) {
                $conexion->next_result();
            }

            return 'Se han vaciado las cinco tablas de lavuelta2026.';
        } catch (Exception $e) {
            return 'No se pudo completar el vaciado: ' . $e->getMessage();
        } finally {
            $conexion?->close();
        }
    }
    
    /* TODO: Carga la información de las 21 etapas de la carrera desde el archivo en formato CSV (etapas.csv) */
    /* Requiere control de excepciones y finally */
    public function cargarCSV(): string
    {
        $archivo = null;
        $conexion = null;

        try {
            $archivo = fopen(__DIR__ . '/etapas.csv', 'r');
            if ($archivo === false) {
                return 'No se pudo abrir etapas.csv.';
            }

             $conexion = $this->conectarBaseDatos();
            $sql = $this->leerScriptSQL('insertarEtapa.sql');
            $sentencia = $conexion->prepare($sql);

        // La primera fila contiene los nombres de las columnas.
        fgetcsv($archivo, 0, ';', '"', '');

        $total = 0;
        while (($fila = fgetcsv($archivo, 0, ';', '"', '')) !== false) {
            [$numero, $fecha, $salida, $llegada, $distancia] = $fila;
            $kilometros = (float) $distancia;

            $sentencia->execute([$numero, $fecha, $salida, $llegada, $kilometros]);
            $total++;
            }

        return "Se han importado $total etapas.";
        } catch (Exception $e) {
            return 'No se pudieron importar las etapas: ' . $e->getMessage();
        } finally {
            if (is_resource($archivo)) {
                fclose($archivo);
        }
        $conexion?->close();
        }
    }

    /* TODO: Carga los equipos y sus corredores desde el archivo en formato JSON (lavuelta.json) */
    /* Requiere control de excepciones y finally */
    public function cargarJSON(): string
    {
        $conexion = null;

        try {
            $contenido = file_get_contents(__DIR__ . '/../js/lavuelta.json');
            if ($contenido === false) {
                return 'No se pudo leer lavuelta.json.';
            }

            $datos = json_decode($contenido, true, 512, JSON_THROW_ON_ERROR);
            $conexion = $this->conectarBaseDatos();

            $insertarEquipo = $conexion->prepare($this->leerScriptSQL('insertarEquipo.sql'));
            $insertarCorredor = $conexion->prepare($this->leerScriptSQL('insertarCorredor.sql'));

            $totalCorredores = 0;

            foreach ($datos['equipos'] as $indice => $equipo) {
            $idEquipo = $indice + 1;
            $insertarEquipo->execute([$idEquipo, $equipo['codigo_uci'], $equipo['nombre']]);

            foreach ($equipo['corredores'] as $corredor) {
                $nombreCompleto = $corredor['nombre'] . ' ' . $corredor['apellidos'];

                $insertarCorredor->execute([
                $corredor['dorsal'],
                $nombreCompleto,
                $corredor['nacionalidad'],
                $idEquipo
                ]);

                $totalCorredores++;
                }
            }

            $totalEquipos = count($datos['equipos']);
            return "Se han importado $totalEquipos equipos y $totalCorredores corredores.";
            } catch (Exception $e) {
                return 'No se pudo completar la importación: ' . $e->getMessage();
            } finally {
                $conexion?->close();
            }
    }

    /* TODO: Carga los abandonos de la carrera desde el archivo en formato XML (abandonos.xml) */
    /* Requiere control de excepciones y finally */
    public function cargarXML(): string
    {
        $conexion = null;

        try {
            $contenido = file_get_contents(__DIR__ . '/abandonos.xml');
            if ($contenido === false) {
                return 'No se pudo leer abandonos.xml.';
            }

            $xml = new SimpleXMLElement($contenido);
            $conexion = $this->conectarBaseDatos();
            $sentencia = $conexion->prepare($this->leerScriptSQL('insertarAbandono.sql'));

            $total = 0;
            foreach ($xml->etapa as $etapa) {
                $numeroEtapa = (int) $etapa['numero'];

            foreach ($etapa->abandono as $abandono) {
                $sentencia->execute([
                (int) $abandono['dorsal'],
                $numeroEtapa,
                trim((string) $abandono)
                ]);
                $total++;
            }
        }

        return "Se han importado $total abandonos.";
        } catch (Exception $e) {
            return 'No se pudieron importar los abandonos: ' . $e->getMessage();
        } finally {
            $conexion?->close();
        }
    }

    private function descargarDatosEtapa(int $numEtapa): array
{
    if ($numEtapa !== 21) {
        $scraper = new ScraperVuelta($this->urlBaseEtapa . $numEtapa);
        return $scraper->procesar();
    }

    $archivo = null;

    try {
        $archivo = fopen(__DIR__ . '/etapa21.csv', 'r');
        if ($archivo === false) {
            throw new RuntimeException('No se pudo abrir etapa21.csv.');
        }

        fgetcsv($archivo, 0, ';', '"', ''); // Saltar la cabecera.

        $corredores = [];
        while (($fila = fgetcsv($archivo, 0, ';', '"', '')) !== false) {
            $corredores[] = new Corredor(...$fila);
        }

        return $corredores;
    } catch (Exception $e) {
        throw new RuntimeException('Error al leer la etapa 21: ' . $e->getMessage(), 0, $e);
    } finally {
        if (is_resource($archivo)) {
            fclose($archivo);
        }
    }
}
    
    public function obtenerClasificacionEtapas(int $etapa): string
{
    if ($etapa < 1 || $etapa > 21) {
        return 'El número de etapa debe estar entre 1 y 21.';
    }

    set_time_limit(0);
    $conexion = null;

    try {
        $conexion = $this->conectarBaseDatos();
        $sql = $this->leerScriptSQL('insertarClasificacionEtapa.sql');
        $insertar = $conexion->prepare($sql);

        $conexion->begin_transaction();
        $conexion->query('DELETE FROM clasificacion_etapa');

        $total = 0;
        $sinDatos = [];

        for ($numero = 1; $numero <= $etapa; $numero++) {
            $corredores = $this->descargarDatosEtapa($numero);

            foreach ($corredores as $corredor) {
                if ($corredor->dorsal === '0') {
                    $sinDatos[] = $numero;
                    continue;
                }

                $insertar->execute([
                    $numero,
                    (int) $corredor->dorsal,
                    (int) $corredor->puesto,
                    $this->tiempoEnSegundos($corredor->tiempo),
                    $this->tiempoEnSegundos($corredor->bonificacion),
                    $this->tiempoEnSegundos($corredor->penalizacion)
                ]);

                $total++;
            }
        }

        if ($total === 0) {
            throw new RuntimeException('No se obtuvo ninguna clasificación.');
        }

        $conexion->commit();

        $mensaje = "Se han guardado $total resultados de corredores hasta la etapa $etapa.";
        if ($sinDatos !== []) {
            $mensaje .= ' Etapas sin clasificación disponible: ' . implode(', ', $sinDatos) . '.';
        }
        return $mensaje;

    } catch (Exception $e) {
        $conexion?->rollback();
        return 'No se pudieron cargar las clasificaciones: ' . $e->getMessage();
    } finally {
        $conexion?->close();
    }
}
    
    /* TODO: Método que abre una única conexión, detecta cual es la última etapa y devuelve todos los datos de las clasificaciones */
    /* Requiere control de excepciones y finally */
    public function obtenerDatosClasificaciones(): array
    {
        $conexion = null;
    $sinDatos = [
        'etapaActual' => 0,
        'infoEtapa'   => '',
        'etapa'       => [],
        'general'     => [],
        'equipos'     => []
    ];

    try {
        $conexion = $this->conectarBaseDatos();
        $resultado = $conexion->query('SELECT MAX(etapa) FROM clasificacion_etapa');
        $etapa = (int) $resultado->fetch_row()[0];

        if ($etapa === 0) {
            return $sinDatos;
        }

        return [
            'etapaActual' => $etapa,
            'infoEtapa'   => $this->obtenerInfoEtapa($conexion, $etapa),
            'etapa'       => $this->obtenerClasificacionEtapaIndividual($conexion, $etapa),
            'general'     => $this->obtenerClasificacionGeneral($conexion, $etapa),
            'equipos'     => $this->obtenerClasificacionEquipos($conexion, $etapa)
        ];
    } catch (Exception $e) {
        error_log('No se pudieron consultar las clasificaciones: ' . $e->getMessage());
        throw $e;
    } finally {
        $conexion?->close();
    }
    }

    /* TODO: Devuelve el texto ("Salida > Llegada - dd/mm/aaaa") de una etapa concreta */
    private function obtenerInfoEtapa(mysqli $conexion, int $etapa): string
    {
        $sql = $this->leerScriptSQL('consultarInfoEtapa.sql');
        $sentencia = $conexion->prepare($sql);
        $sentencia->execute([$etapa]);

        $fila = $sentencia->get_result()->fetch_assoc();
        if ($fila === null) {
            return '';
        }

        $fecha = new DateTimeImmutable($fila['fecha']);
            return $fila['salida'] . ' > ' . $fila['llegada'] . ' – ' . $fecha->format('d/m/Y');
    }

    /* TODO: Clasificación individual de una etapa concreta */
    private function obtenerClasificacionEtapaIndividual(mysqli $conexion, int $etapa): array
    {
        $sql = $this->leerScriptSQL('consultarClasificacionEtapa.sql');
        $sentencia = $conexion->prepare($sql);
        $sentencia->execute([$etapa]);

        return $sentencia->get_result()->fetch_all(MYSQLI_ASSOC);
    }

    /* TODO: Clasificación general individual acumulada hasta $hastaEtapa */
    private function obtenerClasificacionGeneral(mysqli $conexion, int $hastaEtapa): array
    {
        $sql = $this->leerScriptSQL('consultarClasificacionGeneral.sql');
        $sentencia = $conexion->prepare($sql);
        $sentencia->execute([$hastaEtapa, $hastaEtapa]);

        $resultado = $sentencia->get_result();
        $clasificacion = [];

        while ($fila = $resultado->fetch_assoc()) {
            $clasificacion[] = [
                'posicion'     => count($clasificacion) + 1,
                'dorsal'       => $fila['dorsal'],
                'ciclista'     => $fila['ciclista'],
                'nacionalidad' => $fila['nacionalidad'],
                'equipo'       => $fila['equipo'],
                'tiempo'       => $fila['tiempo_total']
            ];
        }

        return $clasificacion;
    }

    /* TODO: Clasificación general por equipos hasta $hastaEtapa (suma de los 3 mejores tiempos por etapa) */
    private function obtenerClasificacionEquipos(mysqli $conexion, int $hastaEtapa): array
    {
        $sql = $this->leerScriptSQL('consultarClasificacionEquipos.sql');
    $sentencia = $conexion->prepare($sql);
    $sentencia->execute([$hastaEtapa]);
    $resultado = $sentencia->get_result();

    $tiempos = [];
    $nombres = [];
    $etapas = [];

    while ($fila = $resultado->fetch_assoc()) {
        $codigo = $fila['codigo_uci'];
        $etapa = $fila['etapa'];

        $nombres[$codigo] = $fila['equipo'];
        $etapas[$etapa] = true;
        $tiempos[$codigo][$etapa][] = (int) $fila['tiempo_segundos'];
    }

    $totales = [];

    foreach ($tiempos as $codigo => $porEtapa) {
        $total = 0;

        foreach ($etapas as $etapa => $_) {
            $mejores = array_slice($porEtapa[$etapa] ?? [], 0, 3);

            if (count($mejores) < 3) {
                continue 2;
            }

            $total += array_sum($mejores);
        }

        $totales[$codigo] = $total;
    }

    asort($totales, SORT_NUMERIC);

    $clasificacion = [];
    foreach ($totales as $codigo => $total) {
        $clasificacion[] = [
            'posicion'   => count($clasificacion) + 1,
            'codigo_uci' => $codigo,
            'equipo'     => $nombres[$codigo],
            'tiempo'     => sprintf('%02d:%02d:%02d',
                intdiv($total, 3600),
                intdiv($total % 3600, 60),
                $total % 60
            )
        ];
    }

    return $clasificacion;
    }


    /* Convierte cadenas de tiempo ("04h 58' 01''", "B : 10''") a segundos enteros */
    private function tiempoEnSegundos(string $tiempo): int
    {
        $limpio = trim(str_replace(['B :', 'P :', '+', 'h', "''", "'"], ' ', $tiempo));

        if ($limpio === '' || $limpio === '-') {
            return 0;
        }

        $partes = array_map('intval', preg_split('/\s+/', $limpio));

        if (count($partes) === 3) {
            return ($partes[0] * 3600) + ($partes[1] * 60) + $partes[2];
        }
        if (count($partes) === 2) {
            return ($partes[0] * 60) + $partes[1];
        }

        return $partes[0] ?? 0;
    }

} // Fin de la clase GestorBaseDatos
