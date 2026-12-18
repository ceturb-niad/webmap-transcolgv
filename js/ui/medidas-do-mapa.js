// Medidas em pixels do contêiner do mapa, compartilhadas pelas buscas.
export function criarMedidasDoMapa(mapa) {
  function tamanho() {
    const elemento = mapa.getContainer();
    return { largura: elemento.clientWidth, altura: elemento.clientHeight };
  }

  // Retângulo de um elemento em pixels do contêiner do mapa.
  function retanguloDe(elemento) {
    const origem = mapa.getContainer().getBoundingClientRect();
    const r = elemento.getBoundingClientRect();
    return {
      esquerda: r.left - origem.left,
      topo: r.top - origem.top,
      direita: r.right - origem.left,
      base: r.bottom - origem.top,
    };
  }

  return { tamanho, retanguloDe };
}
