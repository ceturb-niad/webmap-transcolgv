// Valores que mudam sem mexer na lógica. Centro e zoom são provisórios:
// o humano os ajusta olhando o mapa.
export const config = {
  vistaInicial: {
    centro: [-40.32, -20.31],
    zoom: 11,
  },
  // Piso do afastamento: o estado do Espírito Santo inteiro cabe na tela
  // (estimativa). Valor inicial; o humano o ajusta olhando o mapa nas duas bases.
  limitesDoMapa: {
    zoomMinimo: 7,
  },
  caixaLateral: {
    larguraReferencia: 320,
    folga: 10,
  },
  // Valores confirmados pelo humano olhando o mapa (design, decisão 1).
  enquadramento: {
    zoomMaximo: 16,
    folga: 10,
    // Fração máxima da largura do mapa que a caixa fixa de resultado reserva à
    // direita no botão "Enquadrar seleção"; valor inicial, ajustado no mapa.
    fracaoMaximaDaCaixa: 0.4,
  },
  // A menor unidade da idade exibida é o minuto (design, decisão 11).
  datas: {
    intervaloDeAtualizacaoMs: 60000,
  },
  // Margem, em pixels, em volta do clique para achar a linha fina sob o ponto.
  popup: {
    toleranciaDoCliquePx: 4,
    // Regra do técnico, relato do humano: abaixo do limiar a extensão é
    // arredondada (meio sobe) nas casas indicadas; a partir dele, vai como veio.
    extensao: { limiarDeArredondamentoKm: 10, casasDecimais: 1 },
  },
  // Valores provisórios (design, decisão 2): o humano os ajusta olhando o mapa
  // sobre as duas bases.
  itinerario: {
    contorno: { espessura: 5, cor: '#000000', opacidade: 0.45 },
    linha: { espessura: 3 },
  },
  // Valores iniciais provisórios (design da change setas-de-sentido, decisões
  // 3, 4, 6 e 7): o humano os ajusta olhando o mapa sobre as duas bases. Cor e
  // opacidade do contorno da seta vêm de `itinerario.contorno`, não daqui.
  setas: {
    zoomMinimo: 14,
    espacamento: 200,
    // Altura do chevron na tela ÷ espessura do contorno da linha.
    razaoAlturaPorContorno: 2.7,
    ladoDoCanvas: 32,
    // Fração do lado do canvas: chevron aberto apontando para +x.
    pontos: [[0.38, 0.2], [0.66, 0.5], [0.38, 0.8]],
    larguraDoTraco: 0.16,
    // Sobe se a seta ficar borrada em tela de alta densidade.
    pixelRatio: 1,
  },
  // Busca por área (design da change busca-por-area, decisão 10). Todos os
  // valores são iniciais e provisórios: o humano os ajusta olhando o mapa. Os
  // grupos excluídos são os nomes exatos do campo `grupo` dos dados.
  buscaPorArea: {
    gruposExcluidos: ['Volta Direto', 'Eventos', 'Praias'],
    // Metros.
    raio: { inicial: 50, minimo: 5, maximo: 3000, passo: 5 },
    zoom: {
      // Fração do menor lado do mapa que o raio deve ocupar.
      fracaoDoMenorLado: 0.15,
      // Variação de zoom abaixo da qual o mapa não se mexe.
      variacaoMinima: 0.25,
      duracaoMs: 500,
    },
    // Sem movimento do controle deslizante por este tempo, o ajuste terminou.
    fimDoAjusteMs: 300,
    ladosDoCirculo: 64,
    circulo: { cor: '#1F6FEB', espessura: 2, opacidadeDoPreenchimento: 0.12 },
    linhas: { cor: '#FF00FF' },
    // Lado, em pixels, da cruz e da seta.
    alcas: { tamanho: 22 },
    // Distância, em pixels, entre a borda do círculo e a caixa de resultado, e
    // entre a caixa e a borda do mapa.
    caixa: { folga: 20 },
  },
  // Editor de polígono (design da change busca-por-poligono, decisão 10). Todos
  // os valores são iniciais e provisórios: o humano os ajusta olhando o mapa. O
  // editor lê só este bloco. Distâncias em pixels de tela, salvo `epsilonDeVertice`
  // (graus de longitude e latitude).
  editorDePoligono: {
    minimoDeVertices: 3,
    // Distância do cursor ao primeiro e ao último vértice que atrai o fechamento.
    atracaoPx: 12,
    // Movimento do ponteiro abaixo do qual o gesto é clique, não arrasto.
    limiarDeArrastoPx: 4,
    // Distância do ponteiro ao vértice dentro da qual ele vence o marcador vizinho.
    prioridadeDoVerticePx: 10,
    // Distância mínima entre vértices vizinhos; provisório (cerca de 1 cm).
    epsilonDeVertice: 1e-7,
    // Raios: comum, do primeiro vértice e do selecionado, e sob atração.
    vertice: { raio: 6, raioDestacado: 8, raioSobAtracao: 12, cor: '#1F6FEB' },
    marcadorDeMeio: { raio: 4, alcancePx: 8 },
    selecao: { cor: '#F5A623' },
    poligono: { cor: '#1F6FEB', espessura: 2, opacidadeDoPreenchimento: 0.12 },
  },
  // Busca por polígono (mesma change). A folga da caixa e a duração do
  // enquadramento são as de `buscaPorArea`, que a busca lê; o editor não.
  buscaPorPoligono: {
    linhas: { cor: '#FF00FF' },
    // Margem do enquadramento no topo e na base, e fração máxima da largura do
    // mapa que a caixa de resultado reserva à direita.
    enquadramento: { margemPx: 60, fracaoMaximaDaCaixa: 0.4 },
    // Distância entre o botão do polígono e a caixa de desenho.
    caixaDeDesenho: { espacoAbaixoDoBotaoPx: 6 },
  },
  // Busca de itinerários em duas regiões (design da change
  // itinerarios-em-duas-regioes, decisão 9). Valores iniciais e provisórios: o
  // humano os ajusta olhando o mapa. A cor de A é a do editor; a dos trechos de
  // A é a das linhas recortadas da busca por polígono. Espessuras em pixels.
  itinerariosEmDuasRegioes: {
    poligonoB: { cor: '#e02020' },
    trechos: { espessura: 4 },
    destaque: { cor: '#111111', espessura: 6, borda: { cor: '#FFFFFF', espessura: 10 } },
  },
  // Contornos de município e de bairro (design da change limites-no-mapa,
  // decisões 6 e 9). Caminhos relativos, sem barra inicial. Zoom e estilo foram
  // aprovados com o MapLibre 5.24.0 e conferidos pelo humano na 6.16.0, olhando
  // o mapa sobre o satélite (roteiro manual de 16/12/2026), e foram mantidos.
  // Espessuras em pixels; o contorno escuro é a linha clara mais o acréscimo.
  limites: {
    caminhoMunicipios: 'dados/limites/municipios.geojson',
    caminhoBairros: 'dados/limites/bairros.geojson',
    baseVisivel: 'satelite',
    municipio: {
      zoomInicial: 0,
      linhaClara: { cor: '#FFFFFF', espessura: 2, opacidade: 0.95 },
      contornoEscuro: { cor: '#000000', opacidade: 0.4, acrescimo: 2 },
    },
    bairro: {
      zoomInicial: 12,
      linhaClara: { cor: '#FFFFFF', espessura: 1.2, opacidade: 0.9 },
      contornoEscuro: { cor: '#000000', opacidade: 0.4, acrescimo: 1.5 },
    },
    // Nomes de município e de bairro (design da change nomes-no-mapa, decisão
    // 6). Valores iniciais e provisórios: o humano os ajusta olhando o mapa
    // sobre o satélite. A largura do halo é a do teste da exploração; só "halo
    // escuro" foi aprovado. `fonte` é igual ao nome da pasta dos glifos e ao
    // `text-font`. O município some a partir de `zoomFinal`.
    nomes: {
      caminhoGlifos: 'dados/fontes/{fontstack}/{range}.pbf',
      fonte: 'Noto Sans Regular',
      faixaVerificada: '0-255',
      corDoTexto: '#FFFFFF',
      halo: { cor: '#000000', largura: 1.5 },
      municipio: { zoomInicial: 9, zoomFinal: 14, tamanho: 14, podeOmitir: false },
      bairro: { zoomInicial: 14, tamanho: 14, podeOmitir: true },
    },
  },
  // Destaque de município ou bairro por duplo clique (design da change
  // duplo-clique-nos-limites, decisão 10). Valores iniciais do protótipo e
  // provisórios: o humano os ajusta olhando o mapa sobre o satélite. O zoom em
  // que o fundo some e a atenuação dos bairros cessa não entra aqui: é
  // `limites.bairro.zoomInicial`. Espessuras em pixels; `tracejado` em
  // múltiplos da largura da linha; `fator` multiplica a opacidade de base dos
  // contornos normais enquanto há destaque.
  destaque: {
    linha: { cor: '#FFFFFF', espessura: 4, opacidade: 1, tracejado: [3, 2] },
    contornoEscuro: { cor: '#000000', acrescimo: 2, opacidade: 0.5 },
    fundo: { cor: '#FFFFFF', opacidade: 0.25 },
    atenuacao: { fator: 0.3 },
    enquadramento: { zoomMaximo: 17, margemPx: 60, duracaoMs: 600 },
  },
  dados: {
    urlGeojson: 'https://ceturb-niad.github.io/transcol-itinerarios-dados/itinerarios.geojson',
    urlManifesto: 'https://ceturb-niad.github.io/transcol-itinerarios-dados/manifest.json',
  },
  baseInicial: 'osm',
  bases: [
    {
      id: 'osm',
      nome: 'OpenStreetMap',
      urlTiles: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      tamanhoTile: 256,
      atribuicao: '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>',
      zoomMaximo: 19,
      chave: null,
    },
    {
      id: 'satelite',
      nome: 'Satélite',
      urlTiles: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      tamanhoTile: 256,
      atribuicao: 'Source: Esri, Vantor, Earthstar Geographics, and the GIS User Community',
      zoomMaximo: 19,
      chave: null,
    },
  ],
};
