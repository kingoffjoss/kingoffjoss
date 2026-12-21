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

## Entrar com Google e vincular Kingoffjoss

1. Ative o provedor Google em **Authentication → Método de login**, caso ainda esteja desativado. Confira os [requisitos do Firebase para o login Google](https://firebase.google.com/docs/auth/web/google-signin).
2. No aparelho e perfil do navegador com o progresso original, salve a partida e exporte uma cópia. Abra [o jogo](https://kingoffjoss.github.io/kingoffjoss/jogar.html) e escolha **Entrar ou criar conta → Online → Entrar com Google**. Autorize a janela do Google e escolha a conta desejada. O login identifica a conta, sem copiar automaticamente dados locais.
3. Em **Meus personagens**, escolha **Vincular Kingoffjoss** ou **Kingoffjoss · Vínculo e histórico**. Essa opção aparece ao detectar a partida, um perfil local do mesmo e-mail ou o personagem na nuvem.
4. Confira o destino. Para uma partida de convidado, escolha **Usar cópia deste navegador**. Para uma conta local com o mesmo e-mail, digite a senha antiga do jogo e escolha **Consultar conta local**. Nunca digite a senha do Google no jogo.
5. Compare os dados e confirme em **Vincular Kingoffjoss**. Aguarde a confirmação do servidor. A cópia de origem continua salva neste aparelho. As demais campanhas ficam inalteradas.
6. Em outro navegador, entre pelo Google na mesma conta e abra o personagem em **Meus personagens**. Se trocar a versão ativa, a anterior estará no histórico e poderá ser restaurada. Cada versão ocupa parte do limite do save.
7. Se o personagem estiver ausente, confirme o perfil original do navegador e o e-mail selecionado antes de começar uma nova partida. Se um dispositivo tiver gravado enquanto você comparava as versões, entre de novo antes de repetir a operação.

## Migrar a conta inteira por e-mail e senha

1. No navegador original, conserve o progresso local e exporte uma cópia antes de migrar.
2. Abra [o jogo](https://kingoffjoss.github.io/kingoffjoss/jogar.html). Em **Conta online → Criar conta**, informe o e-mail e uma senha exclusiva. Confirme o e-mail recebido.
3. Volte a **Entrar**. No primeiro acesso, escolha copiar a conta local do mesmo e-mail e informe a senha antiga, ou copie o progresso de convidado. A cópia local é mantida. Uma conta online com progresso recusa uma segunda importação automática.
4. Abra o personagem em **Meus personagens** e espere a confirmação de salvamento. Em outro navegador, escolha **Entrar sem copiar** com o mesmo e-mail. Para evitar conflitos, use uma única sessão de jogo por vez.

## Dados e limites

O e-mail é gerenciado pelo Firebase Authentication. Cada conta tem um documento privado em `amberPlayers/{uid}` com o progresso compactado, revisão e horário do servidor. O limite definido pelo jogo é de 900.000 bytes compactados por conta. O administrador deve acompanhar as cotas do projeto. As regras impedem um jogador de ler ou gravar o documento de outro jogador e de listar as contas.

Em caso de conflito de versões, exporte a partida atual antes de sair. A versão do servidor é preservada. Se a conexão cair, aguarde a sincronização ou exporte uma cópia antes de fechar.
