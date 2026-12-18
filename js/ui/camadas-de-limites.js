import { validarConfiguracaoDosLimites } from '../logica/validar-configuracao-dos-limites.js';
import { visibilidadeDosLimites } from '../logica/visibilidade-dos-limites.js';

const FONTES = { municipios: 'limites-municipios', bairros: 'limites-bairros' };

// De baixo para cima (design, decisão 6): cada contorno tem a linha escura e,
// sobre ela, a clara; o de bairro fica acima do de município.
const CAMADAS = [
  { id: 'limites-municipio-escuro', fonte: FONTES.municipios, camada: 'municipio', linha: 'contornoEscuro' },
  { id: 'limites-municipio-claro', fonte: FONTES.municipios, camada: 'municipio', linha: 'linhaClara' },
  { id: 'limites-bairro-escuro', fonte: FONTES.bairros, camada: 'bairro', linha: 'contornoEscuro' },
  { id: 'limites-bairro-claro', fonte: FONTES.bairros, camada: 'bairro', linha: 'linhaClara' },
];

function pintura(estilo, linha) {
  if (linha === 'linhaClara') {
    return {
      'line-color': estilo.linhaClara.cor,
      'line-width': estilo.linhaClara.espessura,
      'line-opacity': estilo.linhaClara.opacidade,
    };
  }
  const { contornoEscuro, linhaClara } = estilo;
  return {
    'line-color': contornoEscuro.cor,
    'line-width': linhaClara.espessura + contornoEscuro.acrescimo,
    'line-opacity': contornoEscuro.opacidade,
  };
}

// Cria as fontes (vazias) e as quatro camadas de linha. Deve ser chamada no
// `load` do mapa, antes das camadas de itinerário: como elas entram sem
// `beforeId`, tudo que já existe fica abaixo delas. Lança, nomeando o campo, se
// a configuração dos limites for inválida.
export function criarCamadasDeLimites({ mapa, config }) {
  const { limites } = config;
  validarConfiguracaoDosLimites(limites);
  const vazia = () => ({ type: 'FeatureCollection', features: [] });
  for (const id of Object.values(FONTES)) {
    mapa.addSource(id, { type: 'geojson', data: vazia() });
  }
  const visibilidadeInicial = visibilidadeDosLimites(config.baseInicial, limites.baseVisivel);
  for (const { id, fonte, camada, linha } of CAMADAS) {
    const estilo = limites[camada];
    mapa.addLayer({
      id,
      type: 'line',
      source: fonte,
      minzoom: estilo.zoomInicial,
      layout: { 'line-join': 'round', 'line-cap': 'round', visibility: visibilidadeInicial },
      paint: pintura(estilo, linha),
    });
  }
  return {
    // `arquivo`: 'municipios' ou 'bairros'.
    entregarDados(arquivo, geojson) {
      mapa.getSource(FONTES[arquivo]).setData(geojson);
    },
    aplicarBase(idBaseAtiva) {
      const visibilidade = visibilidadeDosLimites(idBaseAtiva, limites.baseVisivel);
      for (const { id } of CAMADAS) mapa.setLayoutProperty(id, 'visibility', visibilidade);
    },
  };
}
