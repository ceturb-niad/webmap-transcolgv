const ID_FONTE = 'duas-regioes-destaque';
const ID_BORDA = 'duas-regioes-destaque-borda';
const ID_LINHA = 'duas-regioes-destaque-linha';

const vazia = { type: 'FeatureCollection', features: [] };

// Destaque de um itinerário (design, decisão 6): fonte e duas camadas próprias,
// adicionadas uma vez, borda por baixo e linha por cima. A fonte leva a feature
// inteira, com as propriedades (inclusive `chave`), para o clique sobre o
// destaque achar a feature ligada embaixo e abrir o popup existente. Só um
// itinerário por vez. Sem camada de símbolo.
export function criarDestaqueDoItinerario({ mapa, config }) {
  const { destaque } = config.itinerariosEmDuasRegioes;
  const layout = { 'line-join': 'round', 'line-cap': 'round' };
  mapa.addSource(ID_FONTE, { type: 'geojson', data: vazia });
  mapa.addLayer({
    id: ID_BORDA,
    type: 'line',
    source: ID_FONTE,
    layout,
    paint: { 'line-color': destaque.borda.cor, 'line-width': destaque.borda.espessura },
  });
  mapa.addLayer({
    id: ID_LINHA,
    type: 'line',
    source: ID_FONTE,
    layout,
    paint: { 'line-color': destaque.cor, 'line-width': destaque.espessura },
  });
  const fonte = mapa.getSource(ID_FONTE);
  let chave = null;

  return {
    destacar(feature) {
      chave = feature.properties.chave;
      fonte.setData({ type: 'FeatureCollection', features: [feature] });
    },
    remover() {
      chave = null;
      fonte.setData(vazia);
    },
    chave: () => chave,
  };
}
