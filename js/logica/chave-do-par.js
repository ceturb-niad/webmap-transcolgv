// Grupo nulo vira cadeia vazia: é a única casa dessa regra; quem precisar do
// grupo normalizado (ex.: hash de cor) importa esta função.
export function grupoNormalizado(grupo) {
  return grupo ?? '';
}

// JSON de um par evita colisão por concatenação: ("A B","C") e ("A","B C")
// geram textos diferentes.
export function chaveDoPar(grupo, linha) {
  return JSON.stringify([grupoNormalizado(grupo), linha]);
}
