import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '@core/services/cart.service';
import { ProductService } from '@core/services/product.service';
import { PaginatedResponse, Product } from '@shared/interfaces/models.interface';
import { Subject, takeUntil } from 'rxjs';

/**
 * Componente del catálogo de productos para usuarios.
 *
 * Incluye:
 * - Filtro de categoría en tiempo real
 * - Selector de cantidad por producto (+/-) antes de agregar al carrito
 * - Indicador de stock disponible
 * - Contador del carrito en la barra de navegación
 */
@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './catalog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogComponent implements OnInit, OnDestroy {
  private readonly productService = inject(ProductService);
  readonly cartService            = inject(CartService);
  private readonly destroy$       = new Subject<void>();

  readonly products     = signal<Product[]>([]);
  readonly pagination   = signal<Omit<PaginatedResponse<Product>, 'data'> | null>(null);
  readonly isLoading    = signal(false);
  readonly currentPage  = signal(1);
  readonly addedIds     = signal<Set<number>>(new Set());   // feedback visual

  /** Categoría seleccionada para filtrar ('all' = todas) */
  readonly filterCategory = signal<string>('all');

  /** Cantidades locales por producto antes de agregar al carrito */
  private readonly _quantities = signal<Map<number, number>>(new Map());

  /** Lista de categorías únicas derivada de los productos cargados */
  readonly categories = computed(() => {
    const cats = this.products().map((p) => p.category).filter(Boolean);
    return ['all', ...Array.from(new Set(cats))];
  });

  /** Productos filtrados por categoría seleccionada */
  readonly filteredProducts = computed(() => {
    const cat = this.filterCategory();
    return cat === 'all'
      ? this.products()
      : this.products().filter((p) => p.category === cat);
  });

  ngOnInit(): void {
    this.loadProducts(1);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProducts(page: number): void {
    this.isLoading.set(true);
    this.productService
      .getAll(page)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          const { data: products, ...meta } = res.data;
          this.products.set(products);
          this.pagination.set(meta);
          this.currentPage.set(page);
          // Inicializar cantidad 1 por cada producto
          const map = new Map<number, number>();
          products.forEach((p) => map.set(p.id, 1));
          this._quantities.set(map);
          this.isLoading.set(false);
        },
        error: () => this.isLoading.set(false),
      });
  }

  /** Devuelve la cantidad seleccionada para un producto. */
  getQty(productId: number): number {
    return this._quantities().get(productId) ?? 1;
  }

  /** Incrementa la cantidad (limitada al stock disponible). */
  increaseQty(product: Product): void {
    const current = this.getQty(product.id);
    if (current >= product.stock) return;
    const map = new Map(this._quantities());
    map.set(product.id, current + 1);
    this._quantities.set(map);
  }

  /** Decrementa la cantidad (mínimo 1). */
  decreaseQty(product: Product): void {
    const current = this.getQty(product.id);
    if (current <= 1) return;
    const map = new Map(this._quantities());
    map.set(product.id, current - 1);
    this._quantities.set(map);
  }

  /**
   * Agrega al carrito con la cantidad seleccionada.
   * Muestra feedback visual por 1.5 s.
   */
  addToCart(product: Product): void {
    if (product.stock < 1) return;
    const qty = this.getQty(product.id);
    this.cartService.addItem(product, qty);

    // Feedback visual: botón cambia a "Agregado ✓" brevemente
    const ids = new Set(this.addedIds());
    ids.add(product.id);
    this.addedIds.set(ids);
    setTimeout(() => {
      const updated = new Set(this.addedIds());
      updated.delete(product.id);
      this.addedIds.set(updated);
    }, 1500);

    // Resetear cantidad a 1
    const map = new Map(this._quantities());
    map.set(product.id, 1);
    this._quantities.set(map);
  }

  prevPage(): void {
    if (this.currentPage() > 1) this.loadProducts(this.currentPage() - 1);
  }

  nextPage(): void {
    const meta = this.pagination();
    if (meta && this.currentPage() < meta.last_page) this.loadProducts(this.currentPage() + 1);
  }
}
