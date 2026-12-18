import { tamanhoDaSeta } from '../logica/tamanho-da-seta.js';
import { PREFIXO_DO_ICONE } from '../logica/icones-das-setas.js';
import { registrarIconesDasSetas } from './icones-das-setas.js';

const ID_FONTE = 'itinerarios';
const ID_CONTORNO = 'itinerarios-contorno';
const ID_LINHA = 'itinerarios-linha';
const ID_SETA_CONTORNO = 'itinerarios-seta-contorno';
const ID_SETA = 'itinerarios-seta';
const IDS_DAS_CAMADAS = [ID_CONTORNO, ID_LINHA, ID_SETA_CONTORNO, ID_SETA];

// Uma fonte com todas as features (já com `_cor`), duas camadas de linha e duas
// de símbolo (as setas), só com as ligadas no filtro. As camadas entram sem `beforeId`, logo acima das
// bases, e a troca de base (só `visibility`) não as afeta. O filtro por `chave`
// é expressão de dados, não seletor nem id de HTML.
export function criarCamadasDeItinerario({ mapa, features, config }) {
  const { contorno, linha } = config.itinerario;
  mapa.addSource(ID_FONTE, {
    type: 'geojson',
    data: { type: 'FeatureCollection', features },
  });
  const filtroVazio = ['in', ['get', 'chave'], ['literal', []]];
  const layout = { 'line-join': 'round', 'line-cap': 'round' };
  mapa.addLayer({
    id: ID_CONTORNO,
    type: 'line',
    source: ID_FONTE,
    filter: filtroVazio,
    layout,
    paint: {
      'line-color': contorno.cor,
      'line-opacity': contorno.opacidade,
      'line-width': contorno.espessura,
    },
  });
  mapa.addLayer({
    id: ID_LINHA,
    type: 'line',
    source: ID_FONTE,
    filter: filtroVazio,
    layout,
    paint: {
      'line-color': ['get', '_cor'],
      'line-width': linha.espessura,
    },
  });
  const icones = registrarIconesDasSetas({ mapa, features, config });
  const { setas } = config;
  const { iconSize } = tamanhoDaSeta({ contorno, linha, setas });
  // Sem colisão: todas as setas aparecem, inclusive as sobrepostas (design,
  // decisão 7). Corte por zoom pelo minzoom, logo a camada nem é processada.
  const layoutDaSeta = (icone) => ({
    'symbol-placement': 'line',
    'symbol-spacing': setas.espacamento,
    'icon-image': icone,
    'icon-size': iconSize,
    'icon-allow-overlap': true,
    'icon-rotation-alignment': 'map',
  });
  mapa.addLayer({
    id: ID_SETA_CONTORNO,
    type: 'symbol',
    source: ID_FONTE,
    minzoom: setas.zoomMinimo,
    filter: filtroVazio,
    layout: layoutDaSeta(icones.contorno),
  });
  mapa.addLayer({
    id: ID_SETA,
    type: 'symbol',
    source: ID_FONTE,
    minzoom: setas.zoomMinimo,
    filter: filtroVazio,
    layout: layoutDaSeta(['concat', PREFIXO_DO_ICONE, ['get', '_cor']]),
  });
  return {
    atualizar(chavesLigadas) {
      const filtro = ['in', ['get', 'chave'], ['literal', chavesLigadas]];
      for (const id of IDS_DAS_CAMADAS) mapa.setFilter(id, filtro);
    },
  };
}
