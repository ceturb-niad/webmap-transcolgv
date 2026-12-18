// Controle deslizante do raio, que expande abaixo do botão (spec, "Ativação da
// busca"). Mínimo, máximo e passo vêm da configuração; texto só por textContent.
export function criarControleDoRaio({ container, config, textos, aoMudar }) {
  const { raio } = config.buscaPorArea;
  const raiz = document.createElement('div');
  raiz.className = 'controle-do-raio';
  raiz.dataset.aberto = 'false';

  const campo = document.createElement('input');
  campo.type = 'range';
  campo.min = String(raio.minimo);
  campo.max = String(raio.maximo);
  campo.step = String(raio.passo);
  campo.title = textos.tituloDoControleDoRaio;
  campo.setAttribute('aria-label', textos.tituloDoControleDoRaio);

  const valor = document.createElement('output');

  function exibir(metros) {
    campo.value = String(metros);
    valor.textContent = `${Math.round(metros)} ${textos.unidadeDoRaio}`;
  }

  campo.addEventListener('input', () => {
    const metros = Number(campo.value);
    exibir(metros);
    aoMudar(metros);
  });

  raiz.append(campo, valor);
  container.append(raiz);
  exibir(raio.inicial);

  return {
    definir: exibir,
    abrir() {
      raiz.dataset.aberto = 'true';
    },
    fechar() {
      raiz.dataset.aberto = 'false';
    },
  };
}
