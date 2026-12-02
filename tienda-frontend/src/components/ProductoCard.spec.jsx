import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import ProductoCard from './ProductoCard';
import { CarritoProvider, useCarrito } from '../context/CarritoContext';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('Componente ProductoCard', () => {
  let container;
  let root;

  const productoConStock = {
    id: 10,
    nombre: 'Monitor 24 pulgadas',
    precio: 149990,
    stock: 4,
    imagen: 'https://ejemplo.com/monitor.jpg',
    categoria: { nombre: 'Monitores' }
  };

  beforeEach(() => {
    localStorage.clear();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('debe renderizar categoría, nombre, precio formateado, stock e imagen', () => {
    act(() => {
      root.render(
        <CarritoProvider>
          <MemoryRouter>
            <ProductoCard producto={productoConStock} />
          </MemoryRouter>
        </CarritoProvider>
      );
    });

    expect(container.textContent).toContain('Monitores');
    expect(container.textContent).toContain('Monitor 24 pulgadas');
    expect(container.textContent).toContain('$149.990');
    expect(container.textContent).toContain('Stock: 4');

    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img.getAttribute('alt')).toBe('Monitor 24 pulgadas');
  });

  it('debe agregar el producto al carrito al hacer clic en "Agregar al carrito"', () => {
    let cantidadEnCarrito = 0;

    function IndicadorCarrito() {
      const { cantidadTotal } = useCarrito();
      cantidadEnCarrito = cantidadTotal;
      return <span id="badge">{cantidadTotal}</span>;
    }

    act(() => {
      root.render(
        <CarritoProvider>
          <MemoryRouter>
            <IndicadorCarrito />
            <ProductoCard producto={productoConStock} />
          </MemoryRouter>
        </CarritoProvider>
      );
    });

    const botonAgregar = container.querySelector('button');
    expect(botonAgregar.disabled).toBeFalse();

    act(() => {
      botonAgregar.click();
    });

    expect(cantidadEnCarrito).toBe(1);
    expect(container.querySelector('#badge').textContent).toBe('1');
  });

  it('debe mostrar "Sin stock" y deshabilitar el botón cuando stock es 0', () => {
    const productoAgotado = { ...productoConStock, stock: 0 };

    act(() => {
      root.render(
        <CarritoProvider>
          <MemoryRouter>
            <ProductoCard producto={productoAgotado} />
          </MemoryRouter>
        </CarritoProvider>
      );
    });

    expect(container.textContent).toContain('Sin stock');
    const botonAgregar = container.querySelector('button');
    expect(botonAgregar.disabled).toBeTrue();
  });
});