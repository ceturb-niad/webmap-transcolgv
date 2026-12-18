import { indexarAreas } from '../logica/ponto-na-area.js';
import { bairroSobOPonto } from '../logica/bairro-sob-o-ponto.js';
import { eventoLimpaODestaque } from '../logica/evento-que-limpa-o-destaque.js';
import { limitesDoConjunto, paddingDoEnquadramento } from '../logica/enquadramento.js';
import { visibilidadeDosLimites } from '../logica/visibilidade-dos-limites.js';

// Duplo clique num bairro: enquadra e destaca, sem popup. O município não é
// clicável (decisão do humano em 17/12/2026). Cria os
// ouvintes depois do popup e do editor de polígono (design da change
// duplo-clique-nos-limites, decisão 6): os ouvintes de `mousemove` rodam na
// ordem de registro, então este escreve o cursor por último e só sobre área,
// deixando o que os outros puseram fora dela.
//
// `itinerarioLigadoSob(ponto)` e `editorAtivo()` vêm de fora porque dependem da
// seleção e dos editores, que este módulo não conhece.
export function criarGestoDeDestaque({
  mapa,
  config,
  destaque,
  caixaLateral,
  itinerarioLigadoSob,
  editorAtivo,
}) {
  const { limites } = config;
  let indiceDeBairros = null;
  let baseAtiva = config.baseInicial;
  let destacado = false;
  let arrastando = false;
  let pontoPendente = null;
  let quadroPedido = false;

  const nosLimites = () => visibilidadeDosLimites(baseAtiva, limites.baseVisivel) === 'visible';

  function bairroEm(lngLat) {
    return bairroSobOPonto({
      ponto: [lngLat.lng, lngLat.lat],
      zoom: mapa.getZoom(),
      zoomDosBairros: limites.bairro.zoomInicial,
      bairros: indiceDeBairros,
    });
  }

  // Bairro clicável sob o ponto, ou null: o itinerário ligado tem prioridade, e
  // o editor ativo cede o gesto. A consulta ao mapa vem por último, por ser a cara.
  function bairroClicavel(evento) {
    if (!nosLimites() || editorAtivo()) return null;
    const bairro = bairroEm(evento.lngLat);
    if (bairro === null || itinerarioLigadoSob(evento.point)) return null;
    return bairro;
  }

  function limpar() {
    if (!destacado) return;
    destacado = false;
    destaque.limpar();
  }

  function enquadrar(feature) {
    const caixa = limitesDoConjunto([feature]);
    if (caixa === null) return;
    const { zoomMaximo, margemPx, duracaoMs } = config.destaque.enquadramento;
    mapa.fitBounds(caixa, {
      padding: paddingDoEnquadramento(caixaLateral.getBoundingClientRect().width, margemPx),
      maxZoom: zoomMaximo,
      duration: duracaoMs,
    });
  }

  function atualizarCursor() {
    quadroPedido = false;
    const evento = pontoPendente;
    pontoPendente = null;
    if (evento === null || arrastando) return;
    if (bairroClicavel(evento) !== null) mapa.getCanvas().style.cursor = 'pointer';
  }

  mapa.on('mousemove', (evento) => {
    pontoPendente = evento;
    if (quadroPedido) return;
    quadroPedido = true;
    requestAnimationFrame(atualizarCursor);
  });

  mapa.on('dblclick', (evento) => {
    if (!nosLimites() || editorAtivo()) return;
    const bairro = bairroClicavel(evento);
    if (bairro !== null) {
      // Sem isto o zoom padrão do duplo clique se somaria ao enquadramento.
      evento.preventDefault();
      destaque.destacar(bairro);
      destacado = true;
      // Adiado porque o mapa (6.16.0) chama `stop` na animação logo depois de
      // disparar o `dblclick`, o que cancelaria um `fitBounds` feito aqui dentro.
      setTimeout(() => enquadrar(bairro), 0);
    } else if (eventoLimpaODestaque({ tipo: 'dblclick', emArea: false })) {
      limpar();
    }
  });

  mapa.on('click', () => {
    if (eventoLimpaODestaque({ tipo: 'click' })) limpar();
  });

  // `dragstart` só vem do arraste do usuário, não do movimento do `fitBounds`
  // (conferido no navegador com a 6.16.0).
  mapa.on('dragstart', () => {
    arrastando = true;
    pontoPendente = null;
    mapa.getCanvas().style.cursor = '';
    if (eventoLimpaODestaque({ tipo: 'dragstart' })) limpar();
  });
  mapa.on('dragend', () => {
    arrastando = false;
  });

  document.addEventListener('keydown', (evento) => {
    if (eventoLimpaODestaque({ tipo: 'keydown', tecla: evento.key })) limpar();
  });

  return {
    // `arquivo`: 'municipios' ou 'bairros', como em camadas-de-limites.js. Só
    // os bairros interessam; o dos municípios é ignorado.
    entregarDados(arquivo, geojson) {
      if (arquivo === 'bairros') indiceDeBairros = indexarAreas(geojson.features);
    },
    aplicarBase(idBaseAtiva) {
      baseAtiva = idBaseAtiva;
      if (!nosLimites()) limpar();
    },
  };
}
