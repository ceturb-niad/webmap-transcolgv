// Retângulos em pixels do contêiner do mapa. As bordas contam: o contêiner
// inclui as dele, e a caixa lateral cobre as dela.
export function centroVisivel({ centro, conteiner, caixaLateral }) {
  const { x, y } = centro;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
  const dentro = x >= 0 && x <= conteiner.largura && y >= 0 && y <= conteiner.altura;
  if (!dentro) return false;
  if (caixaLateral == null) return true;
  const sob =
    x >= caixaLateral.esquerda &&
    x <= caixaLateral.direita &&
    y >= caixaLateral.topo &&
    y <= caixaLateral.base;
  return !sob;
}
