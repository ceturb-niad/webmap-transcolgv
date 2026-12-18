import { criar, botao } from './elementos-da-caixa.js';

function contagem(textos, linhas, itinerarios) {
  return `${linhas} ${textos.rotuloDeLinhas(linhas)} · ${itinerarios} ${textos.rotuloDeItinerarios(itinerarios)}`;
}

// Caixa da busca por polígono (design, decisão 8), uma só com três modos:
// 'desenho' (só a mensagem, sem botões), 'fixa' (resultado, presa à direita) e
// 'lado' (nenhum itinerário e arrasto, ao lado do polígono). Tudo que vem dos
// dados (`codigo`, `nome`, grupo) entra só por textContent.
export function criarCaixaDaBuscaPorPoligono({ container, textos, aoDesativar, aoRefazer }) {
  const raiz = criar('div', 'caixa-da-busca-por-poligono');
  raiz.hidden = true;
  container.append(raiz);

  function botoes() {
    const grupo = criar('div', 'botoes-da-caixa');
    grupo.append(botao(textos.desativarBusca, aoDesativar), botao(textos.refazerPoligono, aoRefazer));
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

  return {
    exibirDesenho() {
      exibir('desenho', criar('p', 'mensagem-da-caixa', textos.mensagemDeDesenho));
    },
    exibirArrasto() {
      exibir('lado', botoes(), criar('p', 'mensagem-da-caixa', textos.soltarOVertice));
    },
    exibirNenhum() {
      exibir('lado', botoes(), criar('p', 'mensagem-da-caixa', textos.nenhumItinerarioNoPoligono));
    },
    exibirResultado(resumo) {
      // Os botões vêm antes no DOM e a linha é invertida por CSS: quando falta
      // espaço, é a contagem que desce.
      const topo = criar('div', 'linha-do-topo');
      topo.append(botoes(), criar('span', 'resultado-do-topo', contagem(textos, resumo.linhas, resumo.itinerarios)));
      const partes = [topo];
      for (const grupo of resumo.grupos) {
        partes.push(criar('h3', '', `${grupo.rotulo} — ${contagem(textos, grupo.linhas, grupo.itinerarios)}`));
        const lista = criar('ul');
        for (const { codigo, nomes } of grupo.itens) {
          const item = criar('li');
          item.append(
            criar('span', 'codigo-do-itinerario', codigo ?? textos.semCodigo),
            criar('span', 'nome-do-itinerario', nomes.join(', ')),
          );
          lista.append(item);
        }
        partes.push(lista);
      }
      exibir('fixa', ...partes);
    },
    ocultar() {
      raiz.hidden = true;
    },
    // Só vale com a caixa exibida.
    medir() {
      const { width, height } = raiz.getBoundingClientRect();
      return { largura: width, altura: height };
    },
    // Modos 'desenho' e 'lado': posição em pixels do contêiner.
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
    remover() {
      raiz.hidden = true;
      raiz.replaceChildren();
    },
  };
}
