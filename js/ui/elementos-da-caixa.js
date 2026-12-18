// Helpers de DOM das caixas das buscas. O texto entra só por textContent.
export function criar(nome, classe, texto) {
  const elemento = document.createElement(nome);
  if (classe) elemento.className = classe;
  if (texto !== undefined) elemento.textContent = texto;
  return elemento;
}

export function botao(texto, aoClicar) {
  const elemento = criar('button', '', texto);
  elemento.type = 'button';
  elemento.addEventListener('click', aoClicar);
  return elemento;
}
