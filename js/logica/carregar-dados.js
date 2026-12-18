// Único ponto de acesso ao GeoJSON e ao manifesto. `fetchFn` e `registro`
// são injetados para o módulo ser testável sem rede e sem console real.

const CAMPOS_USADOS = ['grupo', 'subgrupo', 'linha', 'nome', 'chave'];
const CAMPOS_NAO_VAZIOS = ['nome', 'linha', 'chave'];
const DATA_ISO_8601 = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

function textoNaoVazio(valor) {
  return typeof valor === 'string' && valor.trim() !== '';
}

function dataLegivel(valor) {
  return typeof valor === 'string' && DATA_ISO_8601.test(valor) && !Number.isNaN(Date.parse(valor));
}

function problemaDoManifesto(manifesto) {
  if (typeof manifesto !== 'object' || manifesto === null || Array.isArray(manifesto)) {
    return 'o manifesto não é um objeto JSON';
  }
  if (!textoNaoVazio(manifesto.hash_origem)) {
    return 'hash_origem ausente ou vazio';
  }
  for (const campo of ['dados_atualizados_em', 'verificado_em']) {
    if (!dataLegivel(manifesto[campo])) {
      return `${campo} ausente ou ilegível`;
    }
  }
  return null;
}

async function buscarJson(fetchFn, url, opcoes) {
  const resposta = await fetchFn(url, opcoes);
  if (!resposta.ok) {
    throw new Error(`status ${resposta.status} em ${url}`);
  }
  return resposta.json();
}

async function carregarManifesto({ fetchFn, url, registro }) {
  try {
    const manifesto = await buscarJson(fetchFn, url, { cache: 'no-store' });
    const problema = problemaDoManifesto(manifesto);
    if (problema) {
      throw new Error(problema);
    }
    return { manifesto, falha: null };
  } catch (erro) {
    registro.error(`Falha do manifesto (${url}):`, erro);
    return { manifesto: null, falha: { causa: String(erro?.message ?? erro) } };
  }
}

function violacaoDoPiso(feature) {
  const propriedades = feature?.properties;
  if (typeof propriedades !== 'object' || propriedades === null) {
    return 'feature sem properties';
  }
  const ausente = CAMPOS_USADOS.find((campo) => !(campo in propriedades));
  if (ausente) {
    return `campo ausente: ${ausente}`;
  }
  const vazio = CAMPOS_NAO_VAZIOS.find((campo) => !textoNaoVazio(propriedades[campo]));
  if (vazio) {
    return `campo vazio: ${vazio}`;
  }
  return null;
}

function featuresValidas(features, registro) {
  return features.filter((feature, indice) => {
    const violacao = violacaoDoPiso(feature);
    if (violacao) {
      const chave = feature?.properties?.chave;
      registro.warn(
        `Feature descartada (índice ${indice}${textoNaoVazio(chave) ? `, chave "${chave}"` : ''}): ${violacao}`,
      );
    }
    return violacao === null;
  });
}

async function carregarGeojson({ fetchFn, url, registro }) {
  try {
    const geojson = await buscarJson(fetchFn, url);
    if (geojson?.type !== 'FeatureCollection' || !Array.isArray(geojson.features)) {
      throw new Error('a resposta não é uma FeatureCollection');
    }
    const features = featuresValidas(geojson.features, registro);
    if (features.length === 0) {
      throw new Error('a coleção não tem features válidas');
    }
    return { geojson: { ...geojson, features }, falha: null };
  } catch (erro) {
    registro.error(`Falha do GeoJSON (${url}):`, erro);
    return { geojson: null, falha: { causa: String(erro?.message ?? erro) } };
  }
}

// Manifesto primeiro: o `?v=<hash_origem>` do GeoJSON só existe se ele estiver
// íntegro. Mecanismo provisório de chave de cache (ver design, decisão 6).
export async function carregarDados({
  urlGeojson,
  urlManifesto,
  fetchFn = globalThis.fetch.bind(globalThis),
  registro = console,
}) {
  const { manifesto, falha: falhaDoManifesto } = await carregarManifesto({
    fetchFn,
    url: urlManifesto,
    registro,
  });
  const urlComChave = manifesto
    ? `${urlGeojson}?v=${encodeURIComponent(manifesto.hash_origem)}`
    : urlGeojson;
  const { geojson, falha: falhaDoGeojson } = await carregarGeojson({
    fetchFn,
    url: urlComChave,
    registro,
  });
  return {
    geojson,
    manifesto,
    falhas: { manifesto: falhaDoManifesto, geojson: falhaDoGeojson },
    datasIndisponiveis: falhaDoManifesto !== null,
  };
}
