const ID_FONTE = 'busca-por-poligono';
const ID_CONTORNO = 'busca-por-poligono-linhas-contorno';
const ID_LINHAS = 'busca-por-poligono-linhas';

const vazia = { type: 'FeatureCollection', features: [] };

// Fonte e duas camadas próprias das linhas recortadas, adicionadas uma vez
// (depois das do editor); ativar e desativar só troca os dados. A feature sai
// sem propriedades: sem `chave`, a seleção a vê como desligada e o popup não
// abre. Sem camada de símbolo (sem setas).
export function criarLinhasDoPoligono({ mapa, config }) {
  const { contorno, linha } = config.itinerario;
  mapa.addSource(ID_FONTE, { type: 'geojson', data: vazia });
  const layout = { 'line-join': 'round', 'line-cap': 'round' };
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
    paint: { 'line-color': config.buscaPorPoligono.linhas.cor, 'line-width': linha.espessura },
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
        features: [
          { type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: pedacos } },
        ],
      });
    },
    esvaziar() {
      fonte.setData(vazia);
    },
  };
}
