import { montarEstilo } from '../logica/montar-estilo.js';
import { visibilidadeDasBases } from '../logica/alternar-base.js';

function zoomMaximoDa(config, idBase) {
  return config.bases.find((base) => base.id === idBase).zoomMaximo;
}

export function criarMapa({ maplibregl, container, config, textos }) {
  const mapa = new maplibregl.Map({
    container,
    style: montarEstilo(config),
    center: config.vistaInicial.centro,
    zoom: config.vistaInicial.zoom,
    maxZoom: zoomMaximoDa(config, config.baseInicial),
    // Só entra se configurado: a biblioteca mescla as opções por spread, e uma
    // chave com undefined apagaria o padrão dela.
    ...(config.limitesDoMapa?.zoomMinimo !== undefined && { minZoom: config.limitesDoMapa.zoomMinimo }),
    // A biblioteca mescla estas chaves aos textos padrão (em inglês).
    locale: {
      'NavigationControl.ZoomIn': textos.aproximarMapa,
      'NavigationControl.ZoomOut': textos.afastarMapa,
    },
    // Controle adicionado abaixo, com compact: false, para a atribuição ficar
    // sempre visível.
    attributionControl: false,
  });
  mapa.addControl(new maplibregl.AttributionControl({ compact: false }));
  // Logo depois da atribuição, para ficar acima dela sem depender de outro
  // controle; o que for adicionado depois fica acima do zoom.
  mapa.addControl(new maplibregl.NavigationControl({ showCompass: false, showZoom: true }), 'bottom-right');
  // O design exige avisar o mapa do redimensionamento; não depende só do
  // acompanhamento automático da biblioteca.
  window.addEventListener('resize', () => mapa.resize());
  return mapa;
}

// Alterna a base só pela visibilidade das camadas, sem setStyle, para as
// camadas de itinerário acima das bases não serem descartadas.
export function ativarBase(mapa, config, idBase) {
  const visibilidade = visibilidadeDasBases(config.bases, idBase);
  for (const [id, valor] of Object.entries(visibilidade)) {
    mapa.setLayoutProperty(id, 'visibility', valor);
  }
  mapa.setMaxZoom(zoomMaximoDa(config, idBase));
}
