// Posição da caixa em pixels do contêiner: à direita da caixa envolvente do
// polígono se couber, senão à esquerda; na vertical, centrada na caixa
// envolvente e mantida dentro do contêiner. `folga` é a distância ao polígono
// e à borda do contêiner.
export function posicaoDaCaixaDoPoligono({ caixaDoPoligono, caixa, conteiner, folga }) {
  const esquerdaADireita = caixaDoPoligono.direita + folga;
  const cabeADireita = esquerdaADireita + caixa.largura <= conteiner.largura - folga;
  const esquerda = cabeADireita
    ? esquerdaADireita
    : caixaDoPoligono.esquerda - folga - caixa.largura;
  const centroY = (caixaDoPoligono.topo + caixaDoPoligono.base) / 2;
  const topoMaximo = conteiner.altura - caixa.altura - folga;
  const topo = Math.max(folga, Math.min(centroY - caixa.altura / 2, topoMaximo));
  return { lado: cabeADireita ? 'direita' : 'esquerda', esquerda, topo };
}
