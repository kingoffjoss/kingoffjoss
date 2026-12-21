# Contas online de Reinos de Âmbar

O responsável pelo jogo faz a configuração abaixo uma vez. Cada jogador cadastra o próprio e-mail dentro do jogo.

## Ativar o Firebase

1. Abra o [projeto Reinosdeambar no console](https://console.firebase.google.com/project/reinosdeambar-e0a51/overview) com uma conta administradora.
2. Na visão geral, escolha **Adicionar app** e o ícone **Web** `</>`. Registre o app. O jogo continua no GitHub Pages. Guarde o bloco público `firebaseConfig` mostrado na configuração do SDK. [Instruções do Firebase](https://firebase.google.com/docs/web/setup).
3. Em [Authentication → Método de login](https://console.firebase.google.com/project/reinosdeambar-e0a51/authentication/providers), habilite **E-mail/senha**. Em **Configurações → Domínios autorizados**, inclua `kingoffjoss.github.io`. [Documentação sobre login por senha](https://firebase.google.com/docs/auth/web/password-auth).
4. Em [Cloud Firestore](https://console.firebase.google.com/project/reinosdeambar-e0a51/firestore) → **Criar banco de dados**, use o banco padrão `(default)`, edição Standard e modo de produção. Escolha a região de armazenamento de acordo com os jogadores.
5. Abra **Firestore → Regras**. Para o projeto novo, cole todo o conteúdo de [firestore.rules](./firestore.rules) e clique em **Publicar**. Preserve regras de outros aplicativos caso o banco já seja usado. [Documentação de regras](https://firebase.google.com/docs/firestore/security/get-started).
6. Para concluir a ligação com o jogo, envie ao desenvolvedor apenas os três campos públicos do app Web, `projectId`, `apiKey` e `appId`. Esses campos ficam em [Configurações do projeto → Geral](https://console.firebase.google.com/project/reinosdeambar-e0a51/settings/general) → **Seus aplicativos → Web → Configuração**. Mantenha senhas, tokens, arquivos de conta de serviço e chaves privadas fora do repositório e da conversa. [Sobre a chave pública do SDK](https://firebase.google.com/docs/projects/api-keys).

A publicação usa esses três campos em `firebase-public.json` na raiz do projeto e do GitHub Pages. Até essa etapa, o jogo mantém a opção de conta local.

## Vincular um personagem existente

1. No navegador original, conserve o progresso local e exporte uma cópia antes de migrar.
2. Abra [o jogo](https://kingoffjoss.github.io/kingoffjoss/jogar.html). Em **Conta online → Criar conta**, informe o e-mail e uma senha exclusiva. Confirme o e-mail recebido.
3. Volte a **Entrar**. No primeiro acesso, escolha copiar a conta local do mesmo e-mail e informe a senha antiga, ou copie o progresso de convidado. A cópia local é mantida. Uma conta online com progresso recusa uma segunda importação automática.
4. Abra o personagem em **Meus personagens** e espere a confirmação de salvamento. Em outro navegador, escolha **Entrar sem copiar** com o mesmo e-mail. Para evitar conflitos, use uma única sessão de jogo por vez.

## Dados e limites

O e-mail é gerenciado pelo Firebase Authentication. Cada conta tem um documento privado em `amberPlayers/{uid}` com o progresso compactado, revisão e horário do servidor. O limite definido pelo jogo é de 900.000 bytes compactados por conta. O administrador deve acompanhar as cotas do projeto. As regras impedem um jogador de ler ou gravar o documento de outro jogador e de listar as contas.

Em caso de conflito de versões, exporte a partida atual antes de sair. A versão do servidor é preservada. Se a conexão cair, aguarde a sincronização ou exporte uma cópia antes de fechar.
