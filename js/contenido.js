/* Modelo de lectura compartido: un mismo texto para pantalla, audio y PDF. */
(function () {
  'use strict';
  const BV = window.BV;
  function bloques(lista) {
    return (lista || []).flatMap(b => {
      const t = b.t || b.tipo || 'p';
      if (Array.isArray(b.lineas)) return [{ t: 'verso', x: b.lineas.join('\n') }];
      if (t === 'lista') return [{ t, items: b.items || [], x: (b.items || []).join('. ') }];
      if (t === 'comic') return [{ t, paneles: b.paneles || [] }];
      const x = String(b.x || b.texto || '');
      return [{ ...b, t: /^Nota del Editor:/i.test(x) ? 'nota' : t, x }];
    });
  }
  function palabras(lista) {
    return bloques(lista).filter(b => b.t !== 'nota').map(b => b.t === 'comic'
      ? b.paneles.map(p => `${p.texto || ''} ${p.dialogo || ''}`).join(' ')
      : b.x).join(' ').trim().split(/\s+/).filter(Boolean).length;
  }
  function info(r) {
    if (r.acceso !== 'abierto') return { etiqueta: 'Solo ficha · sin texto', clase: 'ficha' };
    if (r.tipo === 'pdf') return { etiqueta: 'Edición disponible', clase: 'edicion' };
    const n = palabras(window.BV_TEXTOS[r.id]?.bloques);
    return { etiqueta: n <= 110 && r.genero === 'narrativo' ? 'Microcuento completo' : r.subgenero === 'poema' ? 'Poema completo' : 'Versión breve completa', clase: 'propio', palabras: n, minutos: Math.max(1, Math.ceil(n / 160)) };
  }
  BV.contenido = { bloques, palabras, info };
  for (const r of window.BV_CATALOGO) {
    if (r.tipo !== 'texto') continue;
    const i = info(r);
    r.tiempo = `${i.minutos} min`;
    if (r.subgenero === 'novela' && i.palabras <= 110) {
      r.subgenero = 'cuento'; r.serie = 'Microcuentos originales';
    }
  }
})();
