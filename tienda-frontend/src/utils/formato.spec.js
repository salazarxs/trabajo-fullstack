import { formatearPrecio, formatearFecha, mensajeError } from './formato';

describe('Utilidades de formato (formato.js)', () => {
  it('debe formatear números en pesos chilenos con signo $ y separador de miles', () => {
    expect(formatearPrecio(15990)).toBe('$15.990');
    expect(formatearPrecio(0)).toBe('$0');
  });

  it('debe formatear una fecha ISO en formato legible es-CL', () => {
    const resultado = formatearFecha('2026-12-02T15:30:00');
    expect(typeof resultado).toBe('string');
    expect(resultado.length).toBeGreaterThan(0);
  });

  it('debe extraer el mensaje personalizado del backend cuando existe', () => {
    const errorBackend = {
      response: { data: { mensaje: 'El correo ya está registrado' } }
    };
    expect(mensajeError(errorBackend)).toBe('El correo ya está registrado');
  });

  it('debe devolver mensaje por defecto si no hay respuesta del servidor', () => {
    expect(mensajeError({})).toBe('No se pudo conectar con el servidor');
  });
});