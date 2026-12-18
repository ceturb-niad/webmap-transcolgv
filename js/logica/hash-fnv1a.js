// FNV-1a de 32 bits, sem sinal, sobre os bytes UTF-8: fixo para a cor não
// variar entre implementações nem locales (design, decisão 7).
const DESLOCAMENTO_INICIAL = 0x811c9dc5;
const PRIMO = 0x01000193;

export function hashFnv1a(texto) {
  let hash = DESLOCAMENTO_INICIAL;
  for (const byte of new TextEncoder().encode(texto)) {
    hash ^= byte;
    hash = Math.imul(hash, PRIMO) >>> 0;
  }
  return hash >>> 0;
}
