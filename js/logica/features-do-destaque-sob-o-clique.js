import { featuresLigadasSobOClique } from './features-ligadas-sob-o-clique.js';

// Com um itinerário destacado (design, decisão 12), o ponto clicado ou sob o
// cursor traz só ele, se ele está ligado e sob o ponto. Sem destaque, ou sem
// ele sob o ponto, vale a regra de sempre: todas as ligadas.
export function featuresDoDestaqueSobOClique(featuresSobOPonto, selecao, chaveEmDestaque) {
  if (chaveEmDestaque != null) {
    const doDestaque = featuresSobOPonto.filter(({ properties }) => properties.chave === chaveEmDestaque);
    const itens = featuresLigadasSobOClique(doDestaque, selecao);
    if (itens.length > 0) return itens;
  }
  return featuresLigadasSobOClique(featuresSobOPonto, selecao);
}
