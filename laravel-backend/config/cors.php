<?php

declare(strict_types=1);

/*
|--------------------------------------------------------------------------
| Configuración de CORS
|--------------------------------------------------------------------------
|
| Permite que el frontend Angular (localhost:4200) realice peticiones
| cross-origin al backend. En producción, reemplazar por el dominio real.
|
| La opción 'supports_credentials' es obligatoria para el envío
| de cookies HTTPOnly en peticiones cross-origin con Sanctum.
|
*/

return [

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => [
        'http://localhost:4200',
        'http://127.0.0.1:4200',
    ],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    /*
     * Obligatorio para Sanctum stateful con cookies.
     * El frontend debe enviar { withCredentials: true }.
     */
    'supports_credentials' => true,

];
