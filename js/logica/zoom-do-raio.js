// Zoom que faz o raio ocupar o tamanho-alvo na tela (design, decisão 5): a
// escala do mapa dobra a cada nível de zoom, então a correção é log2(alvo /
// atual). Devolve o novo zoom, ou null para "sem mudança". Os limites de zoom
// do mapa são aplicados por quem chama, não aqui.
// modo 'ativacao': só aproxima. modo 'fim-do-ajuste': os dois sentidos.
export function zoomParaORaio({ zoomAtual, raioAtualPx, raioAlvoPx, variacaoMinima, modo }) {
  const entradasValidas =
    Number.isFinite(zoomAtual) &&
    Number.isFinite(variacaoMinima) &&
    Number.isFinite(raioAtualPx) &&
    Number.isFinite(raioAlvoPx) &&
    raioAtualPx > 0 &&
    raioAlvoPx > 0;
  if (!entradasValidas) return null;
  const variacao = Math.log2(raioAlvoPx / raioAtualPx);
  if (modo === 'ativacao' && variacao < 0) return null;
  if (Math.abs(variacao) < variacaoMinima) return null;
  return zoomAtual + variacao;
}
