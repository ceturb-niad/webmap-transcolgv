import {
  limitesDoConjunto,
  opcoesDaSelecao,
} from '../logica/enquadramento.js';

// Enquadra as features ligadas quando o técnico aciona o botão. As larguras
// são medidas no clique, não na abertura, porque a janela pode ter sido
// redimensionada.
export function criarEnquadramento({ mapa, caixaLateral, config }) {
  return {
    enquadrar(featuresLigadas, larguraDaCaixaFixa) {
      if (featuresLigadas.length === 0) return;
      const limites = limitesDoConjunto(featuresLigadas);
      if (limites === null) return;
      const opcoes = opcoesDaSelecao({
        larguraDaCaixaLateral: caixaLateral.getBoundingClientRect().width,
        larguraDaCaixaFixa,
        larguraDoMapa: mapa.getContainer().getBoundingClientRect().width,
        enquadramento: config.enquadramento,
      });
      mapa.fitBounds(limites, opcoes);
    },
  };
}
