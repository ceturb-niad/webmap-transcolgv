// O que fazer quando a seleção liga um conjunto (design, decisão 12). Entrada
// não finita nunca desativa a busca nem enquadra: na dúvida, ignora.
export function acaoAoLigar({ buscaAtiva, tamanhoDoConjunto, totalDeFeatures }) {
  if (!buscaAtiva) return 'enquadrar';
  const validos = Number.isFinite(tamanhoDoConjunto) && Number.isFinite(totalDeFeatures);
  // Só "Ligar tudo" entrega o conjunto inteiro (limitação registrada no design).
  if (validos && totalDeFeatures > 0 && tamanhoDoConjunto === totalDeFeatures) {
    return 'desativar-e-enquadrar';
  }
  return 'ignorar';
}
