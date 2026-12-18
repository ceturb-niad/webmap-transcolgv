import { chaveDoPar } from './chave-do-par.js';

// Montado uma vez após a carga; a consulta devolve as features do par sem
// varrer a coleção. Usa Map, nunca a `chave` da feature como id ou seletor.
export function criarIndicePorPar(features) {
  const porPar = new Map();
  for (const feature of features) {
    const { grupo, linha } = feature.properties;
    const chave = chaveDoPar(grupo, linha);
    if (!porPar.has(chave)) {
      porPar.set(chave, []);
    }
    porPar.get(chave).push(feature);
  }
  return {
    featuresDoPar(grupo, linha) {
      return porPar.get(chaveDoPar(grupo, linha)) ?? [];
    },
  };
}
