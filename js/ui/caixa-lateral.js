// Publica largura de referência e folga da configuração como propriedades CSS,
// para a folha de estilo não repetir os valores.
export function publicarMedidasDaCaixa(raiz, { larguraReferencia, folga }) {
  raiz.style.setProperty('--caixa-largura-referencia', `${larguraReferencia}px`);
  raiz.style.setProperty('--caixa-folga', `${folga}px`);
}
