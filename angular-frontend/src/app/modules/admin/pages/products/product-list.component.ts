import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService } from '@core/services/product.service';
import { PaginatedResponse, Product } from '@shared/interfaces/models.interface';
import { Subject, takeUntil } from 'rxjs';

/**
 * Componente de listado y gestión de productos (CRUD completo).
 *
 * Permite al administrador ver, crear, editar y eliminar productos.
 * Usa modal inline con formulario reactivo precargado para edición dinámica.
 */
@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, ReactiveFormsModule],
  templateUrl: './product-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductListComponent implements OnInit, OnDestroy {
  private readonly productService = inject(ProductService);
  private readonly fb             = inject(FormBuilder);
  private readonly destroy$       = new Subject<void>();

  readonly products    = signal<Product[]>([]);
  readonly pagination  = signal<Omit<PaginatedResponse<Product>, 'data'> | null>(null);
  readonly isLoading   = signal(false);
  readonly isSaving    = signal(false);
  readonly errorMsg    = signal<string | null>(null);
  readonly currentPage = signal(1);

  /** null = cerrado, 'create' | 'edit' = abierto */
  readonly modalMode      = signal<'create' | 'edit' | null>(null);
  readonly editingProduct = signal<Product | null>(null);

  productForm = this.fb.group({
    name:        ['', [Validators.required]],
    category:    ['', [Validators.required]],
    description: ['', [Validators.required]],
    price:       [0,  [Validators.required, Validators.min(0.01)]],
    stock:       [0,  [Validators.required, Validators.min(0)]],
  });

  ngOnInit(): void {
    this.loadProducts(1);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /** Carga la página de productos indicada. */
  loadProducts(page: number): void {
    this.isLoading.set(true);
    this.errorMsg.set(null);

    this.productService
      .getAll(page)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          const { data: products, ...meta } = res.data;
          this.products.set(products);
          this.pagination.set(meta);
          this.currentPage.set(page);
          this.isLoading.set(false);
        },
        error: (err) => {
          this.errorMsg.set(err?.error?.message ?? 'Error al cargar productos.');
          this.isLoading.set(false);
        },
      });
  }

  /** Abre modal en modo creación. */
  openCreate(): void {
    this.editingProduct.set(null);
    this.productForm.reset({ price: 0, stock: 0 });
    this.modalMode.set('create');
  }

  /**
   * Abre modal en modo edición precargando los datos del producto.
   *
   * @param product Producto a editar.
   */
  openEdit(product: Product): void {
    this.editingProduct.set(product);
    this.productForm.patchValue({
      name:        product.name,
      category:    product.category,
      description: product.description,
      price:       product.price,
      stock:       product.stock,
    });
    this.modalMode.set('edit');
  }

  /** Cierra el modal. */
  closeModal(): void {
    this.modalMode.set(null);
    this.errorMsg.set(null);
  }

  /**
   * Envía el formulario para crear o actualizar un producto.
   */
  onSubmit(): void {
    if (this.productForm.invalid || this.isSaving()) return;

    const val  = this.productForm.value;
    const mode = this.modalMode();
    this.isSaving.set(true);

    const payload = {
      name:        val.name!,
      category:    val.category!,
      description: val.description!,
      price:       Number(val.price),
      stock:       Number(val.stock),
    };

    const request$ = mode === 'create'
      ? this.productService.create(payload)
      : this.productService.update(this.editingProduct()!.id, payload);

    request$.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.isSaving.set(false);
        this.closeModal();
        this.loadProducts(this.currentPage());
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message ?? 'Error al guardar.');
        this.isSaving.set(false);
      },
    });
  }

  prevPage(): void {
    if (this.currentPage() > 1) this.loadProducts(this.currentPage() - 1);
  }

  nextPage(): void {
    const meta = this.pagination();
    if (meta && this.currentPage() < meta.last_page) this.loadProducts(this.currentPage() + 1);
  }

  /**
   * Elimina un producto tras confirmación.
   *
   * @param product Producto a eliminar.
   */
  deleteProduct(product: Product): void {
    if (!confirm(`¿Eliminar el producto "${product.name}"?`)) return;

    this.productService
      .delete(product.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => this.loadProducts(this.currentPage()),
        error: (err) => this.errorMsg.set(err?.error?.message ?? 'Error al eliminar.'),
      });
  }
}

