// Os botões agem só sobre a seleção; sem features (GeoJSON falho) a seleção
// vazia faz deles um no-op. Textos vêm do módulo único de textos.
export function criarBotoesDeSelecao({ container, textos, selecao, aoEnquadrar }) {
  const grupo = document.createElement('div');
  grupo.className = 'botoes-de-selecao';
  const criar = (texto, acao) => {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.textContent = texto;
    botao.addEventListener('click', acao);
    grupo.append(botao);
    return botao;
  };
  const botaoEnquadrar = criar(textos.enquadrarSelecao, () => aoEnquadrar?.());
  criar(textos.limparSelecao, () => selecao.limparSelecao());
  // Habilitado só com algo ligado; sincronizar a cada mudança da seleção.
  function sincronizar() {
    botaoEnquadrar.disabled = selecao.chavesLigadas().length === 0;
  }
  sincronizar();
  container.append(grupo);
  return { sincronizar };
}
