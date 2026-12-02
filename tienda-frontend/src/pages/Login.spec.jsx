import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Login from './Login';
import { AuthProvider } from '../context/AuthContext';
import api from '../api/axios';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('Página Login', () => {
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

  it('debe renderizar los campos requeridos de email, contraseña y botón de envío', () => {
    act(() => {
      root.render(
        <AuthProvider>
          <MemoryRouter>
            <Login />
          </MemoryRouter>
        </AuthProvider>
      );
    });

    const inputEmail = container.querySelector('input[type="email"]');
    const inputPass = container.querySelector('input[type="password"]');
    const botonIngresar = container.querySelector('button[type="submit"]');

    expect(inputEmail).not.toBeNull();
    expect(inputEmail.required).toBeTrue();
    expect(inputPass).not.toBeNull();
    expect(inputPass.required).toBeTrue();
    expect(botonIngresar.textContent).toBe('Ingresar');
  });

  it('no debe llamar al endpoint de login si el formulario se intenta enviar vacío', () => {
    const postSpy = spyOn(api, 'post');

    act(() => {
      root.render(
        <AuthProvider>
          <MemoryRouter>
            <Login />
          </MemoryRouter>
        </AuthProvider>
      );
    });

    const botonIngresar = container.querySelector('button[type="submit"]');
    act(() => {
      botonIngresar.click();
    });

    expect(postSpy).not.toHaveBeenCalled();
  });

  it('debe mostrar alerta de error cuando el backend rechaza las credenciales', async () => {
    spyOn(api, 'post').and.returnValue(
      Promise.reject({ response: { data: { mensaje: 'Credenciales inválidas' } } })
    );

    act(() => {
      root.render(
        <AuthProvider>
          <MemoryRouter initialEntries={['/login']}>
            <Routes>
              <Route path="/login" element={<Login />} />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      );
    });

    const inputEmail = container.querySelector('input[type="email"]');
    const inputPass = container.querySelector('input[type="password"]');
    const form = container.querySelector('form');
    const setNativeValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;

    act(() => {
      setNativeValue.call(inputEmail, 'usuario@duoc.cl');
      inputEmail.dispatchEvent(new Event('input', { bubbles: true }));
      setNativeValue.call(inputPass, 'claveincorrecta');
      inputPass.dispatchEvent(new Event('input', { bubbles: true }));
    });

    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    const alerta = container.querySelector('.alert-danger');
    expect(alerta).not.toBeNull();
    expect(alerta.textContent).toBe('Credenciales inválidas');
  });

  it('debe guardar tokens y redirigir a /admin/productos cuando inicia sesión un ADMIN', async () => {
    spyOn(api, 'post').and.returnValue(
      Promise.resolve({
        data: {
          id: 1,
          nombre: 'Admin',
          email: 'admin@duoc.cl',
          rol: 'ADMIN',
          token: 'jwt-token-admin',
          refreshToken: 'refresh-token-admin'
        }
      })
    );

    act(() => {
      root.render(
        <AuthProvider>
          <MemoryRouter initialEntries={['/login']}>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/admin/productos" element={<div>Panel Productos Admin</div>} />
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      );
    });

    const inputEmail = container.querySelector('input[type="email"]');
    const inputPass = container.querySelector('input[type="password"]');
    const form = container.querySelector('form');
    const setNativeValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;

    act(() => {
      setNativeValue.call(inputEmail, 'admin@duoc.cl');
      inputEmail.dispatchEvent(new Event('input', { bubbles: true }));
      setNativeValue.call(inputPass, 'Admin1234');
      inputPass.dispatchEvent(new Event('input', { bubbles: true }));
    });

    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    expect(localStorage.getItem('token')).toBe('jwt-token-admin');
    expect(container.textContent).toContain('Panel Productos Admin');
  });
});