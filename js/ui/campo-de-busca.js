// Texto entra no DOM só como textContent/atributo; o campo só repassa o que
// foi digitado, quem filtra é a lógica pura.
export function criarCampoDeBusca({ container, rotulo, aoDigitar }) {
  const campo = document.createElement('input');
  campo.type = 'search';
  campo.name = 'busca';
  campo.className = 'campo-de-busca';
  campo.setAttribute('aria-label', rotulo);
  campo.placeholder = rotulo;
  campo.addEventListener('input', () => aoDigitar(campo.value));
  container.append(campo);
}
