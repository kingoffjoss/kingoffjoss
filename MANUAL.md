# Como publicar o manual de Reinos de Âmbar

O botão Manual do jogador aparece na abertura e na pausa. Ele abre o leitor sem sair da partida. Os controles ficam no próprio leitor.

## A cada atualização

1. Atualize em `manual-ambar.json` os trechos e as tabelas afetados. Cada capítulo contém uma seção, um título, uma introdução e uma lista de blocos. Use P para parágrafo, N para nota e T para tabela. Números identificam imagens JPEG no mapa `imagens`. As larguras de uma tabela somam 506 pontos.
2. No lançamento, informe o novo arquivo de jogo em `versao.json` e substitua `novidades` pela lista pública de pares de título e descrição. Inclua requisitos, comandos, valores e diferenças entre jogo individual e em grupo. Revise capturas, nomes e conteúdo para que só haja informações públicas.
3. Mantenha o leitor e seus dois botões no novo arquivo do jogo. Preserve o desvio do controle para `manualPad345` antes da navegação genérica. Publique as mudanças na origem e na branch do Pages, com o arquivo de versão por último. Confira se a busca encontra os novos termos.
4. A seção Novidades e o download em PDF usam os mesmos dados. O leitor consulta os dados ao abrir pela primeira vez em cada sessão. O gerador `manual-pdf.mjs` também é executado pelo fluxo Atualizar o manual do jogador nas branches de publicação. O fluxo confere índice, margens e número de páginas e só altera o PDF quando há diferença. A execução manual pode ser repetida após uma correção.
5. Se uma página ultrapassar a área de leitura, divida o capítulo. Ao aumentar o número de capítulos, revise a altura das linhas no sumário. Confira novamente o endereço público após a publicação.

Os arquivos de dados e o gerador acompanham o HTML do jogo. O link permanente é `jogar.html`. A ação de PDF no leitor gera uma cópia na hora, inclusive enquanto a versão estática passa pela publicação. Não altere apenas o PDF estático, pois o próximo lançamento poderá substituí-lo.
