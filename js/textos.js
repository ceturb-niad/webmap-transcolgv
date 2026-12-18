// Casa única dos textos de mensagem exibidos na tela; nenhum outro módulo
// repete esses literais.
export const textos = {
  falhaDoManifesto:
    'Não foi possível obter as datas de atualização dos dados. Os itinerários foram carregados, mas não é possível confirmar quão recentes são.',
  carregando: 'Carregando itinerários…',
  datasIndisponiveis: 'Datas de atualização indisponíveis',
  falhaDoGeojson:
    'Não foi possível carregar os itinerários. Verifique a conexão e recarregue a página; a rede também pode estar bloqueando o acesso aos dados. Se o problema persistir, avise o administrador do visualizador.',
  falhaDosTiles: (nomeDaBase) =>
    `Não foi possível carregar o mapa de fundo «${nomeDaBase}». Os itinerários continuam disponíveis; tente a outra base ou recarregue a página.`,
  falhaDosLimites:
    'Não foi possível carregar os limites de município e de bairro. Os itinerários continuam disponíveis; recarregue a página.',
  falhaDosGlifos:
    'Não foi possível carregar a fonte dos nomes no mapa. Os nomes podem aparecer com outra fonte; os itinerários continuam disponíveis.',
  campoDeBusca: 'Buscar linha',
  semGrupo: 'Sem grupo',
  rotuloDaExtensao: 'Extensão',
  extensaoIndisponivel: 'indisponível',
  unidadeDaExtensao: 'km',
  separadorDecimal: ',',
  nenhumaLinhaEncontrada: 'Nenhuma linha encontrada',
  rotuloDadosAtualizadosEm: 'Dados atualizados em',
  rotuloVerificadoEm: 'Verificado em',
  ligarTudo: 'Ligar tudo',
  todasAsLinhas: 'Todas as linhas',
  limparSelecao: 'Limpar seleção',
  enquadrarSelecao: 'Enquadrar seleção',
  aproximarMapa: 'Aproximar',
  afastarMapa: 'Afastar',
  webglIndisponivel:
    'Não foi possível iniciar o mapa: o navegador não oferece suporte a WebGL ou ele está desativado. Tente outro navegador ou ative a aceleração gráfica.',
  // Busca por área.
  botaoDaBusca: 'Buscar linhas na área',
  desativarBusca: 'Desativar busca',
  instrucaoDaBusca:
    'Posicione o círculo sobre o logradouro, mova o círculo pela cruz do centro e mude o raio pela seta da borda.',
  rotuloDeLinhas: (quantidade) => (quantidade === 1 ? 'linha' : 'linhas'),
  rotuloDeItinerarios: (quantidade) => (quantidade === 1 ? 'itinerário' : 'itinerários'),
  rotuloDoRaio: 'Raio',
  unidadeDoRaio: 'm',
  semCodigo: 's/ código',
  tituloDoControleDoRaio: 'Raio da busca',
  tituloDaCruz: 'Mover o círculo',
  tituloDaSeta: 'Mudar o raio',
  // Busca por polígono.
  botaoDoPoligono: 'Buscar linhas por polígono',
  mensagemDeDesenho: 'Desenhe um polígono no mapa para buscar as linhas dentro dele.',
  refazerPoligono: 'Refazer polígono',
  soltarOVertice: 'Solte o vértice para ver o resultado.',
  nenhumItinerarioNoPoligono:
    'Nenhum itinerário toca a área. Arraste um vértice para mudar o polígono.',
  // Busca de itinerários em duas regiões.
  botaoDeDuasRegioes: 'Buscar itinerários em duas regiões',
  orientacaoDaRegiaoA: 'Desenhe no mapa a primeira região.',
  pedidoDaSegundaRegiao: 'Desenhe agora a segunda região.',
  regiaoAsemItinerario:
    'Nenhum itinerário toca a primeira região. Arraste um vértice para mudar o polígono ou refaça a busca.',
  nenhumItinerarioNasDuasRegioes: 'Nenhum itinerário toca as duas regiões.',
  refazerBusca: 'Refazer busca',
  tituloDaListaDaRegiaoA: 'Itinerários que tocam a primeira região',
  tituloDaListaDoResultado: 'Itinerários que tocam as duas regiões',
};
