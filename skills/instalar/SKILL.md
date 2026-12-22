---
name: instalar
description: Instala o estúdio de vídeo neste computador (Remotion, ffmpeg, Whisper para legendas, limpeza de voz, painel) e deixa tudo pronto para editar. Use na primeira vez, ou quando a pessoa disser "instalar o estúdio", "configurar o estúdio" ou algo deu errado na instalação.
---

# Instalar o estúdio

Fale em português do Brasil, simples, sem termos técnicos. Nunca use travessão. Diga em uma linha o que está fazendo a cada etapa: a instalação leva de 10 a 30 minutos, e a pessoa precisa saber que está andando.

## Onde fica

- O estúdio fica numa pasta só: `EstudioDeVideo` dentro da pasta do usuário (Windows: `%USERPROFILE%\EstudioDeVideo`; Mac: `~/EstudioDeVideo`). Se a pessoa pedir outro lugar, use o que ela pedir, sem espaços no caminho.
- O estúdio novo (o `<modelo>` dos passos abaixo) vem do servidor da Novu, com a chave de licença da pessoa. A pasta da skill aparece como "Base directory for this skill" quando ela carrega.
  - Se existir a pasta `<pasta da skill>/../../modelo` (versão de desenvolvimento), ela é o `<modelo>`: não precisa baixar.
  - Senão (depois do passo 1, porque precisa do Node), peça a chave que a pessoa recebeu por e-mail na compra (começa com `NOVU-`) e rode `node "<pasta da skill>/../../scripts/baixar-estudio.mjs" --chave <CHAVE>`. Ele responde uma linha com `pasta`: essa pasta é o `<modelo>`. Se responder `ok: false`, mostre o `erro` para a pessoa (chave digitada errada, cancelada ou sem internet) e pare.

## Passo a passo

1. **Conferir o computador.**
   - Node.js 18 ou mais novo: `node --version`. Se faltar, peça permissão e instale:
     - Windows: `winget install -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements` (diga que isso aceita o termo de licença do Node). Depois do winget, o terminal pode não achar o `node` até abrir de novo: use o caminho `C:\Program Files\nodejs\node.exe` e `npm.cmd` nesse caso.
     - Mac: se tiver Homebrew, `brew install node`; senão, mande baixar o instalador LTS em nodejs.org e espere a pessoa avisar.
   - Espaço em disco: precisa de uns 5 GB livres. Se tiver menos, avise antes de seguir.
   - Mac: o Whisper é compilado na instalação e precisa das ferramentas da Apple (`xcode-select --install`). Confira com `xcode-select -p`; se faltar, peça para a pessoa instalar e esperar terminar.
2. **Criar a pasta.** Se `EstudioDeVideo` já existe e tem `package.json`, não apague nada: é uma reinstalação. Rode a skill `atualizar` (ela traz o código novo sem mexer nos dados) e siga do passo 3. Senão, copie todo o conteúdo de `<modelo>` para lá (inclusive as pastas escondidas `.claude` e `.gitignore`).
3. **Instalar as peças.** Dentro da pasta: `npm install` (baixa Remotion, ffmpeg e o resto; pode levar alguns minutos). Depois `npm run preparar` (baixa o Whisper e o modelo de legendas, perto de 1,6 GB, o modelo de limpeza de voz, gera os efeitos sonoros e baixa a voz de narração para anúncios, perto de 330 MB). Rode os dois em segundo plano se demorarem, e avise o andamento.
   - Computador fraco ou internet lenta: `npm run preparar -- --modelo small` (legenda um pouco pior, baixa bem menos).
4. **Conferir.** `npm run verificar`. Tudo precisa sair OK, menos "Marca configurada" e "Licença" (vêm nos próximos passos). Se algo falhar, leia o erro, corrija e rode de novo. Não diga que está pronto sem ver o OK.
5. **Licença.** Com a mesma chave (peça agora se ainda não pediu), rode `npm run licenca -- ativar <CHAVE>`. Sem chave, o estúdio edita mas não exporta: siga a instalação e avise que dá para ativar depois, pelo aviso no topo do painel. Se der "já está ativada em N computadores", explique que ela pode liberar a vaga no computador antigo com `npm run licenca -- sair` ou falar com quem vendeu.
6. **Marca e clientes.** Siga a skill `marca` deste plugin para configurar a marca do estúdio (nome, cores, logo, fontes). Se a pessoa edita para clientes, cadastre pelo menos uma com a skill `cliente`.
7. **Painel e Claude.** Abra o painel no navegador do app do Claude: se a ferramenta `preview_start` existir, crie ou confira `.claude/launch.json` na pasta do estúdio (configuração `painel`) e abra com ela. Sem ela, rode `npm run painel` em segundo plano e mande abrir http://localhost:3300. Peça para a pessoa clicar em **Conectar com o Claude** no topo do painel (se aparecer **Instalar o Claude**, clicar nele primeiro): abre o navegador com a conta dela, ela autoriza e pronto. A partir daí, as alterações que as clientes pedirem pelo link são feitas sozinhas pelo Claude dela (a skill `painel` explica).
8. **Atalho na área de trabalho.** Rode `npm run atalho`. Ele cria o ícone **Novu Studio** na área de trabalho (e no menu Iniciar no Windows). Clicando duas vezes nele, o painel abre numa janela própria, sem precisar abrir o Claude antes.
9. **Teste final.** Peça um vídeo curto da pessoa falando (30 a 60 segundos), coloque em `entrada/` e siga a skill `editar`. Quando a versão aparecer no painel, a instalação terminou.

## No fim

Se o `<modelo>` foi baixado, apague essa pasta temporária.


Diga em poucas linhas: onde ficou o estúdio, que o painel abre pelo ícone **Novu Studio** da área de trabalho, que o Claude dela está conectado para fazer os pedidos sozinho, e que daqui em diante é só colocar vídeos em `entrada/` e pedir "edita os vídeos da pasta". Lembre que, para o Claude seguir as regras do estúdio sempre, o melhor é abrir as próximas conversas com a pasta `EstudioDeVideo` selecionada.
