// Devolve a visibilidade de cada camada de base para a base ativa. Só
// visibilidade: o estilo do mapa não é trocado, para que as camadas de
// itinerário acima das bases permaneçam.
export function visibilidadeDasBases(bases, idAtivo) {
  if (!bases.some((base) => base.id === idAtivo)) {
    throw new Error(`Base desconhecida: ${idAtivo}`);
  }
  return Object.fromEntries(
    bases.map((base) => [base.id, base.id === idAtivo ? 'visible' : 'none']),
  );
}
