import { pontoALeste } from '../logica/geometria-local.js';

const NS_SVG = 'http://www.w3.org/2000/svg';

function elementoSvg(nome, atributos) {
  const elemento = document.createElementNS(NS_SVG, nome);
  for (const [chave, valor] of Object.entries(atributos)) elemento.setAttribute(chave, valor);
  return elemento;
}

// Cruz de mover e seta de mudar o raio, montadas por createElementNS.
function montarElemento(tipo, tamanho, titulo) {
  const raiz = document.createElement('div');
  raiz.className = `alca-da-busca alca-da-busca-${tipo}`;
  raiz.title = titulo;
  raiz.style.width = `${tamanho}px`;
  raiz.style.height = `${tamanho}px`;
  const svg = elementoSvg('svg', { viewBox: '0 0 24 24', width: '100%', height: '100%' });
  svg.append(
    elementoSvg('circle', {
      cx: 12, cy: 12, r: 11, fill: '#fff', stroke: '#1f6feb', 'stroke-width': 2,
    }),
  );
  const traco = { stroke: '#1f6feb', 'stroke-width': 2, 'stroke-linecap': 'round', fill: 'none' };
  // Cruz: quatro setas (mover em qualquer direção). Seta: duas pontas, para o
  // raio crescer ou diminuir.
  const caminho = tipo === 'cruz'
    ? 'M12 4 V20 M4 12 H20 M9 7 L12 4 L15 7 M9 17 L12 20 L15 17 M7 9 L4 12 L7 15 M17 9 L20 12 L17 15'
    : 'M4 12 H20 M8 8 L4 12 L8 16 M16 8 L20 12 L16 16';
  svg.append(elementoSvg('path', { d: caminho, ...traco }));
  raiz.append(svg);
  return raiz;
}

// Alças como Marker (design, decisão 8). O arrasto usa eventos de ponteiro com
// captura; durante ele o dragPan do mapa fica desabilitado e depois volta ao
// estado anterior. Os eventos de mouse da alça não sobem ao mapa, para ela não
// mover o mapa nem abrir o popup.
//
// aoComecar(nome), aoMover(nome, lngLat), aoSoltar(nome); nome é 'cruz' ou 'seta'.
export function criarAlcasDaBusca({ maplibregl, mapa, config, textos, aoComecar, aoMover, aoSoltar }) {
  const { tamanho } = config.buscaPorArea.alcas;
  const alcas = {
    cruz: { elemento: montarElemento('cruz', tamanho, textos.tituloDaCruz), marcador: null },
    seta: { elemento: montarElemento('seta', tamanho, textos.tituloDaSeta), marcador: null },
  };
  let arrasto = null;

  function pontoDoPonteiro(evento) {
    const retangulo = mapa.getCanvasContainer().getBoundingClientRect();
    return { x: evento.clientX - retangulo.left, y: evento.clientY - retangulo.top };
  }

  function restaurarOMapa() {
    if (arrasto?.dragPanEstavaHabilitado) mapa.dragPan.enable();
  }

  function encerrar(evento, nome) {
    if (arrasto === null || arrasto.nome !== nome) return;
    const { elemento } = alcas[nome];
    if (elemento.hasPointerCapture(evento.pointerId)) elemento.releasePointerCapture(evento.pointerId);
    restaurarOMapa();
    arrasto = null;
    aoSoltar(nome);
  }

  for (const nome of Object.keys(alcas)) {
    const { elemento } = alcas[nome];
    // Mouse e toque: o mapa os escuta no contêiner do canvas, onde o Marker está.
    for (const tipoDeEvento of ['mousedown', 'touchstart', 'click', 'dblclick']) {
      elemento.addEventListener(tipoDeEvento, (evento) => evento.stopPropagation());
    }
    elemento.addEventListener('pointerdown', (evento) => {
      if (evento.button !== 0) return;
      evento.preventDefault();
      evento.stopPropagation();
      elemento.setPointerCapture(evento.pointerId);
      const dragPanEstavaHabilitado = mapa.dragPan.isEnabled();
      mapa.dragPan.disable();
      // A alça não pula para o ponteiro: o ponto agarrado é mantido.
      const ponto = pontoDoPonteiro(evento);
      const posicaoDaAlca = mapa.project(alcas[nome].marcador.getLngLat());
      arrasto = {
        nome,
        dragPanEstavaHabilitado,
        deslocamento: { x: posicaoDaAlca.x - ponto.x, y: posicaoDaAlca.y - ponto.y },
      };
      aoComecar(nome);
    });
    elemento.addEventListener('pointermove', (evento) => {
      if (arrasto === null || arrasto.nome !== nome) return;
      const ponto = pontoDoPonteiro(evento);
      const lngLat = mapa.unproject([ponto.x + arrasto.deslocamento.x, ponto.y + arrasto.deslocamento.y]);
      aoMover(nome, [lngLat.lng, lngLat.lat]);
    });
    elemento.addEventListener('pointerup', (evento) => encerrar(evento, nome));
    elemento.addEventListener('pointercancel', (evento) => encerrar(evento, nome));
  }

  return {
    mostrar() {
      for (const alca of Object.values(alcas)) {
        alca.marcador = new maplibregl.Marker({ element: alca.elemento, anchor: 'center' })
          .setLngLat([0, 0])
          .addTo(mapa);
      }
    },
    posicionar(centro, raioEmMetros) {
      alcas.cruz.marcador.setLngLat(centro);
      alcas.seta.marcador.setLngLat(pontoALeste(centro, raioEmMetros));
    },
    // Sem aoSoltar: usado ao desativar a busca com um arrasto em curso.
    remover() {
      restaurarOMapa();
      arrasto = null;
      for (const alca of Object.values(alcas)) {
        alca.marcador?.remove();
        alca.marcador = null;
      }
    },
  };
}
