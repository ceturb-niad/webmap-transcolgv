# Visualizador web de itinerários do Transcol GV (versão beta de teste)

Acesso: https://ceturb-niad.github.io/webmap-transcolgv/

## Sobre esta versão

Esta é uma versão beta de teste, criada para realizar testes de usabilidade. Foi feita com uma pilha simples, em HTML, CSS e JavaScript, sem uso de framework, e sem preocupação com estilo visual. Pode mudar ou ser descontinuada sem aviso.

A aplicação foi desenvolvida para visualizar os itinerários das linhas do Transcol GV, como possível substituta do Google Earth nessa tarefa. Além da visualização, foram implementadas funcionalidades de análise espacial, como a busca de itinerários por área.

## Autoria e colaboração

A iniciativa é do NIAD (Núcleo de Inteligência e Análise de Dados), com a valiosa colaboração técnica do SEGEO (Setor de Geoinformações) e do SEPLA (Setor de Planejamento), da GEPLA (Gerência de Planejamento).

## Uso em celular

Esta versão não é para uso em celular nem em telas pequenas. Use em computador.

## Recursos disponíveis

- Mapa com os itinerários das linhas do Transcol GV, com alternância entre mapas de base.
- Árvore lateral que organiza as linhas por grupo, com caixas de seleção para ligar e desligar itinerários.
- Busca de linhas por texto.
- Cores para distinguir os itinerários selecionados e setas que indicam o sentido.
- Janela com informações do itinerário ao clicar nele, incluindo a extensão.
- Datas na tela com a atualização dos dados.
- Limites de bairros e de municípios no mapa, com nomes, e destaque de uma área por duplo clique.
- Análise espacial: busca de itinerários por área, por círculo com raio ajustável ou por polígono desenhado e editado no mapa, inclusive em duas regiões ao mesmo tempo.
- Botão para enquadrar o mapa na seleção e controle de zoom.

## Origem dos dados

Os itinerários vêm de um arquivo KML publicado no GitHub Pages e são convertidos em GeoJSON de forma automática, por um fluxo do GitHub Actions, em um repositório de dados próprio e público: https://github.com/ceturb-niad/transcol-itinerarios-dados

A conversão roda por agenda, em duas execuções por dia, e pode haver atraso entre a edição do KML e a mudança no mapa. A página baixa o arquivo de itinerários inteiro e faz os filtros no próprio navegador. As datas exibidas indicam quando os dados mudaram pela última vez e quando foram verificados.

Limites de bairros e de municípios: GEOBASES.

Mapas de base: OpenStreetMap (OSM) e Esri.

## Bibliotecas

O mapa usa a biblioteca MapLibre GL JS, e os rótulos usam a fonte Noto Sans. Ambas estão incluídas neste repositório, com os respectivos arquivos de licença.
