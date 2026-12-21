# Contas online de Reinos de Âmbar

O app Web **Reinos de Âmbar** já está registrado. O jogo carrega os módulos Web do Firebase diretamente no navegador. Para jogar, use o [link permanente](https://kingoffjoss.github.io/kingoffjoss/jogar.html).

## Configuração no console pelo administrador

1. Abra [Authentication](https://console.firebase.google.com/u/1/project/reinosdeambar-e0a51/authentication/providers) no projeto `reinosdeambar-e0a51`. Clique em **Começar** se solicitado. Em **Método de login**, escolha **E-mail/senha**, ative a primeira opção e salve. [Documentação do Firebase](https://firebase.google.com/docs/auth/web/password-auth).
2. Em **Authentication → Configurações → Domínios autorizados**, acrescente `kingoffjoss.github.io` se estiver ausente.
3. Abra [Cloud Firestore](https://console.firebase.google.com/u/1/project/reinosdeambar-e0a51/firestore). Crie o banco **(default)** na edição **Standard**, em **modo de produção**. Escolha a região com atenção. [Criar o banco](https://firebase.google.com/docs/firestore/quickstart).
4. Copie o conteúdo completo de [firestore.rules](./firestore.rules) pelo botão de copiar do GitHub. No banco novo, abra **Regras**, substitua o texto inicial e clique em **Publicar**. Se o banco já tiver dados de outros apps, preserve as regras deles. [Publicar regras](https://firebase.google.com/docs/firestore/security/get-started).
5. Recarregue o jogo, abra **Entrar ou criar conta** e escolha **Online**. Use uma conta de teste com e-mail ao qual tenha acesso. Confirme a mensagem, crie um personagem e aguarde o aviso **Progresso online salvo**. Verifique se ele aparece ao entrar em outro navegador.

O arquivo público `firebase-public.json` fornece `projectId`, `appId` e `apiKey` do SDK Web. Nunca publique senhas, tokens de acesso ou chaves de conta de serviço. [Configuração pública do Firebase](https://firebase.google.com/docs/projects/api-keys).

O jogo verifica a disponibilidade do serviço de contas e se uma consulta sem login a um documento de teste é recusada. Essa consulta não confirma se as regras de acesso entre contas estão corretas. O teste completo de isolamento usa os emuladores do Firebase com as regras deste repositório.

## Vincular um personagem existente

1. No navegador original, conserve o progresso local e exporte uma cópia antes de migrar.
2. Abra [o jogo](https://kingoffjoss.github.io/kingoffjoss/jogar.html). Em **Conta online → Criar conta**, informe o e-mail e uma senha exclusiva. Confirme o e-mail recebido.
3. Volte a **Entrar**. No primeiro acesso, escolha copiar a conta local do mesmo e-mail e informe a senha antiga, ou copie o progresso de convidado. A cópia local é mantida. Uma conta online com progresso recusa uma segunda importação automática.
4. Abra o personagem em **Meus personagens** e espere a confirmação de salvamento. Em outro navegador, escolha **Entrar sem copiar** com o mesmo e-mail. Para evitar conflitos, use uma única sessão de jogo por vez.

## Dados e limites

O e-mail é gerenciado pelo Firebase Authentication. Cada conta tem um documento privado em `amberPlayers/{uid}` com o progresso compactado, revisão e horário do servidor. O limite definido pelo jogo é de 900.000 bytes compactados por conta. O administrador deve acompanhar as cotas do projeto. As regras impedem um jogador de ler ou gravar o documento de outro jogador e de listar as contas.

Em caso de conflito de versões, exporte a partida atual antes de sair. A versão do servidor é preservada. Se a conexão cair, aguarde a sincronização ou exporte uma cópia antes de fechar.
