// O que a caixa da busca por polígono mostra. 'resultado' é a caixa fixa e
// nunca fica oculta; 'arrasto' e 'nenhum' ficam ao lado do polígono e se
// ocultam com o mapa em movimento ou o centro invisível. Antes de fechar vale
// só 'desenho'.
export function faseDaCaixaDoPoligono({ fechado, emArrasto, mapaEmMovimento, centroVisivel, haItinerarios }) {
  if (!fechado) return 'desenho';
  if (!emArrasto && haItinerarios) return 'resultado';
  if (mapaEmMovimento || !centroVisivel) return 'oculta';
  return emArrasto ? 'arrasto' : 'nenhum';
}
