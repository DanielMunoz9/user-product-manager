<?php

declare(strict_types=1);

/*
|--------------------------------------------------------------------------
| Registro de Service Providers (Laravel 11+)
|--------------------------------------------------------------------------
|
| Este archivo lista todos los Service Providers que Laravel carga
| durante el arranque de la aplicación. Aquí se registra el
| AppServiceProvider que enlaza las interfaces de repositorio con
| sus implementaciones concretas mediante el IoC container.
|
*/

return [
    App\Providers\AppServiceProvider::class,
];
