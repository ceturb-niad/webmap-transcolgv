import { caixaDosItinerarios } from './caixa-dos-itinerarios.js';
import { enquadramentoDoPoligono } from './enquadramento-do-poligono.js';

// Enquadramento final do resultado (design, decisão 5): o mesmo padding do
// enquadramento do polígono, que reserva a caixa lateral e a caixa fixa, mais o
// zoom máximo, que o do polígono não aplica. `null` se o conjunto não tem caixa.
export function enquadramentoDoConjunto({ features, zoomMaximo, ...medidas }) {
  const caixa = caixaDosItinerarios(features);
  if (caixa === null) return null;
  const { limites, opcoes } = enquadramentoDoPoligono({ anel: caixa, ...medidas });
  return { limites, opcoes: { ...opcoes, maxZoom: zoomMaximo } };
}
