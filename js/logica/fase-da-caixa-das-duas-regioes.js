// O que a caixa da busca em duas regiões mostra (design, decisão 4). Se A não
// tem itinerário, vale 'a-sem-itinerario' mesmo com B fechado: é o estado para
// o qual a edição de A faz a busca voltar.
export function faseDaCaixaDasDuasRegioes({ aFechado, bFechado, haEmA, haNaIntersecao }) {
  if (!aFechado) return 'desenho-a';
  if (!haEmA) return 'a-sem-itinerario';
  if (!bFechado) return 'pre-resultado';
  return haNaIntersecao ? 'resultado' : 'sem-resultado';
}
