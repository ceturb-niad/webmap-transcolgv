export function criarSeletorBase({ container, bases, idInicial, aoEscolher }) {
  const botoes = bases.map((base) => {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.textContent = base.nome;
    botao.addEventListener('click', () => {
      marcar(base.id);
      aoEscolher(base.id);
    });
    container.append(botao);
    return [base.id, botao];
  });

  function marcar(idAtivo) {
    for (const [id, botao] of botoes) {
      botao.setAttribute('aria-pressed', String(id === idAtivo));
    }
  }

  marcar(idInicial);
}
