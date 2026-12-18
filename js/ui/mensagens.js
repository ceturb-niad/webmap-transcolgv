// Texto entra no DOM só como textContent; nunca innerHTML nem alert().
export function criarMensagens(container) {
  return {
    exibir(texto) {
      const mensagem = document.createElement('p');
      mensagem.textContent = texto;
      container.append(mensagem);
    },
  };
}

export function criarIndicador(elemento, texto) {
  elemento.textContent = texto;
  return {
    mostrar() {
      elemento.hidden = false;
    },
    esconder() {
      elemento.hidden = true;
    },
  };
}
