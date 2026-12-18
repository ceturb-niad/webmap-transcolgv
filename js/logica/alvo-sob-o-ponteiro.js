function maisProximo(ponteiro, pontos, limite) {
  let melhor = null;
  let menor = limite;
  pontos.forEach((ponto, indice) => {
    const d = Math.hypot(ponteiro.x - ponto.x, ponteiro.y - ponto.y);
    if (d < menor) {
      menor = d;
      melhor = indice;
    }
  });
  return melhor;
}

// Quem responde ao ponteiro (design, decisão 3). O vértice tem prioridade
// dentro da distância dele, mesmo com um marcador mais perto; fora dela, vale o
// marcador mais próximo ao alcance. Em pixels de tela.
export function alvoSobOPonteiro({
  ponteiro,
  vertices,
  marcadores,
  prioridadeDoVerticePx,
  alcanceDoMarcadorPx,
}) {
  if (!ponteiro || !Number.isFinite(ponteiro.x) || !Number.isFinite(ponteiro.y)) return null;
  const vertice = maisProximo(ponteiro, vertices, prioridadeDoVerticePx);
  if (vertice !== null) return { tipo: 'vertice', indice: vertice };
  const marcador = maisProximo(ponteiro, marcadores, alcanceDoMarcadorPx);
  if (marcador !== null) return { tipo: 'marcador', indice: marcador };
  return null;
}
