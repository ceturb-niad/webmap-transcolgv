// Carga própria dos limites, separada da dos itinerários (design, decisão 1).
// `buscar` é injetado, como `fetchFn` em carregar-dados.js, para o módulo ser
// testável sem rede. Nunca lança: cada arquivo devolve o GeoJSON aceito ou a
// falha com a causa técnica, e a falha de um não afeta o outro.
async function carregarArquivo(buscar, caminho) {
  try {
    const resposta = await buscar(caminho);
    if (!resposta.ok) {
      throw new Error(`status ${resposta.status} em ${caminho}`);
    }
    const geojson = await resposta.json();
    if (geojson?.type !== 'FeatureCollection' || !Array.isArray(geojson.features)) {
      throw new Error(`${caminho} não é uma FeatureCollection com features`);
    }
    return { geojson, falha: null };
  } catch (erro) {
    return { geojson: null, falha: { causa: String(erro?.message ?? erro) } };
  }
}

export async function carregarLimites({ caminhoMunicipios, caminhoBairros, buscar }) {
  const [municipios, bairros] = await Promise.all([
    carregarArquivo(buscar, caminhoMunicipios),
    carregarArquivo(buscar, caminhoBairros),
  ]);
  return { municipios, bairros };
}
