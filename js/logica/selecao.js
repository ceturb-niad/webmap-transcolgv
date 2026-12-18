import { criarIndicePorPar } from './indice-por-par.js';

// Estado de seleção: conjunto de `chave`s ligadas, só em memória. Não conhece
// filtro, expansão, DOM nem mapa. `aoLigar` é o gancho do conjunto a enquadrar
// (design, decisão 1): dispara só nas ações que ligam. `aoMudar` serve à
// interface para se refletir no estado.
export function criarSelecao(features, { aoLigar = () => {}, aoMudar = () => {} } = {}) {
  const indice = criarIndicePorPar(features);
  const ligadas = new Set();

  function ligarConjunto(conjunto) {
    for (const feature of conjunto) {
      ligadas.add(feature.properties.chave);
    }
    aoMudar();
    aoLigar(conjunto);
  }

  function estadoDaLinha(grupo, linha) {
    const doPar = indice.featuresDoPar(grupo, linha);
    const quantas = doPar.filter((f) => ligadas.has(f.properties.chave)).length;
    if (quantas === 0) return 'nenhuma';
    return quantas === doPar.length ? 'todas' : 'algumas';
  }

  function estadoDoConjunto(conjunto) {
    const quantas = conjunto.filter((f) => ligadas.has(f.properties.chave)).length;
    if (quantas === 0) return 'nenhuma';
    return quantas === conjunto.length ? 'todas' : 'algumas';
  }

  return {
    ligada: (chave) => ligadas.has(chave),
    chavesLigadas: () => [...ligadas],
    estadoDaLinha,
    estadoDoConjunto,

    ligarFeature(feature) {
      ligarConjunto([feature]);
    },
    desligarFeature(feature) {
      if (ligadas.delete(feature.properties.chave)) {
        aoMudar();
      }
    },
    alternarFeature(feature) {
      if (ligadas.has(feature.properties.chave)) {
        this.desligarFeature(feature);
      } else {
        this.ligarFeature(feature);
      }
    },

    alternarLinha(grupo, linha) {
      const doPar = indice.featuresDoPar(grupo, linha);
      if (doPar.length === 0) return;
      if (estadoDaLinha(grupo, linha) === 'todas') {
        for (const feature of doPar) {
          ligadas.delete(feature.properties.chave);
        }
        aoMudar();
      } else {
        ligarConjunto(doPar);
      }
    },

    // O conjunto vem de quem chama (grupo ou subgrupo no filtro atual): a
    // seleção não conhece hierarquia nem busca.
    alternarConjunto(conjunto) {
      if (conjunto.length === 0) return;
      if (estadoDoConjunto(conjunto) === 'todas') {
        for (const feature of conjunto) {
          ligadas.delete(feature.properties.chave);
        }
        aoMudar();
      } else {
        ligarConjunto(conjunto);
      }
    },

    ligarTudo() {
      if (features.length === 0) return;
      ligarConjunto(features);
    },
    // Não passa por `ligarConjunto`: a caixa "Todas as linhas" não enquadra
    // nem toca nas buscas por área, que o gancho `aoLigar` acionaria.
    alternarTodas() {
      if (features.length === 0) return;
      if (estadoDoConjunto(features) === 'todas') {
        ligadas.clear();
      } else {
        for (const feature of features) {
          ligadas.add(feature.properties.chave);
        }
      }
      aoMudar();
    },
    todasLigadas: () => features.length > 0 && estadoDoConjunto(features) === 'todas',
    limparSelecao() {
      if (ligadas.size === 0) return;
      ligadas.clear();
      aoMudar();
    },
  };
}
