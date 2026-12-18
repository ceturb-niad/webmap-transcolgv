import { validarConfiguracaoDoDestaque } from '../logica/validar-configuracao-do-destaque.js';
import { pinturaDoDestaque } from '../logica/pintura-do-destaque.js';
import { visibilidadeDosLimites } from '../logica/visibilidade-dos-limites.js';

const FONTE = 'destaque-da-area';

// Ids das camadas criadas por camadas-de-limites.js e camadas-de-nomes.js,
// repetidos aqui para não alterar aqueles módulos (design da change
// duplo-clique-nos-limites, decisão 1). `beforeId` é a camada de nome mais
// baixa: o destaque fica sob os nomes e sobre os contornos (decisão 2).
const ANTES_DOS_NOMES = 'limites-municipio-nome';
const CONTORNOS = {
  municipioClaro: 'limites-municipio-claro',
  municipioEscuro: 'limites-municipio-escuro',
  bairroClaro: 'limites-bairro-claro',
  bairroEscuro: 'limites-bairro-escuro',
};

const ID_FUNDO = 'destaque-fundo';
const ID_CONTORNO = 'destaque-contorno';
const ID_LINHA = 'destaque-linha';

function opacidadesDeBase({ municipio, bairro }) {
  return {
    municipioClaro: municipio.linhaClara.opacidade,
    municipioEscuro: municipio.contornoEscuro.opacidade,
    bairroClaro: bairro.linhaClara.opacidade,
    bairroEscuro: bairro.contornoEscuro.opacidade,
  };
}

// Cria a fonte (vazia) e as três camadas do destaque: fundo, contorno escuro e
// linha tracejada. Deve ser chamada no `load`, depois dos nomes, pois depende
// das camadas de contorno e de nome já existirem. Lança, nomeando o campo, se
// a configuração do destaque for inválida.
export function criarCamadasDeDestaque({ mapa, config }) {
  const { destaque, limites } = config;
  validarConfiguracaoDoDestaque(destaque);
  const base = opacidadesDeBase(limites);
  const vazia = () => ({ type: 'FeatureCollection', features: [] });
  const visibilidadeInicial = visibilidadeDosLimites(config.baseInicial, limites.baseVisivel);
  const layout = { 'line-join': 'round', visibility: visibilidadeInicial };

  mapa.addSource(FONTE, { type: 'geojson', data: vazia() });
  mapa.addLayer(
    {
      id: ID_FUNDO,
      type: 'fill',
      source: FONTE,
      layout: { visibility: visibilidadeInicial },
      paint: { 'fill-color': destaque.fundo.cor, 'fill-opacity': 0 },
    },
    ANTES_DOS_NOMES,
  );
  mapa.addLayer(
    {
      id: ID_CONTORNO,
      type: 'line',
      source: FONTE,
      layout,
      paint: {
        'line-color': destaque.contornoEscuro.cor,
        'line-width': destaque.linha.espessura + destaque.contornoEscuro.acrescimo,
        'line-opacity': destaque.contornoEscuro.opacidade,
      },
    },
    ANTES_DOS_NOMES,
  );
  mapa.addLayer(
    {
      id: ID_LINHA,
      type: 'line',
      source: FONTE,
      layout,
      paint: {
        'line-color': destaque.linha.cor,
        'line-width': destaque.linha.espessura,
        'line-opacity': destaque.linha.opacidade,
        'line-dasharray': destaque.linha.tracejado,
      },
    },
    ANTES_DOS_NOMES,
  );

  function aplicarPintura(destacado) {
    const pintura = pinturaDoDestaque({
      destacado,
      fator: destaque.atenuacao.fator,
      opacidadeDoFundo: destaque.fundo.opacidade,
      base,
    });
    mapa.setPaintProperty(ID_FUNDO, 'fill-opacity', pintura.fundo);
    for (const [chave, id] of Object.entries(CONTORNOS)) {
      mapa.setPaintProperty(id, 'line-opacity', pintura[chave]);
    }
  }

  function limpar() {
    mapa.getSource(FONTE).setData(vazia());
    aplicarPintura(false);
  }

  return {
    destacar(feature) {
      mapa.getSource(FONTE).setData({ type: 'FeatureCollection', features: [feature] });
      aplicarPintura(true);
    },
    limpar,
    aplicarBase(idBaseAtiva) {
      const visibilidade = visibilidadeDosLimites(idBaseAtiva, limites.baseVisivel);
      for (const id of [ID_FUNDO, ID_CONTORNO, ID_LINHA]) {
        mapa.setLayoutProperty(id, 'visibility', visibilidade);
      }
      if (visibilidade === 'none') limpar();
    },
  };
}
