// O que a caixa de resultado mostra (design, decisão 6). A ordem das regras é
// a da spec: oculta tem precedência sobre a instrução.
export function faseDaCaixa({ interagiu, emAjuste, mapaEmMovimento, centroVisivel, haItinerarios }) {
  if (mapaEmMovimento || !centroVisivel) return 'oculta';
  if (!interagiu || emAjuste || !haItinerarios) return 'instrucao';
  return 'resultado';
}
