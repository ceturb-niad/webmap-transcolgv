import { hashFnv1a } from './hash-fnv1a.js';
import { entradaDoHash } from './entrada-do-hash.js';

export const PALETA = [
  '#E6194B', '#0072F0', '#FFB000', '#00B050', '#9B30FF',
  '#00C8D7', '#FF6F00', '#D81B9A', '#8BC34A', '#6A5ACD',
];
const ANGULO_AUREO = 137.508;
const SATURACAO = 65;
const LUMINOSIDADE = 42;

// `posicao` é a posição da feature na ordem de ordenar-features.js, contada de
// 0; esta função não ordena nada.
export function corPorPosicao(hash, posicao) {
  if (posicao < PALETA.length) {
    return PALETA[(hash + posicao) % PALETA.length];
  }
  // O +1 põe a primeira posição excedente em 137,508° (design, decisão 8).
  const matiz = ((posicao - PALETA.length + 1) * ANGULO_AUREO) % 360;
  return `hsl(${matiz}, ${SATURACAO}%, ${LUMINOSIDADE}%)`;
}

export function corDaFeature(grupo, linha, posicao) {
  return corPorPosicao(hashFnv1a(entradaDoHash(grupo, linha)), posicao);
}
