const ID_FONTE = 'duas-regioes-trechos';
const ID_CONTORNO = 'duas-regioes-trechos-contorno';
const ID_LINHAS = 'duas-regioes-trechos-linhas';

const vazia = { type: 'FeatureCollection', features: [] };

// Fonte e camadas próprias dos trechos de A (design, decisão 6), adicionadas
// uma vez; ativar e desativar só troca os dados. A feature sai sem
// propriedades: sem `chave`, a seleção a vê como desligada e o popup não abre.
// Sem camada de símbolo (sem setas).
export function criarTrechosDasDuasRegioes({ mapa, config }) {
  const { contorno } = config.itinerario;
  const layout = { 'line-join': 'round', 'line-cap': 'round' };
  mapa.addSource(ID_FONTE, { type: 'geojson', data: vazia });
  mapa.addLayer({
    id: ID_CONTORNO,
    type: 'line',
    source: ID_FONTE,
    layout,
    paint: {
      'line-color': contorno.cor,
      'line-opacity': contorno.opacidade,
      'line-width': contorno.espessura,
    },
  });
  mapa.addLayer({
    id: ID_LINHAS,
    type: 'line',
    source: ID_FONTE,
    layout,
    paint: {
      'line-color': config.buscaPorPoligono.linhas.cor,
      'line-width': config.itinerariosEmDuasRegioes.trechos.espessura,
    },
  });
  const fonte = mapa.getSource(ID_FONTE);

  return {
    atualizar(pedacos) {
      if (pedacos.length === 0) {
        fonte.setData(vazia);
        return;
      }
      fonte.setData({
        type: 'FeatureCollection',
        features: [{ type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: pedacos } }],
      });
    },
    esvaziar() {
      fonte.setData(vazia);
    },
  };
}
