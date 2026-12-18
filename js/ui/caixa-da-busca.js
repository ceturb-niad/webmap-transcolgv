import { criar } from './elementos-da-caixa.js';

function contagem(textos, linhas, itinerarios) {
  return `${linhas} ${textos.rotuloDeLinhas(linhas)} · ${itinerarios} ${textos.rotuloDeItinerarios(itinerarios)}`;
}

// Caixa ao lado do círculo: instrução ou resultado. Tudo que vem dos dados
// (`codigo`, `nome`, grupo) entra só por textContent.
export function criarCaixaDaBusca({ container, textos, aoDesativar }) {
  const raiz = criar('div', 'caixa-da-busca');
  raiz.hidden = true;
  container.append(raiz);

  // `top` e `maxHeight` da caixa fixa não podem sobrar no modo 'lado'.
  function exibir(modo, ...partes) {
    raiz.dataset.modo = modo;
    raiz.replaceChildren(...partes);
    raiz.hidden = false;
    if (modo !== 'fixa') {
      raiz.style.top = '';
      raiz.style.maxHeight = '';
    }
  }

  function exibirInstrucao() {
    exibir('lado', criar('p', 'instrucao-da-busca', textos.instrucaoDaBusca));
  }

  function exibirResultado(resumo, raioEmMetros) {
    const topo = criar('div', 'resultado-do-topo');
    topo.append(criar('span', 'resultado-da-contagem', contagem(textos, resumo.linhas, resumo.itinerarios)));
    const desativar = criar('button', '', textos.desativarBusca);
    desativar.type = 'button';
    desativar.addEventListener('click', aoDesativar);
    topo.append(desativar);

    const raio = criar(
      'p',
      'resultado-do-raio',
      `${textos.rotuloDoRaio}: ${Math.round(raioEmMetros)} ${textos.unidadeDoRaio}`,
    );

    const partes = [topo, raio];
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
  }

  return {
    exibirInstrucao,
    exibirResultado,
    ocultar() {
      raiz.hidden = true;
    },
    // Só vale com a caixa exibida.
    medir() {
      const { width, height } = raiz.getBoundingClientRect();
      return { largura: width, altura: height };
    },
    // Caixa de resultado: presa à direita (CSS), entre o seletor de base e o
    // bloco de datas.
    fixar({ topo, alturaMaxima }) {
      raiz.style.left = '';
      raiz.style.top = `${topo}px`;
      raiz.style.maxHeight = `${alturaMaxima}px`;
    },
    posicionar({ esquerda, topo }) {
      raiz.style.left = `${esquerda}px`;
      raiz.style.top = `${topo}px`;
    },
    remover() {
      raiz.hidden = true;
      raiz.replaceChildren();
    },
  };
}
