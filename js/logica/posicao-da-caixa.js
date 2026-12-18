// Posição da caixa de resultado em pixels do contêiner: à direita da borda do
// círculo se couber, senão à esquerda; na vertical, centrada no centro do
// círculo e mantida dentro do contêiner. `folga` é a distância da borda e do
// contêiner.
export function posicaoDaCaixa({ centro, raioPx, caixa, conteiner, folga }) {
  const esquerdaDaCaixaADireita = centro.x + raioPx + folga;
  const cabeADireita = esquerdaDaCaixaADireita + caixa.largura <= conteiner.largura - folga;
  const esquerda = cabeADireita
    ? esquerdaDaCaixaADireita
    : centro.x - raioPx - folga - caixa.largura;
  const topoMaximo = conteiner.altura - caixa.altura - folga;
  const topo = Math.max(folga, Math.min(centro.y - caixa.altura / 2, topoMaximo));
  return { lado: cabeADireita ? 'direita' : 'esquerda', esquerda, topo };
}
