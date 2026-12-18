// Linha fixa "Todas as linhas": age sobre todas as features carregadas,
// ignorando o filtro de texto, e só sobre a seleção (não enquadra o mapa).
// O estado vem sempre da seleção: com a seleção vazia (GeoJSON falho) o
// checkbox nativo alternaria sozinho, e `sincronizar` o repõe desmarcado.
export function criarCaixaTodasAsLinhas({ container, textos, selecao }) {
  const rotulo = document.createElement('label');
  rotulo.className = 'caixa-todas-as-linhas';
  const caixa = document.createElement('input');
  caixa.type = 'checkbox';
  caixa.setAttribute('aria-label', textos.todasAsLinhas);

  function sincronizar() {
    caixa.checked = selecao.todasLigadas();
  }

  caixa.addEventListener('change', () => {
    selecao.alternarTodas();
    sincronizar();
  });
  const texto = document.createElement('span');
  texto.textContent = textos.todasAsLinhas;
  rotulo.append(caixa, texto);
  container.append(rotulo);
  sincronizar();
  return { sincronizar };
}
