import { prepararEscopo } from '../logica/itinerarios-na-area.js';
import { itinerariosNoPoligono } from '../logica/itinerarios-no-poligono.js';
import { intersecaoPorChave } from '../logica/intersecao-por-chave.js';
import { agruparItinerarios } from '../logica/agrupar-itinerarios.js';
import { faseDaCaixaDasDuasRegioes } from '../logica/fase-da-caixa-das-duas-regioes.js';
import { enquadramentoDoConjunto } from '../logica/enquadramento-do-conjunto.js';
import { caixaEnvolvente } from '../logica/geometria-do-poligono.js';
import { posicaoDaCaixaDoPoligono } from '../logica/posicao-da-caixa-do-poligono.js';
import { limitesDaCaixaFixa } from '../logica/limites-da-caixa-fixa.js';
import { criarTrechosDasDuasRegioes } from './trechos-das-duas-regioes.js';
import { criarDestaqueDoItinerario } from './destaque-do-itinerario.js';
import { criarCaixaDasDuasRegioes } from './caixa-das-duas-regioes.js';
import { criarMedidasDoMapa } from './medidas-do-mapa.js';

// Orquestra a busca de itinerários em duas regiões (design, decisões 2 a 5, 7 e
// 8): terceiro consumidor do editor, com uma instância para A e outra para B.
// Escreve na seleção só pela API existente (limparSelecao e alternarConjunto).
// A folga da caixa, a duração do enquadramento, a margem e os grupos excluídos
// são os da busca por polígono e da busca por círculo.
export function criarBuscaEmDuasRegioes({
  mapa,
  features,
  config,
  textos,
  caixaLateral,
  editorA,
  editorB,
  selecao,
  container = document.body,
  aoAtivar = () => {},
}) {
  const parametros = config.buscaPorPoligono;
  const { caixa: parametrosDaCaixa, zoom, gruposExcluidos } = config.buscaPorArea;
  const trechos = criarTrechosDasDuasRegioes({ mapa, config });
  const destaque = criarDestaqueDoItinerario({ mapa, config });

  let ativa = false;
  let anelA = null;
  let anelB = null;
  let achadosA = [];
  let achadosB = [];
  let resultado = [];
  let escopo = [];
  let mapaEmMovimento = false;

  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'botao-das-duas-regioes';
  botao.textContent = textos.botaoDeDuasRegioes;
  botao.setAttribute('aria-pressed', 'false');
  container.append(botao);

  const caixa = criarCaixaDasDuasRegioes({
    container: document.body,
    textos,
    aoDesativar: desativar,
    aoRefazer: refazer,
    aoAlternarDestaque: alternarDestaque,
  });

  const aFechado = () => anelA !== null;
  const bFechado = () => anelB !== null;

  const medidas = criarMedidasDoMapa(mapa);

  function caixaDeAEmPixels() {
    const [oeste, sul, leste, norte] = caixaEnvolvente(anelA.slice(0, -1));
    const a = mapa.project([oeste, norte]);
    const b = mapa.project([leste, sul]);
    return { esquerda: a.x, topo: a.y, direita: b.x, base: b.y };
  }

  // Caixa de desenho: abaixo do botão, alinhada à esquerda dele.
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

  function agrupar(achados) {
    return agruparItinerarios(achados, { rotuloSemGrupo: textos.semGrupo });
  }

  function faseAtual() {
    return faseDaCaixaDasDuasRegioes({
      aFechado: aFechado(),
      bFechado: bFechado(),
      haEmA: achadosA.length > 0,
      haNaIntersecao: resultado.length > 0,
    });
  }

  // Só posições: não refaz o conteúdo, para o mapa em movimento e o resize não
  // zerarem a rolagem da lista. A caixa ao lado de A some com o mapa em
  // movimento e volta ao parar.
  // Verdadeiro só quando a caixa está fixa e exibida; o botão "Enquadrar
  // seleção" reserva a largura dela.
  let caixaFixaExibida = false;

  function reposicionar(fase) {
    caixaFixaExibida = fase !== 'desenho-a';
    if (fase === 'desenho-a') {
      posicionarAbaixoDoBotao();
    } else {
      fixarEntreOSeletorEOBlocoDeDatas();
    }
    if (fase === 'pre-resultado' && !mapaEmMovimento) {
      caixa.exibirPedidoDeB();
      caixa.posicionarPedidoDeB(
        posicaoDaCaixaDoPoligono({
          caixaDoPoligono: caixaDeAEmPixels(),
          caixa: caixa.medirPedidoDeB(),
          conteiner: medidas.tamanho(),
          folga: parametrosDaCaixa.folga,
        }),
      );
    } else {
      caixa.ocultarPedidoDeB();
    }
  }

  function atualizarACaixa() {
    if (!ativa) return;
    const fase = faseAtual();
    if (fase === 'desenho-a') {
      caixa.exibirDesenho();
    } else if (fase === 'a-sem-itinerario') {
      caixa.exibirMensagem(textos.regiaoAsemItinerario);
    } else if (fase === 'sem-resultado') {
      caixa.exibirMensagem(textos.nenhumItinerarioNasDuasRegioes);
    } else if (fase === 'pre-resultado') {
      caixa.exibirLista({
        titulo: textos.tituloDaListaDaRegiaoA,
        agrupados: agrupar(achadosA),
        comRetangulos: false,
      });
    } else {
      caixa.exibirLista({
        titulo: textos.tituloDaListaDoResultado,
        agrupados: agrupar(resultado.map((feature) => ({ feature }))),
        comRetangulos: true,
        chaveDestacada: destaque.chave(),
      });
    }
    reposicionar(fase);
  }

  function enquadrarNoResultado() {
    const enquadramento = enquadramentoDoConjunto({
      features: resultado,
      larguraDaCaixaLateral: caixaLateral.getBoundingClientRect().width,
      larguraDaCaixa: caixa.medir().largura,
      larguraDoMapa: medidas.tamanho().largura,
      folga: parametrosDaCaixa.folga,
      margemPx: parametros.enquadramento.margemPx,
      fracaoMaximaDaCaixa: parametros.enquadramento.fracaoMaximaDaCaixa,
      duracaoMs: zoom.duracaoMs,
      zoomMaximo: config.enquadramento.zoomMaximo,
    });
    if (enquadramento === null) return;
    mapa.fitBounds(enquadramento.limites, enquadramento.opcoes);
  }

  // O destaque some quando o itinerário deixa o resultado; senão, continua.
  function conferirODestaque() {
    const chave = destaque.chave();
    if (chave !== null && !resultado.some((feature) => feature.properties.chave === chave)) destaque.remover();
  }

  // Seleção substituída pelo resultado (design, decisão 3). Com a busca ativa o
  // gancho da seleção devolve 'ignorar', então o mapa não se move.
  function substituirASelecao() {
    selecao.limparSelecao();
    if (resultado.length > 0) selecao.alternarConjunto(resultado);
  }

  // B só existe com A fechado e com itinerário sob ele. Um B em desenho some
  // quando A deixa de ter itinerário; um B fechado fica, e o resultado volta
  // quando A voltar a ter.
  function conferirOEditorDeB() {
    const podeDesenharB = aFechado() && achadosA.length > 0;
    if (podeDesenharB && !editorB.ativo()) editorB.ativar(eventosB);
    if (!podeDesenharB && editorB.ativo() && !bFechado()) editorB.desativar();
  }

  function recalcularOResultado() {
    resultado = bFechado() ? intersecaoPorChave(achadosA, achadosB) : [];
    if (bFechado()) {
      trechos.esvaziar();
      substituirASelecao();
    } else {
      trechos.atualizar(achadosA.flatMap((achado) => achado.pedacos));
    }
    conferirODestaque();
  }

  function zerar() {
    anelA = null;
    anelB = null;
    achadosA = [];
    achadosB = [];
    resultado = [];
    trechos.esvaziar();
    destaque.remover();
  }

  const eventosA = {
    aoFechar(anel) {
      anelA = anel;
      achadosA = itinerariosNoPoligono(escopo, anel);
      recalcularOResultado();
      conferirOEditorDeB();
      atualizarACaixa();
    },
    aoAlterar(anel) {
      anelA = anel;
      achadosA = itinerariosNoPoligono(escopo, anel);
      recalcularOResultado();
      conferirOEditorDeB();
      atualizarACaixa();
    },
    aoArrastar() {},
    aoRecusar() {},
    // O editor de A refez o polígono (vértice excluído até sobrar menos que o
    // mínimo): a busca volta ao desenho de A.
    aoRefazer() {
      editorB.desativar();
      zerar();
      selecao.limparSelecao();
      atualizarACaixa();
    },
  };

  const eventosB = {
    aoFechar(anel) {
      anelB = anel;
      achadosB = itinerariosNoPoligono(escopo, anel);
      recalcularOResultado();
      // A caixa é desenhada antes para o enquadramento medir a largura dela.
      atualizarACaixa();
      if (resultado.length > 0) enquadrarNoResultado();
    },
    aoAlterar(anel) {
      anelB = anel;
      achadosB = itinerariosNoPoligono(escopo, anel);
      recalcularOResultado();
      atualizarACaixa();
    },
    aoArrastar() {},
    aoRecusar() {},
    // B refeito pelo editor: volta ao desenho de B, com os trechos de A.
    aoRefazer() {
      anelB = null;
      achadosB = [];
      selecao.limparSelecao();
      recalcularOResultado();
      atualizarACaixa();
    },
  };

  function alternarDestaque(chave) {
    if (destaque.chave() === chave) {
      destaque.remover();
    } else {
      const feature = resultado.find((item) => item.properties.chave === chave);
      if (feature === undefined) return;
      destaque.destacar(feature);
    }
    caixa.marcarDestaque(destaque.chave());
  }

  function refazer() {
    if (!ativa) return;
    editorA.refazer();
  }

  function ativar() {
    aoAtivar();
    ativa = true;
    botao.setAttribute('aria-pressed', 'true');
    mapaEmMovimento = false;
    zerar();
    selecao.limparSelecao();
    escopo = prepararEscopo(features, gruposExcluidos);
    editorA.ativar(eventosA);
    atualizarACaixa();
  }

  function desativar() {
    if (!ativa) return;
    ativa = false;
    botao.setAttribute('aria-pressed', 'false');
    editorA.desativar();
    editorB.desativar();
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
    caixa.ocultarPedidoDeB();
  });
  mapa.on('moveend', () => {
    if (!ativa) return;
    mapaEmMovimento = false;
    reposicionar(faseAtual());
  });
  mapa.on('resize', () => {
    if (ativa) reposicionar(faseAtual());
  });

  return {
    ativa: () => ativa,
    desativar,
    chaveDestacada: () => destaque.chave(),
    larguraDaCaixaFixa: () => (ativa && caixaFixaExibida ? caixa.medir().largura : 0),
  };
}
