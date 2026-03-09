import { TestBed } from '@angular/core/testing';
import { CartService } from './cart.service';

/**
 * Suite de pruebas unitarias para CartService.
 *
 * Verifica el manejo del estado del carrito con Angular Signals.
 */
describe('CartService', () => {
  let service: CartService;

  const mockProduct = {
    id: 1,
    name: 'Producto de prueba',
    description: 'Una descripción de prueba.',
    price: 10.0,
    stock: 100,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  };

  const mockProduct2 = {
    id: 2,
    name: 'Segundo producto',
    description: 'Segunda descripción.',
    price: 25.5,
    stock: 50,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [CartService] });
    service = TestBed.inject(CartService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start with an empty cart', () => {
    expect(service.items()).toEqual([]);
    expect(service.itemCount()).toBe(0);
    expect(service.totalPrice()).toBe(0);
    expect(service.isEmpty()).toBeTrue();
  });

  it('should add a product to the cart', () => {
    service.addItem(mockProduct);

    expect(service.items().length).toBe(1);
    expect(service.items()[0].product).toEqual(mockProduct);
    expect(service.items()[0].quantity).toBe(1);
    expect(service.items()[0].subtotal).toBe(10.0);
    expect(service.isEmpty()).toBeFalse();
  });

  it('should increase quantity when adding the same product twice', () => {
    service.addItem(mockProduct);
    service.addItem(mockProduct, 2);

    expect(service.items().length).toBe(1);
    expect(service.items()[0].quantity).toBe(3);
    expect(service.items()[0].subtotal).toBe(30.0);
  });

  it('should compute itemCount correctly with multiple products', () => {
    service.addItem(mockProduct, 2);
    service.addItem(mockProduct2, 3);

    expect(service.itemCount()).toBe(5);
  });

  it('should compute totalPrice correctly', () => {
    service.addItem(mockProduct, 2);   // 2 * 10 = 20
    service.addItem(mockProduct2, 1);  // 1 * 25.5 = 25.5

    expect(service.totalPrice()).toBeCloseTo(45.5);
  });

  it('should remove an item from the cart by product id', () => {
    service.addItem(mockProduct);
    service.addItem(mockProduct2);

    service.removeItem(mockProduct.id);

    expect(service.items().length).toBe(1);
    expect(service.items()[0].product.id).toBe(mockProduct2.id);
  });

  it('should update quantity of an item', () => {
    service.addItem(mockProduct, 1);
    service.updateQuantity(mockProduct.id, 5);

    expect(service.items()[0].quantity).toBe(5);
    expect(service.items()[0].subtotal).toBe(50.0);
  });

  it('should remove item when quantity is set to 0 or less', () => {
    service.addItem(mockProduct);
    service.updateQuantity(mockProduct.id, 0);

    expect(service.items().length).toBe(0);
  });

  it('should clear all items from the cart', () => {
    service.addItem(mockProduct);
    service.addItem(mockProduct2);

    service.clear();

    expect(service.items()).toEqual([]);
    expect(service.itemCount()).toBe(0);
    expect(service.totalPrice()).toBe(0);
  });
});
