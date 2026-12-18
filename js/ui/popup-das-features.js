import { featuresDoDestaqueSobOClique } from '../logica/features-do-destaque-sob-o-clique.js';
import { formatarExtensao } from '../logica/formatar-extensao.js';

// Popup instantâneo do clique: guarda o que estava ligado no momento do clique
// e não escuta a seleção. Só o clique abre; passar o mouse não faz nada.
// Texto dos dados entra só como textContent.
export function criarPopupDasFeatures({
  maplibregl,
  mapa,
  selecao,
  textos,
  config,
  cursorCedidoA = () => false,
  chaveEmDestaque = () => null,
}) {
  let popup = null;

  function montarConteudo(itens) {
    const lista = document.createElement('ul');
    lista.className = 'popup-lista';
    for (const { nome, linha, grupo, extensaoKm } of itens) {
      const item = document.createElement('li');
      for (const [classe, texto] of [
        ['popup-nome', nome],
        ['popup-linha', linha],
        ['popup-grupo', grupo ?? textos.semGrupo],
        [
          'popup-extensao',
          formatarExtensao(extensaoKm, {
            limiarKm: config.popup.extensao.limiarDeArredondamentoKm,
            casas: config.popup.extensao.casasDecimais,
            textos,
          }),
        ],
      ]) {
        const campo = document.createElement('span');
        campo.className = classe;
        campo.textContent = texto;
        item.append(campo);
      }
      lista.append(item);
    }
    return lista;
  }

  // Caixa em volta do ponto: a linha é fina e o clique exato seria difícil.
  // Sem filtro de camada: as bases são raster, mas os contornos de limite têm
  // features e voltam aqui; `featuresDoDestaqueSobOClique` as descarta (via
  // `featuresLigadasSobOClique`) porque a seleção não tem chave delas. As
  // camadas desligadas já ficam de fora pelo filtro delas.
  function renderizadasSob(ponto) {
    const margem = config.popup.toleranciaDoCliquePx;
    return mapa.queryRenderedFeatures([
      [ponto.x - margem, ponto.y - margem],
      [ponto.x + margem, ponto.y + margem],
    ]);
  }

  function ligadasSob(ponto) {
    return featuresDoDestaqueSobOClique(renderizadasSob(ponto), selecao, chaveEmDestaque());
  }

  function destaqueSob(ponto) {
    const chave = chaveEmDestaque();
    return chave !== null && selecao.ligada(chave) && renderizadasSob(ponto).some(({ properties }) => properties.chave === chave);
  }

  // Só o cursor indica que há ação ali; passar o mouse não abre popup.
  mapa.on('mousemove', (evento) => {
    // O cursor tem um escritor só: com o editor de polígono ativo, é dele, salvo
    // sobre o itinerário destacado (o destaque só existe sem editor em desenho).
    if (cursorCedidoA() && !destaqueSob(evento.point)) return;
    mapa.getCanvas().style.cursor = ligadasSob(evento.point).length > 0 ? 'pointer' : '';
  });

  mapa.on('click', (evento) => {
    popup?.remove();
    popup = null;
    const itens = ligadasSob(evento.point);
    if (itens.length === 0) return;
    popup = new maplibregl.Popup({ closeButton: true, closeOnClick: false, maxWidth: 'none' })
      .setLngLat(evento.lngLat)
      .setDOMContent(montarConteudo(itens))
      .addTo(mapa);
  });
}
