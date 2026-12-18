import { grupoNormalizado } from './chave-do-par.js';

// A regra do grupo nulo vive em chave-do-par.js; aqui só se compõe a entrada.
export function entradaDoHash(grupo, linha) {
  return `${grupoNormalizado(grupo)}|${linha}`;
}
