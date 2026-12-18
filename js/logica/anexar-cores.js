import { chaveDoPar } from './chave-do-par.js';
import { criarIndicePorPar } from './indice-por-par.js';
import { ordenarFeatures } from './ordenar-features.js';
import { corDaFeature } from './cor-da-feature.js';

// Devolve cópias das features com `properties._cor`; o objeto carregado não é
// alterado e um campo `cor` vindo do GeoJSON é ignorado (design, decisão 6).
export function anexarCores(features) {
  const indice = criarIndicePorPar(features);
  const corPorFeature = new Map();
  const paresVistos = new Set();
  for (const { properties } of features) {
    const { grupo, linha } = properties;
    const idDoPar = chaveDoPar(grupo, linha);
    if (paresVistos.has(idDoPar)) continue;
    paresVistos.add(idDoPar);
    ordenarFeatures(indice.featuresDoPar(grupo, linha)).forEach((feature, posicao) => {
      corPorFeature.set(feature, corDaFeature(grupo, linha, posicao));
    });
  }
  return features.map((feature) => ({
    ...feature,
    properties: { ...feature.properties, _cor: corPorFeature.get(feature) },
  }));
}
