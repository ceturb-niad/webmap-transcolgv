function textoNaoVazio(valor) {
  return typeof valor === 'string' && valor.trim() !== '';
}

function numeroFinito(valor) {
  return typeof valor === 'number' && Number.isFinite(valor);
}

function problemasDaVista(vista) {
  if (typeof vista !== 'object' || vista === null) {
    return ['vista inicial ausente'];
  }
  const problemas = [];
  const { centro, zoom } = vista;
  if (!Array.isArray(centro) || centro.length !== 2 || !centro.every(numeroFinito)) {
    problemas.push('vista inicial: centro deve ser um par [longitude, latitude] de números');
  }
  if (!numeroFinito(zoom)) {
    problemas.push('vista inicial: zoom deve ser um número');
  }
  return problemas;
}

// Opcional: sem o campo, o mapa fica com o limite padrão da biblioteca.
function problemasDoZoomMinimo(limites, vista) {
  const zoomMinimo = limites?.zoomMinimo;
  if (zoomMinimo === undefined) {
    return [];
  }
  if (!numeroFinito(zoomMinimo)) {
    return ['limites do mapa: zoom mínimo deve ser um número'];
  }
  if (numeroFinito(vista?.zoom) && zoomMinimo > vista.zoom) {
    return ['limites do mapa: zoom mínimo não pode ser maior que o zoom da vista inicial'];
  }
  return [];
}

function problemasDaBase(base, posicao) {
  const rotulo = `base ${posicao + 1}`;
  if (typeof base !== 'object' || base === null) {
    return [`${rotulo}: ausente`];
  }
  const problemas = [];
  for (const campo of ['id', 'nome', 'atribuicao']) {
    if (!textoNaoVazio(base[campo])) {
      problemas.push(`${rotulo}: ${campo} deve ser um texto não vazio`);
    }
  }
  if (!numeroFinito(base.zoomMaximo)) {
    problemas.push(`${rotulo}: zoomMaximo deve ser um número`);
  }
  const url = base.urlTiles;
  if (!textoNaoVazio(url) || !['{z}', '{x}', '{y}'].every((marca) => url.includes(marca))) {
    problemas.push(`${rotulo}: urlTiles deve conter {z}, {x} e {y}`);
  }
  return problemas;
}

function problemasDasBases(bases, baseInicial) {
  if (!Array.isArray(bases) || bases.length === 0) {
    return ['bases: deve haver ao menos uma base'];
  }
  const problemas = bases.flatMap(problemasDaBase);
  const ids = bases.map((base) => base?.id);
  if (new Set(ids).size !== ids.length) {
    problemas.push('bases: identificadores repetidos');
  }
  if (!ids.includes(baseInicial)) {
    problemas.push('baseInicial deve ser o id de uma das bases');
  }
  return problemas;
}

// Lança Error listando todos os problemas encontrados; não devolve nada se a
// configuração é válida.
export function validarConfiguracao(config) {
  if (typeof config !== 'object' || config === null) {
    throw new Error('Configuração ausente');
  }
  const problemas = [
    ...problemasDaVista(config.vistaInicial),
    ...problemasDoZoomMinimo(config.limitesDoMapa, config.vistaInicial),
    ...problemasDasBases(config.bases, config.baseInicial),
  ];
  if (problemas.length > 0) {
    throw new Error(`Configuração inválida: ${problemas.join('; ')}`);
  }
}
