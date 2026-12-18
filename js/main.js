import * as maplibregl from '../vendor/maplibre-gl/6.16.0/maplibre-gl.mjs';
import { config } from './config.js';
import { textos } from './textos.js';
import { criarMapa, ativarBase } from './ui/mapa.js';
import { publicarMedidasDaCaixa } from './ui/caixa-lateral.js';
import { criarSeletorBase } from './ui/seletor-base.js';
import { criarMensagens, criarIndicador } from './ui/mensagens.js';
import { criarArvore } from './ui/arvore.js';
import { criarBotoesDeSelecao } from './ui/botoes-de-selecao.js';
import { criarCaixaTodasAsLinhas } from './ui/caixa-todas-as-linhas.js';
import { criarCamadasDeItinerario } from './ui/camadas-de-itinerario.js';
import { criarCamadasDeLimites } from './ui/camadas-de-limites.js';
import { criarCamadasDeNomes } from './ui/camadas-de-nomes.js';
import { criarCamadasDeDestaque } from './ui/camadas-de-destaque.js';
import { criarGestoDeDestaque } from './ui/gesto-de-destaque.js';
import { criarEditorDePoligono } from './ui/editor-de-poligono.js';
import { criarPopupDasFeatures } from './ui/popup-das-features.js';
import { criarBuscaPorArea } from './ui/busca-por-area.js';
import { criarBuscaPorPoligono } from './ui/busca-por-poligono.js';
import { criarBuscaEmDuasRegioes } from './ui/busca-em-duas-regioes.js';
import { criarEnquadramento } from './ui/enquadramento.js';
import { criarBlocoDasDatas } from './ui/bloco-das-datas.js';
import { montarHierarquia } from './logica/montar-hierarquia.js';
import { carregarDados } from './logica/carregar-dados.js';
import { anexarCores } from './logica/anexar-cores.js';
import { criarSelecao } from './logica/selecao.js';
import { featuresLigadas } from './logica/enquadramento.js';
import { criarDetectorDeFalhaDeTiles } from './logica/falha-de-tiles.js';
import { carregarLimites } from './logica/carregar-limites.js';
import { featuresLigadasSobOClique } from './logica/features-ligadas-sob-o-clique.js';
import { verificarGlifos } from './logica/verificar-glifos.js';
import { deveAvisarDaFalhaDosLimites } from './logica/aviso-de-falha-dos-limites.js';

publicarMedidasDaCaixa(document.documentElement, config.caixaLateral);

const mensagens = criarMensagens(document.getElementById('mensagens'));
const indicador = criarIndicador(document.getElementById('carregando'), textos.carregando);

// O construtor lança GPUInitializationError sem WebGL (doc oficial do
// MapLibre; a classe existe no vendor 6.16.0). Outros erros seguem propagados.
let mapa = null;
let mapaPronto = null;
let camadasDeLimites = null;
let camadasDeNomes = null;
let camadasDeDestaque = null;
try {
  mapa = criarMapa({ maplibregl, container: 'mapa', config, textos });
  // Registrado antes de qualquer await para o 'load' não passar despercebido.
  mapaPronto = new Promise((resolver) => mapa.once('load', resolver));
  // Antes de qualquer camada de itinerário, para os contornos ficarem abaixo
  // delas; não depende de os itinerários carregarem.
  mapa.once('load', () => {
    try {
      camadasDeLimites = criarCamadasDeLimites({ mapa, config });
    } catch (erro) {
      console.error('Falha ao criar as camadas de limite:', erro);
    }
    // Os nomes usam as fontes dos contornos e vêm logo depois deles, ainda
    // abaixo de qualquer camada de itinerário; erro aqui não afeta os contornos.
    if (camadasDeLimites) {
      try {
        camadasDeNomes = criarCamadasDeNomes({ mapa, config });
      } catch (erro) {
        console.error('Falha ao criar as camadas de nomes:', erro);
      }
      // O destaque entra logo depois dos nomes, abaixo deles e acima dos
      // contornos; erro aqui não afeta os contornos nem os nomes.
      try {
        camadasDeDestaque = criarCamadasDeDestaque({ mapa, config });
      } catch (erro) {
        console.error('Falha ao criar o destaque:', erro);
      }
    }
  });
  const detectarFalhaDeTiles = criarDetectorDeFalhaDeTiles(config.bases);
  mapa.on('error', (evento) => {
    // Com ouvinte registrado o MapLibre deixa de registrar o erro sozinho.
    console.error('Erro do mapa:', evento.sourceId, evento.error);
    const nomeDaBase = detectarFalhaDeTiles(evento);
    if (nomeDaBase !== null) {
      mensagens.exibir(textos.falhaDosTiles(nomeDaBase));
    }
  });
} catch (erro) {
  if (!(erro instanceof maplibregl.GPUInitializationError)) {
    throw erro;
  }
  console.error('Falha ao criar o mapa (WebGL):', erro);
  mensagens.exibir(textos.webglIndisponivel);
}

if (mapa) {
  let baseAtiva = config.baseInicial;
  let limitesFalharam = false;
  let avisouDosLimites = false;
  const avisarDaFalhaDosLimites = () => {
    const avisar = deveAvisarDaFalhaDosLimites({
      falhou: limitesFalharam,
      idBaseAtiva: baseAtiva,
      idBaseDosLimites: config.limites.baseVisivel,
      jaAvisou: avisouDosLimites,
    });
    if (avisar) {
      avisouDosLimites = true;
      mensagens.exibir(textos.falhaDosLimites);
    }
  };
  let gestoDeDestaque = null;
  const dadosDosLimites = {};
  // Criado depois do popup e do editor, para escrever o cursor por último
  // (design da change duplo-clique-nos-limites, decisão 6).
  const criarOGestoDeDestaque = ({ itinerarioLigadoSob, editorAtivo }) => {
    if (!camadasDeDestaque) return;
    gestoDeDestaque = criarGestoDeDestaque({
      mapa,
      config,
      destaque: camadasDeDestaque,
      caixaLateral: document.getElementById('caixa-lateral'),
      itinerarioLigadoSob,
      editorAtivo,
    });
    gestoDeDestaque.aplicarBase(baseAtiva);
    for (const [arquivo, geojson] of Object.entries(dadosDosLimites)) {
      gestoDeDestaque.entregarDados(arquivo, geojson);
    }
  };
  let glifosFalharam = false;
  let avisouDosGlifos = false;
  const avisarDaFalhaDosGlifos = () => {
    const avisar = deveAvisarDaFalhaDosLimites({
      falhou: glifosFalharam,
      idBaseAtiva: baseAtiva,
      idBaseDosLimites: config.limites.baseVisivel,
      jaAvisou: avisouDosGlifos,
    });
    if (avisar) {
      avisouDosGlifos = true;
      mensagens.exibir(textos.falhaDosGlifos);
    }
  };
  // A biblioteca não sinaliza a falha dos glifos; por isso a verificação própria.
  const verificarOsGlifos = async () => {
    await mapaPronto;
    if (!camadasDeNomes) return;
    const { nomes } = config.limites;
    const { falha } = await verificarGlifos({
      caminhoGlifos: nomes.caminhoGlifos,
      fonte: nomes.fonte,
      faixa: nomes.faixaVerificada,
      buscar: (endereco) => fetch(endereco),
    });
    if (falha) {
      glifosFalharam = true;
      console.error('Falha dos glifos:', falha.causa);
      avisarDaFalhaDosGlifos();
    }
  };
  // Não bloqueia nada: roda quando o mapa está pronto e ninguém a espera.
  const carregarOsLimites = async () => {
    await mapaPronto;
    if (!camadasDeLimites) return;
    const resultado = await carregarLimites({
      caminhoMunicipios: config.limites.caminhoMunicipios,
      caminhoBairros: config.limites.caminhoBairros,
      buscar: (caminho) => fetch(caminho),
    });
    for (const arquivo of ['municipios', 'bairros']) {
      const { geojson, falha } = resultado[arquivo];
      if (falha) {
        limitesFalharam = true;
        console.error(`Falha dos limites (${arquivo}):`, falha.causa);
      } else {
        camadasDeLimites.entregarDados(arquivo, geojson);
        // O gesto só nasce depois dos itinerários; guarda o que chegou antes.
        dadosDosLimites[arquivo] = geojson;
        gestoDeDestaque?.entregarDados(arquivo, geojson);
      }
    }
    avisarDaFalhaDosLimites();
  };

  criarSeletorBase({
    container: document.getElementById('seletor-base'),
    bases: config.bases,
    idInicial: config.baseInicial,
    aoEscolher: (idBase) => {
      ativarBase(mapa, config, idBase);
      baseAtiva = idBase;
      camadasDeLimites?.aplicarBase(idBase);
      camadasDeNomes?.aplicarBase(idBase);
      gestoDeDestaque?.aplicarBase(idBase);
      camadasDeDestaque?.aplicarBase(idBase);
      avisarDaFalhaDosLimites();
      avisarDaFalhaDosGlifos();
    },
  });

  indicador.mostrar();
  const dados = await carregarDados({
    urlGeojson: config.dados.urlGeojson,
    urlManifesto: config.dados.urlManifesto,
  });
  indicador.esconder();
  // Depois dos itinerários, haja ou não falha neles (design, decisão 8).
  carregarOsLimites().catch((erro) => console.error('Erro ao carregar os limites:', erro));
  verificarOsGlifos().catch((erro) => console.error('Erro ao verificar os glifos:', erro));
  // Depois da atribuição, adicionada em criarMapa, para ficar acima dela.
  mapa.addControl(
    criarBlocoDasDatas({
      manifesto: dados.manifesto,
      datasIndisponiveis: dados.datasIndisponiveis,
      textos,
      config,
    }),
    'bottom-right',
  );
  if (dados.falhas.manifesto) {
    mensagens.exibir(textos.falhaDoManifesto);
  }
  if (dados.falhas.geojson) {
    mensagens.exibir(textos.falhaDoGeojson);
    // Botões presentes e sem efeito: a seleção sem features não faz nada.
    const selecaoVazia = criarSelecao([]);
    criarBotoesDeSelecao({
      container: document.getElementById('caixa-lateral'),
      textos,
      selecao: selecaoVazia,
    });
    criarCaixaTodasAsLinhas({
      container: document.getElementById('caixa-lateral'),
      textos,
      selecao: selecaoVazia,
    });
    // Sem itinerários, nenhum está ligado e nenhum editor existe.
    await mapaPronto;
    criarOGestoDeDestaque({ itinerarioLigadoSob: () => false, editorAtivo: () => false });
  } else {
    const features = anexarCores(dados.geojson.features);
    let camadas = null;
    let arvore = null;
    const enquadramento = criarEnquadramento({
      mapa,
      caixaLateral: document.getElementById('caixa-lateral'),
      config,
    });
    // Nulas até as buscas existirem; nula conta como inativa.
    let circulo = null;
    let poligono = null;
    let duasRegioes = null;
    const selecao = criarSelecao(features, {
      aoMudar() {
        camadas?.atualizar(selecao.chavesLigadas());
        arvore?.sincronizar();
      },
    });
    arvore = criarArvore({
      container: document.getElementById('caixa-lateral'),
      hierarquia: montarHierarquia(features, { rotuloSemGrupo: textos.semGrupo }),
      textos,
      selecao,
      aoEnquadrar: () => {
        // Nulas contam 0; as buscas não são assumidas exclusivas.
        const larguraDaCaixaFixa = Math.max(
          circulo?.larguraDaCaixaFixa() ?? 0,
          poligono?.larguraDaCaixaFixa() ?? 0,
          duasRegioes?.larguraDaCaixaFixa() ?? 0,
        );
        enquadramento.enquadrar(featuresLigadas(features, selecao.chavesLigadas()), larguraDaCaixaFixa);
      },
    });
    // A árvore não espera os tiles; as camadas entram quando o estilo carrega e
    // já refletem o que o técnico ligou até lá.
    await mapaPronto;
    camadas = criarCamadasDeItinerario({ mapa, features, config });
    camadas.atualizar(selecao.chavesLigadas());
    const editor = criarEditorDePoligono({ maplibregl, mapa, config });
    // Duas instâncias para a busca em duas regiões: A cede o cursor a B.
    const editorA = criarEditorDePoligono({
      maplibregl,
      mapa,
      config,
      idBase: 'duas-regioes-a',
      cursorCedido: () => editorB.ativo(),
    });
    const editorB = criarEditorDePoligono({
      maplibregl,
      mapa,
      config,
      idBase: 'duas-regioes-b',
      cor: config.itinerariosEmDuasRegioes.poligonoB.cor,
    });
    criarPopupDasFeatures({
      maplibregl,
      mapa,
      selecao,
      textos,
      config,
      cursorCedidoA: () => editor.ativo() || editorA.ativo() || editorB.ativo(),
      chaveEmDestaque: () => duasRegioes?.chaveDestacada() ?? null,
    });
    criarOGestoDeDestaque({
      itinerarioLigadoSob(ponto) {
        const margem = config.popup.toleranciaDoCliquePx;
        const renderizadas = mapa.queryRenderedFeatures([
          [ponto.x - margem, ponto.y - margem],
          [ponto.x + margem, ponto.y + margem],
        ]);
        return featuresLigadasSobOClique(renderizadas, selecao).length > 0;
      },
      editorAtivo: () => editor.ativo() || editorA.ativo() || editorB.ativo(),
    });
    const botoesDeBusca = document.createElement('div');
    botoesDeBusca.className = 'botoes-de-busca';
    document.body.append(botoesDeBusca);
    const caixaLateral = document.getElementById('caixa-lateral');
    circulo = criarBuscaPorArea({
      maplibregl,
      mapa,
      features,
      config,
      textos,
      caixaLateral,
      container: botoesDeBusca,
      aoAtivar: () => {
        poligono?.desativar();
        duasRegioes?.desativar();
      },
    });
    poligono = criarBuscaPorPoligono({
      mapa,
      features,
      config,
      textos,
      caixaLateral,
      editor,
      container: botoesDeBusca,
      aoAtivar: () => {
        circulo.desativar();
        duasRegioes?.desativar();
      },
    });
    duasRegioes = criarBuscaEmDuasRegioes({
      mapa,
      features,
      config,
      textos,
      caixaLateral,
      editorA,
      editorB,
      selecao,
      container: botoesDeBusca,
      aoAtivar: () => {
        circulo.desativar();
        poligono.desativar();
      },
    });
  }
}
