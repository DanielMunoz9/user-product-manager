<?php

declare(strict_types=1);

namespace App\Providers;

use App\Repositories\Contracts\ProductRepositoryInterface;
use App\Repositories\Contracts\UserRepositoryInterface;
use App\Repositories\ProductRepository;
use App\Repositories\UserRepository;
use Illuminate\Support\ServiceProvider;

/**
 * Proveedor principal de la aplicación.
 *
 * Registra los bindings del contenedor de dependencias (IoC),
 * conectando las interfaces de repositorio con sus implementaciones concretas.
 * Esto permite inyectar interfaces en los servicios y cambiar la implementación
 * sin modificar el código de negocio.
 */
class AppServiceProvider extends ServiceProvider
{
    /**
     * Registra los bindings del contenedor de servicios.
     *
     * Aplica el patrón Repository con inversión de dependencias:
     * los servicios dependen de abstracciones, no de implementaciones.
     */
    public function register(): void
    {
        $this->app->bind(
            UserRepositoryInterface::class,
            UserRepository::class,
        );

        $this->app->bind(
            ProductRepositoryInterface::class,
            ProductRepository::class,
        );
    }

    /**
     * Inicializa los servicios de la aplicación.
     */
    public function boot(): void
    {
        //
    }
}
