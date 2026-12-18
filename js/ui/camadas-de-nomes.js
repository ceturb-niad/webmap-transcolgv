import { validarConfiguracaoDosNomes } from '../logica/validar-configuracao-dos-nomes.js';
import { visibilidadeDosLimites } from '../logica/visibilidade-dos-limites.js';

// Ids das fontes criadas por camadas-de-limites.js, repetidos aqui para não
// alterar aquele módulo (design da change nomes-no-mapa, decisão 2).
const FONTES = { municipio: 'limites-municipios', bairro: 'limites-bairros' };

// De baixo para cima, depois dos quatro contornos. `campo` é o atributo do
// dado que traz o nome; o do bairro é só o nome, sem o município.
const CAMADAS = [
  { id: 'limites-municipio-nome', camada: 'municipio', campo: 'municipio' },
  { id: 'limites-bairro-nome', camada: 'bairro', campo: 'bairro' },
];

function propriedadesDaCamada(nomes, { id, camada, campo }, visibilidade) {
  const estilo = nomes[camada];
  const definicao = {
    id,
    type: 'symbol',
    source: FONTES[camada],
    minzoom: estilo.zoomInicial,
    layout: {
      'text-field': ['get', campo],
      'text-font': [nomes.fonte],
      'text-size': estilo.tamanho,
      'text-allow-overlap': !estilo.podeOmitir,
      visibility: visibilidade,
    },
    paint: {
      'text-color': nomes.corDoTexto,
      'text-halo-color': nomes.halo.cor,
      'text-halo-width': nomes.halo.largura,
    },
  };
  // Só o município tem zoom final; o bairro aparece até o zoom máximo.
  if (estilo.zoomFinal !== undefined) {
    definicao.maxzoom = estilo.zoomFinal;
  }
  return definicao;
}

// Entrega os glifos e cria as duas camadas de símbolos sobre as fontes dos
// contornos. Deve ser chamada no `load`, logo depois de criarCamadasDeLimites,
// pois `setGlyphs` só vale depois dele e as fontes precisam existir. Lança,
// nomeando o campo, se a configuração dos nomes for inválida.
export function criarCamadasDeNomes({ mapa, config }) {
  const { limites } = config;
  const { nomes } = limites;
  validarConfiguracaoDosNomes(nomes);
  mapa.setGlyphs(nomes.caminhoGlifos);
  const visibilidadeInicial = visibilidadeDosLimites(config.baseInicial, limites.baseVisivel);
  for (const camada of CAMADAS) {
    mapa.addLayer(propriedadesDaCamada(nomes, camada, visibilidadeInicial));
  }
  return {
    aplicarBase(idBaseAtiva) {
      const visibilidade = visibilidadeDosLimites(idBaseAtiva, limites.baseVisivel);
      for (const { id } of CAMADAS) mapa.setLayoutProperty(id, 'visibility', visibilidade);
    },
  };
}
