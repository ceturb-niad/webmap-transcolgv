import { criarExpansaoDaBusca } from '../logica/expansao-da-busca.js';
import { featuresDoNo } from '../logica/features-do-no.js';
import { criarCampoDeBusca } from './campo-de-busca.js';
import { criarBotoesDeSelecao } from './botoes-de-selecao.js';
import { criarCaixaTodasAsLinhas } from './caixa-todas-as-linhas.js';

// Padrão disclosure do APG: cada nó expansível é um <button aria-expanded>, o
// que dá Tab, Espaço e Enter pelo navegador. Só os filhos de nós expandidos
// existem no DOM, então nó oculto nunca recebe foco. A `chave` fica só em
// data-chave, nunca em id nem seletor (há chaves com espaço e parênteses).
// A seleção é lógica pura; a árvore só a reflete e a aciona. Caixas ficam fora
// do <button> do nó (controle interativo não aninha em outro).

function criarCaixaDaFeature(feature, selecao, caixas) {
  const rotulo = document.createElement('label');
  const caixa = document.createElement('input');
  caixa.type = 'checkbox';
  caixa.dataset.chave = feature.properties.chave;
  caixa.addEventListener('change', () => {
    if (caixa.checked) {
      selecao.ligarFeature(feature);
    } else {
      selecao.desligarFeature(feature);
    }
  });
  const amostra = document.createElement('span');
  amostra.className = 'amostra';
  amostra.style.backgroundColor = feature.properties._cor;
  rotulo.append(caixa, amostra, document.createTextNode(feature.properties.nome));
  caixas.push(() => { caixa.checked = selecao.ligada(feature.properties.chave); });
  return rotulo;
}

function criarCaixaDaLinha(no, selecao, caixas) {
  const { grupo, linha } = no.features[0].properties;
  const caixa = document.createElement('input');
  caixa.type = 'checkbox';
  caixa.className = 'caixa-da-linha';
  caixa.setAttribute('aria-label', no.rotulo);
  caixa.addEventListener('change', () => selecao.alternarLinha(grupo, linha));
  caixas.push(() => {
    const estado = selecao.estadoDaLinha(grupo, linha);
    caixa.checked = estado === 'todas';
    caixa.indeterminate = estado === 'algumas';
  });
  return caixa;
}

// Grupo e subgrupo agem sobre o conjunto visível, calculado uma vez por
// desenho a partir da árvore já podada pela busca.
function criarCaixaDoConjunto(no, selecao, caixas) {
  const conjunto = featuresDoNo(no);
  const caixa = document.createElement('input');
  caixa.type = 'checkbox';
  caixa.className = 'caixa-da-linha';
  caixa.setAttribute('aria-label', no.rotulo);
  caixa.addEventListener('change', () => selecao.alternarConjunto(conjunto));
  caixas.push(() => {
    const estado = selecao.estadoDoConjunto(conjunto);
    caixa.checked = estado === 'todas';
    caixa.indeterminate = estado === 'algumas';
  });
  return caixa;
}

function criarNo(no, expansao, aoAlternar, selecao, caixas) {
  const item = document.createElement('li');
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = `no no-${no.nivel}`;
  botao.dataset.chave = no.chave;
  botao.textContent = no.rotulo;
  const aberto = expansao.expandido(no.chave);
  botao.setAttribute('aria-expanded', String(aberto));
  botao.addEventListener('click', () => aoAlternar(no.chave));
  const linhaDoNo = document.createElement('div');
  linhaDoNo.className = 'linha-do-no';
  const caixaDoNo = no.nivel === 'linha'
    ? criarCaixaDaLinha(no, selecao, caixas)
    : criarCaixaDoConjunto(no, selecao, caixas);
  linhaDoNo.append(caixaDoNo, botao);
  item.append(linhaDoNo);
  if (aberto) {
    const lista = document.createElement('ul');
    if (no.nivel === 'linha') {
      for (const feature of no.features) {
        const filho = document.createElement('li');
        filho.className = 'feature';
        filho.append(criarCaixaDaFeature(feature, selecao, caixas));
        lista.append(filho);
      }
    } else {
      for (const filho of no.filhos) {
        lista.append(criarNo(filho, expansao, aoAlternar, selecao, caixas));
      }
    }
    item.append(lista);
  }
  return item;
}

export function criarArvore({ container, hierarquia, textos, selecao, aoEnquadrar }) {
  const expansao = criarExpansaoDaBusca(hierarquia);
  const area = document.createElement('div');
  const cabecalho = document.createElement('div');
  cabecalho.className = 'cabecalho-da-arvore';
  const mensagem = document.createElement('p');
  mensagem.className = 'sem-resultado';
  const lista = document.createElement('ul');
  lista.className = 'arvore';
  let caixas = [];
  let caixaDeTodas = null;
  let botoes = null;

  // Atualiza as caixas existentes no lugar, sem recriar o DOM, para o foco
  // não se perder a cada clique.
  function sincronizar() {
    for (const atualizar of caixas) atualizar();
    caixaDeTodas?.sincronizar();
    botoes?.sincronizar();
  }

  function desenhar(chaveEmFoco = null) {
    const { arvore, semResultado } = expansao.visao();
    mensagem.textContent = semResultado ? textos.nenhumaLinhaEncontrada : '';
    mensagem.hidden = !semResultado;
    caixas = [];
    lista.replaceChildren(...arvore.map((no) => criarNo(no, expansao, alternar, selecao, caixas)));
    sincronizar();
    if (chaveEmFoco !== null) {
      const botoes = lista.querySelectorAll('button[data-chave]');
      [...botoes].find((b) => b.dataset.chave === chaveEmFoco)?.focus();
    }
  }
  function alternar(chave) {
    expansao.alternar(chave);
    desenhar(chave);
  }

  botoes = criarBotoesDeSelecao({ container: cabecalho, textos, selecao, aoEnquadrar });
  criarCampoDeBusca({
    container: cabecalho,
    rotulo: textos.campoDeBusca,
    aoDigitar(texto) {
      expansao.definirTexto(texto);
      desenhar();
    },
  });
  caixaDeTodas = criarCaixaTodasAsLinhas({ container: cabecalho, textos, selecao });
  area.append(cabecalho, mensagem, lista);
  container.append(area);
  desenhar();
  return { sincronizar };
}
