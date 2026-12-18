import { tamanhoDaSeta } from './tamanho-da-seta.js';

// Pontos e larguras de traço em pixels do canvas; não desenha. O contorno é um
// traço mais largo por baixo, com o excesso por lado convertido da tela para o
// canvas pelo `iconSize`.
export function geometriaDoChevron({ contorno, linha, setas }) {
  const lado = setas.ladoDoCanvas;
  const { iconSize, extraPorLado } = tamanhoDaSeta({ contorno, linha, setas });
  const larguraDaCor = setas.larguraDoTraco * lado;
  return {
    lado,
    pontos: setas.pontos.map(([x, y]) => [x * lado, y * lado]),
    larguraDaCor,
    larguraDoContorno: larguraDaCor + (2 * extraPorLado) / iconSize,
  };
}
