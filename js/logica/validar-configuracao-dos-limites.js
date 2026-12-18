function textoNaoVazio(valor) {
  return typeof valor === 'string' && valor.trim() !== '';
}

function numeroFinito(valor) {
  return typeof valor === 'number' && Number.isFinite(valor);
}

function objeto(valor) {
  return typeof valor === 'object' && valor !== null;
}

// Caminho relativo: o site é servido sob um subcaminho, e a barra inicial o
// faria apontar para a raiz do domínio.
function problemasDoCaminho(campo, valor) {
  if (!textoNaoVazio(valor)) {
    return [`limites.${campo} deve ser um texto não vazio`];
  }
  if (valor.startsWith('/')) {
    return [`limites.${campo} deve ser relativo, sem barra inicial`];
  }
  return [];
}

function problemasDoEstilo(rotulo, estilo, campos) {
  if (!objeto(estilo)) {
    return [`${rotulo} ausente`];
  }
  const problemas = [];
  for (const [campo, tipo] of Object.entries(campos)) {
    const ok = tipo === 'texto' ? textoNaoVazio(estilo[campo]) : numeroFinito(estilo[campo]);
    if (!ok) {
      problemas.push(`${rotulo}.${campo} deve ser ${tipo === 'texto' ? 'um texto não vazio' : 'um número'}`);
    }
  }
  return problemas;
}

function problemasDaCamada(nome, camada) {
  const rotulo = `limites.${nome}`;
  if (!objeto(camada)) {
    return [`${rotulo} ausente`];
  }
  const problemas = [];
  if (!numeroFinito(camada.zoomInicial)) {
    problemas.push(`${rotulo}.zoomInicial deve ser um número`);
  }
  problemas.push(
    ...problemasDoEstilo(`${rotulo}.linhaClara`, camada.linhaClara, {
      cor: 'texto',
      espessura: 'número',
      opacidade: 'número',
    }),
    ...problemasDoEstilo(`${rotulo}.contornoEscuro`, camada.contornoEscuro, {
      cor: 'texto',
      opacidade: 'número',
      acrescimo: 'número',
    }),
  );
  return problemas;
}

// Lança Error listando todos os problemas; não devolve nada se válida.
export function validarConfiguracaoDosLimites(limites) {
  if (!objeto(limites)) {
    throw new Error('Configuração dos limites ausente (limites)');
  }
  const problemas = [
    ...problemasDoCaminho('caminhoMunicipios', limites.caminhoMunicipios),
    ...problemasDoCaminho('caminhoBairros', limites.caminhoBairros),
    ...(textoNaoVazio(limites.baseVisivel)
      ? []
      : ['limites.baseVisivel deve ser um texto não vazio']),
    ...problemasDaCamada('municipio', limites.municipio),
    ...problemasDaCamada('bairro', limites.bairro),
  ];
  if (problemas.length > 0) {
    throw new Error(`Configuração dos limites inválida: ${problemas.join('; ')}`);
  }
}
