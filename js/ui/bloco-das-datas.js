import { textoDasDatas } from '../logica/texto-das-datas.js';

// Controle do mapa no canto inferior direito. Adicionado depois da atribuição
// da base, o MapLibre o empilha acima dela, sem número de espaçamento fixo.
// A idade é recalculada por temporizador; o cálculo em si é lógica pura.
export function criarBlocoDasDatas({ manifesto, datasIndisponiveis, textos, config, agora = () => new Date() }) {
  const elemento = document.createElement('div');
  elemento.className = 'maplibregl-ctrl bloco-das-datas';
  let temporizador = null;

  function atualizar() {
    const linhas = textoDasDatas({ manifesto, datasIndisponiveis, agora: agora(), textos });
    elemento.replaceChildren(
      ...linhas.map((texto) => {
        const linha = document.createElement('p');
        linha.textContent = texto;
        return linha;
      }),
    );
  }

  return {
    onAdd() {
      atualizar();
      // Sem datas não há idade a recalcular.
      if (!datasIndisponiveis) {
        temporizador = setInterval(atualizar, config.datas.intervaloDeAtualizacaoMs);
      }
      return elemento;
    },
    onRemove() {
      clearInterval(temporizador);
      elemento.remove();
    },
  };
}
