import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import RutaProtegida from './RutaProtegida';
import { AuthProvider } from '../context/AuthContext';
import api from '../api/axios';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('Componente RutaProtegida', () => {
  let container;
  let root;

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

  it('debe redirigir a /login si no hay usuario autenticado', () => {
    act(() => {
      root.render(
        <AuthProvider>
          <MemoryRouter initialEntries={['/admin/productos']}>
            <Routes>
              <Route path="/login" element={<div>Vista Login</div>} />
              <Route
                path="/admin/productos"
                element={
                  <RutaProtegida roles={['ADMIN']}>
                    <div>Panel Admin</div>
                  </RutaProtegida>
                }
              />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      );
    });

    expect(container.textContent).toContain('Vista Login');
    expect(container.textContent).not.toContain('Panel Admin');
  });

  it('debe permitir acceso anónimo cuando permitirAnonimo es true', () => {
    act(() => {
      root.render(
        <AuthProvider>
          <MemoryRouter initialEntries={['/tienda']}>
            <Routes>
              <Route
                path="/tienda"
                element={
                  <RutaProtegida permitirAnonimo={true}>
                    <div>Catálogo Público</div>
                  </RutaProtegida>
                }
              />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      );
    });

    expect(container.textContent).toContain('Catálogo Público');
  });

  it('debe redirigir a /no-autorizado si el usuario no tiene el rol requerido', async () => {
    localStorage.setItem('token', 'token-cliente');
    spyOn(api, 'get').and.returnValue(
      Promise.resolve({ data: { id: 2, nombre: 'Cliente', email: 'cliente@duoc.cl', rol: 'CLIENTE' } })
    );

    await act(async () => {
      root.render(
        <AuthProvider>
          <MemoryRouter initialEntries={['/admin/productos']}>
            <Routes>
              <Route path="/no-autorizado" element={<div>Acceso Denegado</div>} />
              <Route
                path="/admin/productos"
                element={
                  <RutaProtegida roles={['ADMIN']}>
                    <div>Panel Admin</div>
                  </RutaProtegida>
                }
              />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      );
    });

    expect(container.textContent).toContain('Acceso Denegado');
    expect(container.textContent).not.toContain('Panel Admin');
  });

  it('debe renderizar el contenido protegido si el usuario tiene rol ADMIN', async () => {
    localStorage.setItem('token', 'token-admin');
    spyOn(api, 'get').and.returnValue(
      Promise.resolve({ data: { id: 1, nombre: 'Admin', email: 'admin@duoc.cl', rol: 'ADMIN' } })
    );

    await act(async () => {
      root.render(
        <AuthProvider>
          <MemoryRouter initialEntries={['/admin/productos']}>
            <Routes>
              <Route
                path="/admin/productos"
                element={
                  <RutaProtegida roles={['ADMIN']}>
                    <div>Panel Admin</div>
                  </RutaProtegida>
                }
              />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      );
    });

    expect(container.textContent).toContain('Panel Admin');
  });
});