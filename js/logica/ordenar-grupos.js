// Grupos e subgrupos só aparecem na tela; a ordem não afeta cor, então o
// colador de pt-BR (acentos ordenados como na língua) é adequado aqui.
const colador = new Intl.Collator('pt-BR');

export function compararRotulos(rotuloA, rotuloB) {
  return colador.compare(rotuloA, rotuloB);
}

export function ordenarRotulos(itens, obterRotulo = (item) => item) {
  return [...itens].sort((a, b) => compararRotulos(obterRotulo(a), obterRotulo(b)));
}
