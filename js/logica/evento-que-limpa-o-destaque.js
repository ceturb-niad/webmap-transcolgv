// Quais eventos tiram o destaque (design da change duplo-clique-nos-limites,
// decisão 7). O duplo clique em área troca o destaque, e a roda do mouse não
// escuta nada, por isso nenhum dos dois limpa.
export function eventoLimpaODestaque({ tipo, tecla, emArea }) {
  switch (tipo) {
    case 'dragstart':
    case 'click':
      return true;
    case 'keydown':
      return tecla === 'Escape';
    case 'dblclick':
      return !emArea;
    default:
      return false;
  }
}
