import { criar, botao } from './elementos-da-caixa.js';

// Caixas da busca em duas regiões (design, decisão 4): a de desenho (abaixo do
// botão) e a fixa (à direita) são a mesma caixa em dois modos; a caixa ao lado
// de A é outra, menor. Tudo que vem dos dados (`codigo`, `nome`, grupo) entra
// só por textContent, e todo texto de interface vem de `textos`.
export function criarCaixaDasDuasRegioes({ container, textos, aoDesativar, aoRefazer, aoAlternarDestaque }) {
  const raiz = criar('div', 'caixa-das-duas-regioes');
  raiz.hidden = true;
  const lado = criar('div', 'caixa-das-duas-regioes');
  lado.dataset.modo = 'lado';
  lado.hidden = true;
  container.append(raiz, lado);

  function botoes() {
    const grupo = criar('div', 'botoes-da-caixa');
    grupo.append(botao(textos.desativarBusca, aoDesativar), botao(textos.refazerBusca, aoRefazer));
    return grupo;
  }

  function exibir(modo, ...partes) {
    raiz.dataset.modo = modo;
    raiz.replaceChildren(...partes);
    raiz.hidden = false;
    if (modo !== 'fixa') {
      raiz.style.top = '';
      raiz.style.maxHeight = '';
    }
  }

  function contagem(total) {
    return `${total} ${textos.rotuloDeItinerarios(total)}`;
  }

  function listaDeItens(itens, comRetangulos, chaveDestacada) {
    const lista = criar('ul');
    for (const { chave, nome } of itens) {
      const item = criar('li');
      if (comRetangulos) {
        const retangulo = botao(nome, () => aoAlternarDestaque(chave));
        retangulo.className = 'retangulo-do-itinerario';
        retangulo.dataset.chave = chave;
        retangulo.setAttribute('aria-pressed', String(chave === chaveDestacada));
        item.append(retangulo);
      } else {
        item.append(criar('span', 'retangulo-do-itinerario retangulo-informativo', nome));
      }
      lista.append(item);
    }
    return lista;
  }

  return {
    exibirDesenho() {
      exibir('desenho', criar('p', 'mensagem-da-caixa', textos.orientacaoDaRegiaoA));
    },
    exibirMensagem(texto) {
      exibir('fixa', botoes(), criar('p', 'mensagem-da-caixa', texto));
    },
    // `agrupados` é o retorno de `agruparItinerarios`. Sem retângulos (pré-
    // resultado), a lista só informa; com eles, cada item alterna o destaque.
    exibirLista({ titulo, agrupados, comRetangulos, chaveDestacada = null }) {
      const partes = [
        botoes(),
        criar('p', 'resultado-do-topo', `${titulo} — ${contagem(agrupados.total)}`),
      ];
      for (const grupo of agrupados.grupos) {
        partes.push(criar('h3', '', `${grupo.rotulo} — ${contagem(grupo.itens.length)}`));
        partes.push(listaDeItens(grupo.itens, comRetangulos, chaveDestacada));
      }
      exibir('fixa', ...partes);
    },
    // Reflete o destaque sem refazer a lista.
    marcarDestaque(chaveDestacada) {
      for (const retangulo of raiz.querySelectorAll('.retangulo-do-itinerario')) {
        retangulo.setAttribute('aria-pressed', String(retangulo.dataset.chave === chaveDestacada));
      }
    },
    ocultar() {
      raiz.hidden = true;
    },
    // Só vale com a caixa exibida.
    medir() {
      const { width, height } = raiz.getBoundingClientRect();
      return { largura: width, altura: height };
    },
    // Modo 'desenho': posição em pixels do contêiner.
    posicionar({ esquerda, topo }) {
      raiz.style.left = `${esquerda}px`;
      raiz.style.top = `${topo}px`;
    },
    // Modo 'fixa': a direita e a largura são do CSS; a busca mede o espaço
    // livre entre o seletor de base e o bloco de datas.
    fixar({ topo, alturaMaxima }) {
      raiz.style.left = '';
      raiz.style.top = `${topo}px`;
      raiz.style.maxHeight = `${alturaMaxima}px`;
    },
    exibirPedidoDeB() {
      lado.replaceChildren(criar('p', 'mensagem-da-caixa', textos.pedidoDaSegundaRegiao));
      lado.hidden = false;
    },
    ocultarPedidoDeB() {
      lado.hidden = true;
    },
    medirPedidoDeB() {
      const { width, height } = lado.getBoundingClientRect();
      return { largura: width, altura: height };
    },
    posicionarPedidoDeB({ esquerda, topo }) {
      lado.style.left = `${esquerda}px`;
      lado.style.top = `${topo}px`;
    },
    remover() {
      raiz.hidden = true;
      raiz.replaceChildren();
      lado.hidden = true;
      lado.replaceChildren();
    },
  };
}
