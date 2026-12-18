import { faseDaCaixa } from './fase-da-caixa.js';

// O resultado em repouso vai para a caixa fixa e nunca fica oculto; nos demais
// casos vale a regra da instrução, que continua só em faseDaCaixa.
export function faseDaCaixaDoCirculo(estado) {
  const { interagiu, emAjuste, haItinerarios } = estado;
  if (interagiu && !emAjuste && haItinerarios) return 'fixa';
  return faseDaCaixa(estado);
}
