import { pontosMediosDosLados } from '../logica/geometria-do-poligono.js';
import { validarMarcar, validarFechar, validarMover, validarIncluir, validarExcluir } from '../logica/validade-do-poligono.js';
import { alvoDeFechamento } from '../logica/alvo-de-fechamento.js';
import { alvoSobOPonteiro } from '../logica/alvo-sob-o-ponteiro.js';
import { teclaExcluiVertice } from '../logica/tecla-exclui-vertice.js';

const ID_BASE_PADRAO = 'editor-de-poligono';

const vazia = { type: 'FeatureCollection', features: [] };

// Editor de polígono, independente de qualquer busca (design, decisões 1 a 6).
// Lê só `config.editorDePoligono`. Quem o usa passa os callbacks ao ativar:
// aoFechar(anel), aoAlterar(anel), aoArrastar(), aoRecusar(motivo), aoRefazer().
// `anel` é o anel GeoJSON fechado; `motivo` é marcar, fechar, mover, incluir ou
// excluir. Não trata Esc: desativar é de quem o usa.
// Para haver mais de uma instância (change itinerarios-em-duas-regioes), quem a
// cria pode passar `idBase` (de onde saem os ids da fonte e das camadas), `cor`
// (contorno, preenchimento e vértices) e `cursorCedido` (verdadeiro enquanto
// outra instância manda no cursor). Sem eles, valem os da configuração.
export function criarEditorDePoligono({
  maplibregl,
  mapa,
  config,
  idBase = ID_BASE_PADRAO,
  cor,
  cursorCedido = () => false,
}) {
  const ID_FONTE = idBase;
  const ID_PREENCHIMENTO = `${idBase}-preenchimento`;
  const ID_CONTORNO = `${idBase}-contorno`;
  const parametros = config.editorDePoligono;
  const corDoPoligono = cor ?? parametros.poligono.cor;
  const corDoVertice = cor ?? parametros.vertice.cor;
  const opcoes = { minimo: parametros.minimoDeVertices, epsilon: parametros.epsilonDeVertice };
  const { vertice: estiloDoVertice, marcadorDeMeio: estiloDoMarcador } = parametros;

  // Uma fonte e duas camadas, adicionadas uma vez; ativar e desativar só troca
  // os dados. Sem camada de símbolo. O contorno serve ao polígono e à linha aberta.
  mapa.addSource(ID_FONTE, { type: 'geojson', data: vazia });
  mapa.addLayer({
    id: ID_PREENCHIMENTO,
    type: 'fill',
    source: ID_FONTE,
    filter: ['in', ['geometry-type'], ['literal', ['Polygon', 'MultiPolygon']]],
    paint: {
      'fill-color': corDoPoligono,
      'fill-opacity': parametros.poligono.opacidadeDoPreenchimento,
    },
  });
  mapa.addLayer({
    id: ID_CONTORNO,
    type: 'line',
    source: ID_FONTE,
    layout: { 'line-join': 'round', 'line-cap': 'round' },
    paint: { 'line-color': corDoPoligono, 'line-width': parametros.poligono.espessura },
  });
  const fonte = mapa.getSource(ID_FONTE);

  let ativo = false;
  let callbacks = null;
  let fechado = false;
  let vertices = [];
  let selecionado = null;
  let atraido = null;
  let gesto = null;
  let marcadoresDeVertice = [];
  let marcadoresDeMeio = [];

  const anelDe = (lista) => [...lista, lista[0]].map(([x, y]) => [x, y]);

  function desenharFonte(lista) {
    const features = [];
    if (fechado && lista.length >= 3) {
      features.push({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [anelDe(lista)] } });
    } else if (lista.length >= 2) {
      features.push({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: lista } });
    }
    fonte.setData({ type: 'FeatureCollection', features });
  }

  // Estado visual de cada vértice: selecionado, atraído pelo cursor (fecha ao
  // clicar), destacado (primeiro e último, a partir do mínimo) ou comum.
  function estadoDoVertice(indice) {
    if (fechado && indice === selecionado) return 'selecionado';
    if (!fechado && indice === atraido) return 'atraido';
    const pontas = indice === 0 || indice === vertices.length - 1;
    if (!fechado && pontas && vertices.length >= opcoes.minimo) return 'destacado';
    return 'comum';
  }

  function estilizar(elemento, indice) {
    const estado = estadoDoVertice(indice);
    const raio = {
      selecionado: estiloDoVertice.raioDestacado,
      atraido: estiloDoVertice.raioSobAtracao,
      destacado: estiloDoVertice.raioDestacado,
      comum: estiloDoVertice.raio,
    }[estado];
    elemento.dataset.estado = estado;
    elemento.style.width = `${2 * raio}px`;
    elemento.style.height = `${2 * raio}px`;
    elemento.style.backgroundColor =
      estado === 'selecionado' ? parametros.selecao.cor : corDoVertice;
  }

  function atualizarEstilos() {
    marcadoresDeVertice.forEach((marcador, i) => estilizar(marcador.getElement(), i));
  }

  function pontoDoPonteiro(evento) {
    const retangulo = mapa.getCanvasContainer().getBoundingClientRect();
    return { x: evento.clientX - retangulo.left, y: evento.clientY - retangulo.top };
  }

  const emPixels = (lngLat) => {
    const { x, y } = mapa.project(lngLat);
    return { x, y };
  };

  // Gestos de vértice e de marcador (padrão de alcas-da-busca.js): eventos de
  // ponteiro com captura, dragPan desabilitado durante o gesto e eventos de
  // mouse sem subir ao mapa. Menos que o limiar é clique, não arrasto.
  function iniciarGesto(evento, elemento, tipo, indice) {
    evento.preventDefault();
    evento.stopPropagation();
    elemento.setPointerCapture(evento.pointerId);
    const dragPanEstavaHabilitado = mapa.dragPan.isEnabled();
    mapa.dragPan.disable();
    const ponteiro = pontoDoPonteiro(evento);
    const origem = emPixels(tipo === 'vertice' ? vertices[indice] : pontosMediosDosLados(vertices)[indice]);
    gesto = {
      tipo,
      indice,
      elemento,
      inicio: ponteiro,
      deslocamento: { x: origem.x - ponteiro.x, y: origem.y - ponteiro.y },
      arrastando: false,
      dragPanEstavaHabilitado,
      resultado: null,
    };
  }

  // Lista de vértices com o gesto aplicado, para desenhar durante o arrasto.
  function listaDoGesto() {
    if (gesto.tipo === 'vertice') return vertices.map((v, i) => (i === gesto.indice ? gesto.resultado : v));
    return [...vertices.slice(0, gesto.indice + 1), gesto.resultado, ...vertices.slice(gesto.indice + 1)];
  }

  function moverGesto(evento, elemento) {
    if (gesto === null || gesto.elemento !== elemento) return;
    const ponteiro = pontoDoPonteiro(evento);
    if (!gesto.arrastando) {
      const andou = Math.hypot(ponteiro.x - gesto.inicio.x, ponteiro.y - gesto.inicio.y);
      if (andou < parametros.limiarDeArrastoPx) return;
      // Durante o desenho os vértices não se movem: só o clique conta.
      if (gesto.tipo === 'vertice' && !fechado) return;
      gesto.arrastando = true;
      elemento.dataset.arrastando = 'true';
      mapa.getCanvas().style.cursor = 'grabbing';
      callbacks.aoArrastar();
    }
    const lngLat = mapa.unproject([ponteiro.x + gesto.deslocamento.x, ponteiro.y + gesto.deslocamento.y]);
    gesto.resultado = [lngLat.lng, lngLat.lat];
    const lista = listaDoGesto();
    desenharFonte(lista);
    if (gesto.tipo === 'vertice') {
      marcadoresDeVertice[gesto.indice].setLngLat(gesto.resultado);
      pontosMediosDosLados(lista).forEach((ponto, i) => marcadoresDeMeio[i]?.setLngLat(ponto));
    } else {
      marcadoresDeMeio[gesto.indice].setLngLat(gesto.resultado);
    }
  }

  function encerrarGesto(evento, elemento) {
    if (gesto === null || gesto.elemento !== elemento) return;
    const g = gesto;
    gesto = null;
    if (elemento.hasPointerCapture(evento.pointerId)) elemento.releasePointerCapture(evento.pointerId);
    if (g.dragPanEstavaHabilitado) mapa.dragPan.enable();
    delete elemento.dataset.arrastando;
    mapa.getCanvas().style.cursor = fechado ? '' : 'crosshair';
    if (!g.arrastando) {
      if (g.tipo === 'vertice') clicarNoVertice(g.indice);
      return;
    }
    if (g.tipo === 'vertice') {
      const veredito = validarMover(vertices, g.indice, g.resultado, opcoes);
      if (veredito.resultado === 'aceito') vertices = vertices.map((v, i) => (i === g.indice ? g.resultado : v));
      refazerDesenho();
      if (veredito.resultado === 'aceito') callbacks.aoAlterar(anelDe(vertices));
      else callbacks.aoRecusar(veredito.motivo);
      return;
    }
    const veredito = validarIncluir(vertices, g.indice, g.resultado, opcoes);
    if (veredito.resultado === 'aceito') {
      vertices = [...vertices.slice(0, g.indice + 1), g.resultado, ...vertices.slice(g.indice + 1)];
      selecionado = null;
    }
    refazerDesenho();
    if (veredito.resultado === 'aceito') callbacks.aoAlterar(anelDe(vertices));
    else callbacks.aoRecusar(veredito.motivo);
  }

  function ligarGestos(elemento, aoPressionar) {
    for (const tipoDeEvento of ['mousedown', 'touchstart', 'click', 'dblclick']) {
      elemento.addEventListener(tipoDeEvento, (evento) => evento.stopPropagation());
    }
    elemento.addEventListener('pointerdown', (evento) => {
      if (!ativo || evento.button !== 0) return;
      aoPressionar(evento);
    });
    elemento.addEventListener('pointermove', (evento) => moverGesto(evento, elemento));
    elemento.addEventListener('pointerup', (evento) => encerrarGesto(evento, elemento));
    elemento.addEventListener('pointercancel', (evento) => encerrarGesto(evento, elemento));
  }

  function criarMarcadorDeVertice(indice) {
    const elemento = document.createElement('div');
    elemento.className = 'vertice-do-poligono';
    elemento.style.zIndex = '2';
    estilizar(elemento, indice);
    ligarGestos(elemento, (evento) => iniciarGesto(evento, elemento, 'vertice', indice));
    return new maplibregl.Marker({ element: elemento, anchor: 'center' });
  }

  function criarMarcadorDeMeio(indice) {
    const elemento = document.createElement('div');
    elemento.className = 'marcador-de-meio-do-poligono';
    elemento.style.width = `${2 * estiloDoMarcador.raio}px`;
    elemento.style.height = `${2 * estiloDoMarcador.raio}px`;
    elemento.style.backgroundColor = corDoVertice;
    elemento.style.zIndex = '1';
    ligarGestos(elemento, (evento) => {
      // O vértice vence o marcador vizinho dentro da distância de prioridade.
      const alvo = alvoSobOPonteiro({
        ponteiro: pontoDoPonteiro(evento),
        vertices: vertices.map(emPixels),
        marcadores: [],
        prioridadeDoVerticePx: parametros.prioridadeDoVerticePx,
        alcanceDoMarcadorPx: 0,
      });
      if (alvo?.tipo === 'vertice') iniciarGesto(evento, elemento, 'vertice', alvo.indice);
      else iniciarGesto(evento, elemento, 'marcador', indice);
    });
    return new maplibregl.Marker({ element: elemento, anchor: 'center' });
  }

  function removerMarcadores() {
    for (const marcador of [...marcadoresDeVertice, ...marcadoresDeMeio]) marcador.remove();
    marcadoresDeVertice = [];
    marcadoresDeMeio = [];
  }

  function montarMarcadores() {
    removerMarcadores();
    marcadoresDeVertice = vertices.map((posicao, i) => criarMarcadorDeVertice(i).setLngLat(posicao).addTo(mapa));
    if (fechado) {
      marcadoresDeMeio = pontosMediosDosLados(vertices).map((posicao, i) =>
        criarMarcadorDeMeio(i).setLngLat(posicao).addTo(mapa),
      );
    }
  }

  function refazerDesenho() {
    desenharFonte(vertices);
    montarMarcadores();
  }

  function clicarNoVertice(indice) {
    if (fechado) {
      selecionado = indice;
      atualizarEstilos();
      return;
    }
    // Só as pontas fecham, e só a partir do mínimo; os do meio não fazem nada.
    if (vertices.length >= opcoes.minimo && (indice === 0 || indice === vertices.length - 1)) tentarFechar();
  }

  function tentarFechar() {
    const veredito = validarFechar(vertices, opcoes);
    if (veredito.resultado !== 'aceito') {
      callbacks.aoRecusar(veredito.motivo);
      return;
    }
    fechado = true;
    atraido = null;
    selecionado = null;
    mapa.getCanvas().style.cursor = '';
    refazerDesenho();
    callbacks.aoFechar(anelDe(vertices));
  }

  function limparPoligono() {
    fechado = false;
    vertices = [];
    selecionado = null;
    atraido = null;
    removerMarcadores();
    fonte.setData(vazia);
    mapa.getCanvas().style.cursor = 'crosshair';
  }

  function excluirSelecionado() {
    const veredito = validarExcluir(vertices, selecionado, opcoes);
    if (veredito.resultado === 'refazer') {
      limparPoligono();
      callbacks.aoRefazer();
      return;
    }
    if (veredito.resultado === 'recusado') {
      callbacks.aoRecusar(veredito.motivo);
      return;
    }
    vertices = vertices.filter((_, i) => i !== selecionado);
    selecionado = null;
    refazerDesenho();
    callbacks.aoAlterar(anelDe(vertices));
  }

  function pontasEmPixels() {
    return { primeiro: emPixels(vertices[0]), ultimo: emPixels(vertices[vertices.length - 1]) };
  }

  function alvoDeFechamentoEm(ponto) {
    if (fechado || vertices.length === 0) return null;
    return alvoDeFechamento({
      cursor: ponto,
      ...pontasEmPixels(),
      quantidade: vertices.length,
      minimo: opcoes.minimo,
      atracaoPx: parametros.atracaoPx,
    });
  }

  mapa.on('click', (evento) => {
    if (!ativo) return;
    if (fechado) {
      if (selecionado !== null) {
        selecionado = null;
        atualizarEstilos();
      }
      return;
    }
    if (alvoDeFechamentoEm(evento.point) !== null) {
      tentarFechar();
      return;
    }
    const novo = [evento.lngLat.lng, evento.lngLat.lat];
    const veredito = validarMarcar(vertices, novo, opcoes);
    if (veredito.resultado !== 'aceito') {
      callbacks.aoRecusar(veredito.motivo);
      return;
    }
    vertices = [...vertices, novo];
    refazerDesenho();
  });

  mapa.on('mousemove', (evento) => {
    if (!ativo || gesto?.arrastando || cursorCedido()) return;
    if (fechado) {
      mapa.getCanvas().style.cursor = '';
      return;
    }
    const alvo = alvoDeFechamentoEm(evento.point);
    const indice = alvo === 'primeiro' ? 0 : alvo === 'ultimo' ? vertices.length - 1 : null;
    mapa.getCanvas().style.cursor = alvo === null ? 'crosshair' : 'pointer';
    if (indice !== atraido) {
      atraido = indice;
      atualizarEstilos();
    }
  });

  document.addEventListener('keydown', (evento) => {
    if (!ativo || !fechado) return;
    if (!teclaExcluiVertice({ tecla: evento.key, alvo: evento.target, haSelecionado: selecionado !== null })) return;
    evento.preventDefault();
    excluirSelecionado();
  });

  function desativar() {
    if (!ativo) return;
    if (gesto !== null && gesto.dragPanEstavaHabilitado) mapa.dragPan.enable();
    gesto = null;
    ativo = false;
    callbacks = null;
    limparPoligono();
    mapa.getCanvas().style.cursor = '';
  }

  return {
    ativar(aoEventos) {
      desativar();
      ativo = true;
      callbacks = aoEventos;
      limparPoligono();
    },
    refazer() {
      if (!ativo) return;
      limparPoligono();
      callbacks.aoRefazer();
    },
    desativar,
    ativo: () => ativo,
  };
}
