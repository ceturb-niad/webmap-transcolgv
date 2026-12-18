import { prepararEscopo } from '../logica/itinerarios-na-area.js';
import { itinerariosNoPoligono } from '../logica/itinerarios-no-poligono.js';
import { resumirArea } from '../logica/resumo-da-area.js';
import { centroVisivel } from '../logica/centro-visivel.js';
import { centroDaCaixa, caixaEnvolvente } from '../logica/geometria-do-poligono.js';
import { enquadramentoDoPoligono } from '../logica/enquadramento-do-poligono.js';
import { faseDaCaixaDoPoligono } from '../logica/fase-da-caixa-do-poligono.js';
import { posicaoDaCaixaDoPoligono } from '../logica/posicao-da-caixa-do-poligono.js';
import { limitesDaCaixaFixa } from '../logica/limites-da-caixa-fixa.js';
import { criarLinhasDoPoligono } from './linhas-do-poligono.js';
import { criarCaixaDaBuscaPorPoligono } from './caixa-da-busca-por-poligono.js';
import { criarMedidasDoMapa } from './medidas-do-mapa.js';

// Orquestra a busca por polígono (design, decisões 7 a 9): único consumidor do
// editor. Não altera a seleção da árvore nem lê dela. A folga da caixa, a
// duração do enquadramento e os grupos excluídos são os da busca por círculo.
export function criarBuscaPorPoligono({
  mapa,
  features,
  config,
  textos,
  caixaLateral,
  editor,
  container = document.body,
  aoAtivar = () => {},
}) {
  const parametros = config.buscaPorPoligono;
  const { caixa: parametrosDaCaixa, zoom, gruposExcluidos } = config.buscaPorArea;
  const linhas = criarLinhasDoPoligono({ mapa, config });

  let ativa = false;
  let fechado = false;
  let anel = null;
  let achados = [];
  let escopo = [];
  let emArrasto = false;
  let mapaEmMovimento = false;

  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'botao-do-poligono';
  botao.textContent = textos.botaoDoPoligono;
  botao.setAttribute('aria-pressed', 'false');
  container.append(botao);

  const caixa = criarCaixaDaBuscaPorPoligono({
    container: document.body,
    textos,
    aoDesativar: desativar,
    aoRefazer: () => editor.refazer(),
  });

  const medidas = criarMedidasDoMapa(mapa);

  function vertices() {
    return anel.slice(0, -1);
  }

  function centroEstaVisivel() {
    const [x, y] = centroDaCaixa(vertices());
    const ponto = mapa.project([x, y]);
    return centroVisivel({
      centro: { x: ponto.x, y: ponto.y },
      conteiner: medidas.tamanho(),
      caixaLateral: medidas.retanguloDe(caixaLateral),
    });
  }

  function caixaDoPoligonoEmPixels() {
    const [oeste, sul, leste, norte] = caixaEnvolvente(vertices());
    const a = mapa.project([oeste, norte]);
    const b = mapa.project([leste, sul]);
    return { esquerda: a.x, topo: a.y, direita: b.x, base: b.y };
  }

  // Caixa de desenho: abaixo do botão do polígono, alinhada à esquerda dele.
  function posicionarAbaixoDoBotao() {
    const r = medidas.retanguloDe(botao);
    caixa.posicionar({ esquerda: r.esquerda, topo: r.base + parametros.caixaDeDesenho.espacoAbaixoDoBotaoPx });
  }

  // Caixa fixa: entre o seletor de base e o bloco de datas (controle do canto
  // inferior direito do mapa), medidos a cada exibição porque mudam com a janela.
  function fixarEntreOSeletorEOBlocoDeDatas() {
    const folga = parametrosDaCaixa.folga;
    const seletor = medidas.retanguloDe(document.getElementById('seletor-base'));
    const datas = medidas.retanguloDe(mapa.getContainer().querySelector('.maplibregl-ctrl-bottom-right'));
    caixa.fixar(limitesDaCaixaFixa({ seletor, datas, alturaDoMapa: medidas.tamanho().altura, folga }));
  }

  // Verdadeiro só quando a caixa de resultado está fixa e exibida; o botão
  // "Enquadrar seleção" reserva a largura dela.
  let caixaFixaExibida = false;

  function atualizarACaixa() {
    if (!ativa) return;
    const fase = faseDaCaixaDoPoligono({
      fechado,
      emArrasto,
      mapaEmMovimento,
      centroVisivel: fechado ? centroEstaVisivel() : true,
      haItinerarios: achados.length > 0,
    });
    caixaFixaExibida = fase === 'resultado';
    if (fase === 'oculta') {
      caixa.ocultar();
      return;
    }
    if (fase === 'desenho') {
      caixa.exibirDesenho();
      posicionarAbaixoDoBotao();
      return;
    }
    if (fase === 'resultado') {
      caixa.exibirResultado(resumirArea(achados, { rotuloSemGrupo: textos.semGrupo }));
      fixarEntreOSeletorEOBlocoDeDatas();
      return;
    }
    if (fase === 'arrasto') caixa.exibirArrasto();
    else caixa.exibirNenhum();
    caixa.posicionar(
      posicaoDaCaixaDoPoligono({
        caixaDoPoligono: caixaDoPoligonoEmPixels(),
        caixa: caixa.medir(),
        conteiner: medidas.tamanho(),
        folga: parametrosDaCaixa.folga,
      }),
    );
  }

  function calcular() {
    achados = itinerariosNoPoligono(escopo, anel);
    linhas.atualizar(achados.flatMap((achado) => achado.pedacos));
  }

  function enquadrar() {
    const { limites, opcoes } = enquadramentoDoPoligono({
      anel,
      larguraDaCaixaLateral: caixaLateral.getBoundingClientRect().width,
      larguraDaCaixa: caixa.medir().largura,
      larguraDoMapa: medidas.tamanho().largura,
      folga: parametrosDaCaixa.folga,
      margemPx: parametros.enquadramento.margemPx,
      fracaoMaximaDaCaixa: parametros.enquadramento.fracaoMaximaDaCaixa,
      duracaoMs: zoom.duracaoMs,
    });
    mapa.fitBounds(limites, opcoes);
  }

  function zerar() {
    fechado = false;
    anel = null;
    achados = [];
    emArrasto = false;
    linhas.esvaziar();
  }

  const eventos = {
    aoFechar(novoAnel) {
      anel = novoAnel;
      fechado = true;
      emArrasto = false;
      calcular();
      // A caixa é desenhada antes para o enquadramento medir a largura dela.
      atualizarACaixa();
      enquadrar();
      atualizarACaixa();
    },
    aoAlterar(novoAnel) {
      anel = novoAnel;
      emArrasto = false;
      calcular();
      atualizarACaixa();
    },
    aoArrastar() {
      emArrasto = true;
      atualizarACaixa();
    },
    // Sem aviso (decisão do humano): o editor já devolveu o vértice; só a caixa
    // volta à fase de antes do arrasto.
    aoRecusar() {
      emArrasto = false;
      atualizarACaixa();
    },
    aoRefazer() {
      zerar();
      atualizarACaixa();
    },
  };

  function ativar() {
    aoAtivar();
    ativa = true;
    botao.setAttribute('aria-pressed', 'true');
    mapaEmMovimento = false;
    zerar();
    escopo = prepararEscopo(features, gruposExcluidos);
    editor.ativar(eventos);
    atualizarACaixa();
  }

  function desativar() {
    if (!ativa) return;
    ativa = false;
    botao.setAttribute('aria-pressed', 'false');
    editor.desativar();
    zerar();
    caixa.remover();
    caixaFixaExibida = false;
    escopo = [];
  }

  botao.addEventListener('click', () => (ativa ? desativar() : ativar()));

  // Esc só age com a busca ativa; o editor não o trata.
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
    atualizarACaixa();
  });
  mapa.on('resize', () => atualizarACaixa());

  return {
    ativa: () => ativa,
    desativar,
    larguraDaCaixaFixa: () => (ativa && caixaFixaExibida ? caixa.medir().largura : 0),
  };
}
