# Ateliê de criaturas da V29.20

Cada montaria tem um arquivo em [montarias](montarias) e cada companheiro tem um arquivo em [pets](pets). Os dois lobos, por exemplo, usam arquivos diferentes e têm corpos, cores e movimentos próprios.

## Como editar

1. Mude o arquivo da criatura desejada. Preserve o nome da função. Os modelos são executados no contexto do renderizador 3D do jogo.
2. Na raiz do projeto, rode `node arte2920/montar.cjs` para incorporar o código ao arquivo jogável. Ele continua usando `reinos295.html` como base.
3. Confira com `node arte2920/montar.cjs --check`. Sirva a pasta via HTTP e abra `reinos2920.html`.
4. Abra **Menu → Galeria**. Selecione o modelo e teste parado, andando, correndo e atacando. Confira as montarias com e sem cavaleiro.

## Parâmetros

- `t` é o tempo da cena em segundos.
- `p` é a fase do movimento em radianos e `m` é a intensidade de 0 a 1.
- `hit` controla a animação do ataque de 0 a 1.
- `a` contém os dados do cavaleiro nas montarias.

Y aponta para cima e a frente é o eixo Z negativo. Cada `push` deve terminar com um `pop`. As funções para primitivas, articulações e efeitos ficam no jogo. O arquivo publicado inclui os modelos para evitar 21 requisições extras no navegador.
