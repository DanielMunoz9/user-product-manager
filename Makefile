# Makefile — User Product Manager
# Comandos de desarrollo para backend Laravel y frontend Angular

.PHONY: help install backend-install frontend-install migrate seed test serve-backend serve-frontend

## help: mostrar esta ayuda
help:
	@echo "User Product Manager — Comandos disponibles:"
	@echo ""
	@echo "  make install           Instalar todas las dependencias"
	@echo "  make migrate           Ejecutar migraciones de base de datos"
	@echo "  make seed              Ejecutar seeders"
	@echo "  make fresh             Migrar y sembrar desde cero"
	@echo "  make test              Ejecutar tests del backend"
	@echo "  make serve-backend     Iniciar servidor Laravel (puerto 8000)"
	@echo "  make serve-frontend    Iniciar servidor Angular (puerto 4200)"
	@echo "  make dev               Iniciar ambos servidores en paralelo"

## install: instalar dependencias de backend y frontend
install: backend-install frontend-install

## backend-install: instalar dependencias PHP
backend-install:
	cd laravel-backend && composer install
	cd laravel-backend && cp -n .env.example .env || true
	cd laravel-backend && php artisan key:generate

## frontend-install: instalar dependencias Node.js
frontend-install:
	cd angular-frontend && npm install

## migrate: ejecutar migraciones
migrate:
	cd laravel-backend && php artisan migrate

## seed: ejecutar seeders
seed:
	cd laravel-backend && php artisan db:seed

## fresh: migración limpia con seeders
fresh:
	cd laravel-backend && php artisan migrate:fresh --seed

## test: ejecutar suite de tests
test:
	cd laravel-backend && php artisan test

## test-coverage: ejecutar tests con cobertura
test-coverage:
	cd laravel-backend && php artisan test --coverage

## serve-backend: iniciar servidor de desarrollo Laravel
serve-backend:
	cd laravel-backend && php artisan serve --port=8000

## serve-frontend: iniciar servidor de desarrollo Angular
serve-frontend:
	cd angular-frontend && npm start

## build-frontend: compilar Angular para producción
build-frontend:
	cd angular-frontend && npm run build

## clear: limpiar cachés de Laravel
clear:
	cd laravel-backend && php artisan config:clear
	cd laravel-backend && php artisan cache:clear
	cd laravel-backend && php artisan route:clear
	cd laravel-backend && php artisan view:clear

## optimize: optimizar para producción
optimize:
	cd laravel-backend && php artisan config:cache
	cd laravel-backend && php artisan route:cache
	cd laravel-backend && php artisan view:cache
	cd laravel-backend && composer install --no-dev --optimize-autoloader
