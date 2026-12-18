const CAMPOS = ['INPUT', 'TEXTAREA', 'SELECT'];

// Só Delete exclui, e só com vértice selecionado e o foco fora de campo de
// digitação ou controle de entrada (design, decisão 5). O alvo é o do evento.
export function teclaExcluiVertice({ tecla, alvo, haSelecionado }) {
  if (tecla !== 'Delete' || !haSelecionado) return false;
  if (alvo == null) return true;
  if (CAMPOS.includes(alvo.tagName)) return false;
  return alvo.isContentEditable !== true;
}
