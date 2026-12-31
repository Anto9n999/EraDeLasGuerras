import { describe, expect, it } from 'vitest';
import { textoDedo as d } from './textoDedo';
describe('textos con el dedo', () => {
  it('quita las teclas entre paréntesis y al final de los botones', () => {
    expect(d('Cerrar · Esc')).toBe('Cerrar'); expect(d('Cerrar · N')).toBe('Cerrar'); expect(d('Entrar en la cueva (E)')).toBe('Entrar en la cueva');
    expect(d('pulsa «Construir» (o Enter). Esc para salir.')).toBe('pulsa «Construir».'); expect(d('un lado · R para girar · Esc para cancelar')).toBe('un lado');
    expect(d('aprendes el grito de guerra (T).')).toBe('aprendes el grito de guerra.');
  });
  it('la tecla con algo detrás no se queda (H120)', () => {
    expect(d('Todavía no puedes domar a esta bestia (E: qué falta)')).toBe('Todavía no puedes domar a esta bestia (toca: qué falta)'); expect(d('Excavar (E · 80 oro, 40 comida)')).toBe('Excavar (80 oro, 40 comida)'); expect(d('Pica con el Rey (E junto a las vetas)')).toBe('Pica con el Rey (junto a las vetas)');
  });
  it('cambia pulsar y hacer clic por tocar', () => {
    expect(d('Pulsa E junto a un yacimiento')).toBe('Toca el botón de acción junto a un yacimiento'); expect(d('¡Pica! Pulsa E')).toBe('¡Pica! Toca el botón de acción');
    expect(d('Haz clic en la granja y entrena')).toBe('Toca la granja y entrena'); expect(d('Haz clic donde quieras tu castillo')).toBe('Toca donde quieras tu castillo');
    expect(d('Pasa el ratón por encima de cada barco.')).toBe('Toca cada barco.'); expect(d('(pasa el ratón por encima para ver qué hacen)')).toBe('(toca para ver qué hacen)');
    expect(d('¡Domada! Pulsa M para montarlo.')).toBe('¡Domada! Toca «Montar» en tu lista de bestias para subirte a él.');
  });
  it('las frases más vistas dicen qué botón es', () => {
    expect(d('Pulsa T para el grito de guerra (+30 % de ataque 12 s).')).toBe('Toca «Grito de guerra»: tus tropas atacan un 30 % más fuerte 12 segundos.');
    expect(d('Estás en modo Rey: pulsa V para la vista aérea y mover la cámara.')).toBe('Estás en modo Rey: toca el botón de la vista para ver la ciudad desde arriba y mover la cámara.');
    expect(d('Pulsa C para volver con tu Rey desde cualquier sitio.')).toBe('Toca «Ir al Rey» para volver con él desde cualquier sitio.');
    expect(d('Luego pulsa M para montarla.')).toBe('Luego toca «Montar» en tu lista de bestias para subirte a ella.');
  });
  it('no toca lo que no son teclas, y repetirlo no cambia nada', () => {
    for (const t of ['Nivel 3 · 40 de vida', 'Pulsa «Construir» para acabar', 'Era del Vapor (3)', 'Vitamina · A punto', 'Rueda de ritmo: golpea a tiempo', 'pulsa para derogar']) expect(d(t)).toBe(t);
    for (const t of ['Cerrar · Esc', 'Haz clic en la granja', 'Pulsa E ya']) expect(d(d(t))).toBe(d(t));
  });
});
