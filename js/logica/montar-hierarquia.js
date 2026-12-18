import { chaveDoNo } from './chave-do-no.js';
import { criarIndicePorPar } from './indice-por-par.js';
import { ordenarFeatures } from './ordenar-features.js';
import { ordenarLinhas } from './ordenar-linhas.js';
import { ordenarRotulos } from './ordenar-grupos.js';

// Nó: { nivel: 'grupo' | 'subgrupo' | 'linha', chave, rotulo, filhos }.
// Nó de linha traz também `features` (já na ordem das cores); os demais, só
// `filhos`. Nível ausente (subgrupo nulo) não gera nó. Um grupo com subgrupos
// e linhas diretas lista os subgrupos primeiro; os dados atuais não misturam.
// O subgrupo do par é o da primeira feature dele: os dados não dividem um par
// entre subgrupos.
export function montarHierarquia(features, { rotuloSemGrupo }) {
  const indice = criarIndicePorPar(features);
  const vistos = new Set();
  const pares = [];
  for (const { properties } of features) {
    const { grupo, subgrupo, linha } = properties;
    const chaveDoParNoGrupo = chaveDoNo({ grupo, linha });
    if (!vistos.has(chaveDoParNoGrupo)) {
      vistos.add(chaveDoParNoGrupo);
      pares.push({ grupo, subgrupo, linha });
    }
  }

  const grupos = new Map();
  for (const { grupo, subgrupo, linha } of pares) {
    const chaveDoGrupo = chaveDoNo({ grupo });
    if (!grupos.has(chaveDoGrupo)) {
      grupos.set(chaveDoGrupo, {
        nivel: 'grupo',
        chave: chaveDoGrupo,
        rotulo: grupo ?? rotuloSemGrupo,
        subgrupos: new Map(),
        linhas: [],
      });
    }
    const noGrupo = grupos.get(chaveDoGrupo);
    const noDaLinha = {
      nivel: 'linha',
      chave: chaveDoNo({ grupo, subgrupo, linha }),
      rotulo: linha,
      filhos: [],
      features: ordenarFeatures(indice.featuresDoPar(grupo, linha)),
    };
    if (subgrupo == null) {
      noGrupo.linhas.push(noDaLinha);
      continue;
    }
    const chaveDoSubgrupo = chaveDoNo({ grupo, subgrupo });
    if (!noGrupo.subgrupos.has(chaveDoSubgrupo)) {
      noGrupo.subgrupos.set(chaveDoSubgrupo, {
        nivel: 'subgrupo',
        chave: chaveDoSubgrupo,
        rotulo: subgrupo,
        linhas: [],
      });
    }
    noGrupo.subgrupos.get(chaveDoSubgrupo).linhas.push(noDaLinha);
  }

  const finalizarSubgrupo = ({ linhas, ...no }) => ({
    ...no,
    filhos: ordenarLinhas(linhas, (n) => n.rotulo),
  });
  const finalizarGrupo = ({ subgrupos, linhas, ...no }) => ({
    ...no,
    filhos: [
      ...ordenarRotulos([...subgrupos.values()], (n) => n.rotulo).map(finalizarSubgrupo),
      ...ordenarLinhas(linhas, (n) => n.rotulo),
    ],
  });
  return ordenarRotulos([...grupos.values()], (n) => n.rotulo).map(finalizarGrupo);
}
