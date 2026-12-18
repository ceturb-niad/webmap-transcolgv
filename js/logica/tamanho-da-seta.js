// Altura do chevron no canvas, em pixels, a partir dos pontos e do lado.
export function alturaDoChevron(setas) {
  const ys = setas.pontos.map(([, y]) => y);
  return (Math.max(...ys) - Math.min(...ys)) * setas.ladoDoCanvas;
}

// `iconSize` faz a seta acompanhar a espessura do contorno da linha: a altura
// que ela tem na tela é razão × espessura. `extraPorLado` é quanto o contorno da
// linha excede a linha colorida de cada lado, em pixels de tela; a geometria o
// converte para pixels do canvas.
export function tamanhoDaSeta({ contorno, linha, setas }) {
  return {
    iconSize: (setas.razaoAlturaPorContorno * contorno.espessura) / alturaDoChevron(setas),
    extraPorLado: (contorno.espessura - linha.espessura) / 2,
  };
}
