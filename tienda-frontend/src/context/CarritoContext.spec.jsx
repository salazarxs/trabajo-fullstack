import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { CarritoProvider, useCarrito } from './CarritoContext';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('Contexto CarritoContext', () => {
  let container;
  let root;
  let carritoActual;

  function ConsumidorTest() {
    carritoActual = useCarrito();
    return (
      <div>
        <span id="cantidad-total">{carritoActual.cantidadTotal}</span>
        <span id="precio-total">{carritoActual.total}</span>
      </div>
    );
  }

  const productoMock = {
    id: 1,
    nombre: 'Audífonos Gamer',
    precio: 30000,
    stock: 2,
    imagen: 'audifonos.jpg'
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

  it('debe iniciar vacío y agregar productos calculando total y cantidadTotal', () => {
    act(() => {
      root.render(
        <CarritoProvider>
          <ConsumidorTest />
        </CarritoProvider>
      );
    });

    expect(container.querySelector('#cantidad-total').textContent).toBe('0');
    expect(container.querySelector('#precio-total').textContent).toBe('0');

    act(() => {
      carritoActual.agregar(productoMock);
    });

    expect(container.querySelector('#cantidad-total').textContent).toBe('1');
    expect(container.querySelector('#precio-total').textContent).toBe('30000');
  });

  it('no debe permitir superar el stock disponible del producto', () => {
    act(() => {
      root.render(
        <CarritoProvider>
          <ConsumidorTest />
        </CarritoProvider>
      );
    });

    act(() => {
      carritoActual.agregar(productoMock);
    });
    act(() => {
      carritoActual.cambiarCantidad(1, 5);
    });

    expect(carritoActual.items[0].cantidad).toBe(2);
    expect(container.querySelector('#precio-total').textContent).toBe('60000');
  });

  it('debe quitar un producto y vaciar el carrito correctamente', () => {
    act(() => {
      root.render(
        <CarritoProvider>
          <ConsumidorTest />
        </CarritoProvider>
      );
    });

    act(() => {
      carritoActual.agregar(productoMock);
      carritoActual.agregar({ id: 2, nombre: 'Mousepad', precio: 10000, stock: 5 });
    });

    act(() => {
      carritoActual.quitar(1);
    });
    expect(carritoActual.items.length).toBe(1);

    act(() => {
      carritoActual.vaciar();
    });
    expect(carritoActual.items.length).toBe(0);
    expect(container.querySelector('#precio-total').textContent).toBe('0');
  });
});