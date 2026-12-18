import { poligonoDoCirculo } from '../logica/geometria-local.js';

const ID_FONTE = 'busca-por-area';
const ID_PREENCHIMENTO = 'busca-por-area-preenchimento';
const ID_BORDA = 'busca-por-area-borda';
const ID_LINHAS_CONTORNO = 'busca-por-area-linhas-contorno';
const ID_LINHAS = 'busca-por-area-linhas';

const vazia = { type: 'FeatureCollection', features: [] };

// Uma fonte e quatro camadas próprias, adicionadas uma vez, acima das camadas
// de itinerário (design, decisão 7). Ativar e desativar só troca os dados. A
// feature das linhas recortadas sai sem propriedades: sem `chave`, a seleção a
// vê como desligada e o popup não abre. Sem camada de símbolo (sem texto).
export function criarCirculoDaBusca({ mapa, config }) {
  const { circulo, linhas, ladosDoCirculo } = config.buscaPorArea;
  const { contorno, linha } = config.itinerario;
  mapa.addSource(ID_FONTE, { type: 'geojson', data: vazia });
  // O tipo que o filtro enxerga pode vir sem o prefixo "Multi" (hipótese, não
  // confirmada na documentação): aceitar os dois nomes não depende da resposta.
  const soPoligono = ['in', ['geometry-type'], ['literal', ['Polygon', 'MultiPolygon']]];
  const soLinhas = ['in', ['geometry-type'], ['literal', ['LineString', 'MultiLineString']]];
  const layout = { 'line-join': 'round', 'line-cap': 'round' };
  mapa.addLayer({
    id: ID_PREENCHIMENTO,
    type: 'fill',
    source: ID_FONTE,
    filter: soPoligono,
    paint: { 'fill-color': circulo.cor, 'fill-opacity': circulo.opacidadeDoPreenchimento },
  });
  mapa.addLayer({
    id: ID_BORDA,
    type: 'line',
    source: ID_FONTE,
    filter: soPoligono,
    layout,
    paint: { 'line-color': circulo.cor, 'line-width': circulo.espessura },
  });
  mapa.addLayer({
    id: ID_LINHAS_CONTORNO,
    type: 'line',
    source: ID_FONTE,
    filter: soLinhas,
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
    filter: soLinhas,
    layout,
    paint: { 'line-color': linhas.cor, 'line-width': linha.espessura },
  });
  const fonte = mapa.getSource(ID_FONTE);

  return {
    // `pedacos` vazio desenha só o círculo (antes da primeira interação).
    atualizar({ centro, raio, pedacos }) {
      const features = [
        {
          type: 'Feature',
          properties: {},
          geometry: { type: 'Polygon', coordinates: [poligonoDoCirculo(centro, raio, ladosDoCirculo)] },
        },
      ];
      if (pedacos.length > 0) {
        features.push({
          type: 'Feature',
          properties: {},
          geometry: { type: 'MultiLineString', coordinates: pedacos },
        });
      }
      fonte.setData({ type: 'FeatureCollection', features });
    },
    esvaziar() {
      fonte.setData(vazia);
    },
  };
}
