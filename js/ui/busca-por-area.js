import { criarPlanoLocal, pontoALeste } from '../logica/geometria-local.js';
import { prepararEscopo, buscarNaArea } from '../logica/itinerarios-na-area.js';
import { resumirArea } from '../logica/resumo-da-area.js';
import { zoomParaORaio } from '../logica/zoom-do-raio.js';
import { faseDaCaixaDoCirculo } from '../logica/fase-da-caixa-do-circulo.js';
import { centroVisivel } from '../logica/centro-visivel.js';
import { posicaoDaCaixa } from '../logica/posicao-da-caixa.js';
import { limitesDaCaixaFixa } from '../logica/limites-da-caixa-fixa.js';
import { criarCirculoDaBusca } from './circulo-da-busca.js';
import { criarAlcasDaBusca } from './alcas-da-busca.js';
import { criarControleDoRaio } from './controle-do-raio.js';
import { criarCaixaDaBusca } from './caixa-da-busca.js';
import { criarMedidasDoMapa } from './medidas-do-mapa.js';

function limitar(valor, minimo, maximo) {
  return Math.min(maximo, Math.max(minimo, valor));
}

// Orquestra a busca por área (design, decisões 5 a 9): liga a lógica pura ao
// mapa e ao DOM. Não altera a seleção da árvore nem lê dela.
export function criarBuscaPorArea({
  maplibregl,
  mapa,
  features,
  config,
  textos,
  caixaLateral,
  container = document.body,
  aoAtivar = () => {},
}) {
  const parametros = config.buscaPorArea;
  const circulo = criarCirculoDaBusca({ mapa, config });

  let ativa = false;
  let centro = null;
  let raio = parametros.raio.inicial;
  let escopo = [];
  let interagiu = false;
  let emAjusteDaSeta = false;
  let emAjusteDoControle = false;
  let cruzSegurada = false;
  let mapaEmMovimento = false;
  let achados = [];
  let quadroPendente = null;
  let temporizadorDoControle = null;

  const raizDaBusca = document.createElement('div');
  raizDaBusca.className = 'busca-por-area';
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.textContent = textos.botaoDaBusca;
  botao.setAttribute('aria-pressed', 'false');
  raizDaBusca.append(botao);
  container.append(raizDaBusca);

  const controle = criarControleDoRaio({
    container: raizDaBusca,
    config,
    textos,
    aoMudar(metros) {
      if (!ativa) return;
      interagiu = true;
      emAjusteDoControle = true;
      raio = metros;
      clearTimeout(temporizadorDoControle);
      temporizadorDoControle = setTimeout(fimDoAjusteDoControle, parametros.fimDoAjusteMs);
      agendar();
    },
  });

  const caixa = criarCaixaDaBusca({ container: document.body, textos, aoDesativar: desativar });

  const alcas = criarAlcasDaBusca({
    maplibregl,
    mapa,
    config,
    textos,
    aoComecar(nome) {
      interagiu = true;
      if (nome === 'seta') emAjusteDaSeta = true;
      else cruzSegurada = true;
      agendar();
    },
    aoMover(nome, lngLat) {
      if (nome === 'cruz') {
        centro = lngLat;
      } else {
        raio = limitar(
          Math.round(distanciaAoCentro(lngLat)),
          parametros.raio.minimo,
          parametros.raio.maximo,
        );
        controle.definir(raio);
      }
      agendar();
    },
    aoSoltar(nome) {
      if (nome === 'seta') {
        emAjusteDaSeta = false;
        ajustarOZoom('fim-do-ajuste');
      } else {
        cruzSegurada = false;
      }
      recalcularEmRepouso();
    },
  });

  function distanciaAoCentro(lngLat) {
    const [x, y] = criarPlanoLocal(centro).paraMetros(lngLat);
    return Math.hypot(x, y);
  }

  const medidas = criarMedidasDoMapa(mapa);

  function raioEmPixels() {
    const a = mapa.project(centro);
    const b = mapa.project(pontoALeste(centro, raio));
    return Math.hypot(b.x - a.x, b.y - a.y);
  }

  function retanguloDaCaixaLateral() {
    const origem = mapa.getContainer().getBoundingClientRect();
    const r = caixaLateral.getBoundingClientRect();
    return {
      esquerda: r.left - origem.left,
      topo: r.top - origem.top,
      direita: r.right - origem.left,
      base: r.bottom - origem.top,
    };
  }

  function centroEstaVisivel() {
    const { x, y } = mapa.project(centro);
    return centroVisivel({
      centro: { x, y },
      conteiner: medidas.tamanho(),
      caixaLateral: retanguloDaCaixaLateral(),
    });
  }

  function ajustarOZoom(modo) {
    if (!centroEstaVisivel()) return;
    const { largura, altura } = medidas.tamanho();
    const zoomAtual = mapa.getZoom();
    const novo = zoomParaORaio({
      zoomAtual,
      raioAtualPx: raioEmPixels(),
      raioAlvoPx: parametros.zoom.fracaoDoMenorLado * Math.min(largura, altura),
      variacaoMinima: parametros.zoom.variacaoMinima,
      modo,
    });
    if (novo === null) return;
    const zoom = limitar(novo, mapa.getMinZoom(), mapa.getMaxZoom());
    if (zoom === zoomAtual) return;
    mapa.easeTo({ zoom, around: centro, duration: parametros.zoom.duracaoMs });
  }

  function fimDoAjusteDoControle() {
    temporizadorDoControle = null;
    emAjusteDoControle = false;
    ajustarOZoom('fim-do-ajuste');
    recalcularEmRepouso();
  }

  // Desenho: círculo, linhas e alças, uma vez por quadro durante o arrasto.
  function desenhar() {
    achados = buscarNaArea(escopo, centro, raio);
    circulo.atualizar({
      centro,
      raio,
      pedacos: interagiu ? achados.flatMap((achado) => achado.pedacos) : [],
    });
    alcas.posicionar(centro, raio);
  }

  // Caixa fixa: entre o seletor de base e o bloco de datas (controle do canto
  // inferior direito do mapa), medidos a cada exibição porque mudam com a janela.
  function fixarEntreOSeletorEOBlocoDeDatas() {
    const seletor = medidas.retanguloDe(document.getElementById('seletor-base'));
    const datas = medidas.retanguloDe(mapa.getContainer().querySelector('.maplibregl-ctrl-bottom-right'));
    caixa.fixar(
      limitesDaCaixaFixa({ seletor, datas, alturaDoMapa: medidas.tamanho().altura, folga: parametros.caixa.folga }),
    );
  }

  // Verdadeiro só quando a caixa de resultado está fixa e exibida; o botão
  // "Enquadrar seleção" reserva a largura dela.
  let caixaFixaExibida = false;

  function atualizarACaixa() {
    const visivel = centroEstaVisivel();
    const fase = faseDaCaixaDoCirculo({
      interagiu,
      emAjuste: emAjusteDaSeta || emAjusteDoControle || cruzSegurada,
      mapaEmMovimento,
      centroVisivel: visivel,
      haItinerarios: achados.length > 0,
    });
    caixaFixaExibida = fase === 'fixa';
    if (fase === 'oculta') {
      caixa.ocultar();
      return;
    }
    if (fase === 'fixa') {
      // O resumo só é calculado em repouso (spec): é a caixa que o pede.
      caixa.exibirResultado(resumirArea(achados, { rotuloSemGrupo: textos.semGrupo }), raio);
      fixarEntreOSeletorEOBlocoDeDatas();
      return;
    }
    caixa.exibirInstrucao();
    const { x, y } = mapa.project(centro);
    caixa.posicionar(
      posicaoDaCaixa({
        centro: { x, y },
        raioPx: raioEmPixels(),
        caixa: caixa.medir(),
        conteiner: medidas.tamanho(),
        folga: parametros.caixa.folga,
      }),
    );
  }

  function recalcularEmRepouso() {
    if (!ativa) return;
    cancelarQuadro();
    desenhar();
    atualizarACaixa();
  }

  function agendar() {
    if (quadroPendente !== null) return;
    quadroPendente = requestAnimationFrame(() => {
      quadroPendente = null;
      if (!ativa) return;
      desenhar();
      atualizarACaixa();
    });
  }

  function cancelarQuadro() {
    if (quadroPendente === null) return;
    cancelAnimationFrame(quadroPendente);
    quadroPendente = null;
  }

  function ativar() {
    aoAtivar();
    ativa = true;
    botao.setAttribute('aria-pressed', 'true');
    const centroDoMapa = mapa.getCenter();
    centro = [centroDoMapa.lng, centroDoMapa.lat];
    raio = parametros.raio.inicial;
    interagiu = false;
    emAjusteDaSeta = false;
    emAjusteDoControle = false;
    cruzSegurada = false;
    mapaEmMovimento = false;
    escopo = prepararEscopo(features, parametros.gruposExcluidos);
    controle.definir(raio);
    controle.abrir();
    alcas.mostrar();
    desenhar();
    ajustarOZoom('ativacao');
    atualizarACaixa();
  }

  function desativar() {
    if (!ativa) return;
    ativa = false;
    cancelarQuadro();
    clearTimeout(temporizadorDoControle);
    temporizadorDoControle = null;
    botao.setAttribute('aria-pressed', 'false');
    controle.fechar();
    alcas.remover();
    circulo.esvaziar();
    caixa.remover();
    caixaFixaExibida = false;
    achados = [];
    escopo = [];
  }

  botao.addEventListener('click', () => (ativa ? desativar() : ativar()));

  // Esc só age com a busca ativa; o mapa não trata teclado hoje.
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && ativa) desativar();
  });

  mapa.on('movestart', () => {
    if (!ativa) return;
    mapaEmMovimento = true;
    atualizarACaixa();
  });
  mapa.on('moveend', () => {
    if (!ativa) return;
    mapaEmMovimento = false;
    recalcularEmRepouso();
  });
  mapa.on('resize', () => {
    if (ativa) recalcularEmRepouso();
  });

  return {
    ativa: () => ativa,
    desativar,
    larguraDaCaixaFixa: () => (ativa && caixaFixaExibida ? caixa.medir().largura : 0),
  };
}
