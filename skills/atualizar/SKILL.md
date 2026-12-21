---
name: atualizar
description: Atualiza o estúdio de vídeo já instalado para a versão nova do plugin, sem mexer em projetos, clientes, marca, vídeos, aprovações nem licença. Use quando a pessoa disser "atualiza o estúdio", "saiu versão nova", "atualizei o plugin" ou quando o painel avisar que tem versão nova.
---

# Atualizar o estúdio

Fale em português do Brasil, simples, sem termos técnicos. Nunca use travessão.

O estúdio da pessoa fica em `EstudioDeVideo` na pasta do usuário (ou a pasta com `src/marca.json`). O estúdio novo (o `<modelo>` dos passos abaixo) vem do servidor da Novu:
- Se existir a pasta `<pasta da skill>/../../modelo` (versão de desenvolvimento), ela é o `<modelo>`.
- Senão, rode `node "<pasta da skill>/../../scripts/baixar-estudio.mjs" --estudio "<estudio>"` (usa a chave já ativada no estúdio; se ele disser que não achou, peça a chave à pessoa e use `--chave <CHAVE>`). Ele responde uma linha com `pasta`: essa pasta é o `<modelo>`. Se responder `ok: false`, mostre o `erro` e pare.

## Passo a passo

1. **Ver o que muda, sem mexer.** `node "<modelo>/scripts/atualizar.mjs" "<estudio>" --simular`. Se disser "Já estava atualizado", avise e pare.
2. **Fechar o painel**, se estiver aberto (pare o servidor do painel ou o preview). Não atualize com uma exportação ou um pedido em andamento: espere terminar.
3. **Atualizar.** `node "<modelo>/scripts/atualizar.mjs" "<estudio>"`. Ele copia os arquivos de código novos, guarda os antigos em `.atualizacao/` e nunca toca em `src/projetos`, `src/marca.json`, `clientes/`, `public/`, `entrada/`, `out/`, `painel/dados` e `.licenca.json`.
4. **Arquivos MANTIDOS** (mudados no estúdio da pessoa, normalmente um efeito novo que o Claude criou): para cada um, compare o arquivo do estúdio com o `.novo` ao lado. Leve para o `.novo` as mudanças que a pessoa tinha feito, grave o resultado no lugar do arquivo original e apague o `.novo`. Se não der para juntar com segurança, deixe o arquivo dela, apague o `.novo` e avise o que ficou de fora.
5. **Se ele pedir**, rode `npm install` na pasta do estúdio. Depois `npm run preparar` (só baixa o que faltar) e `npm run checar`.
6. **Conferir.** `npm run verificar`: a primeira linha mostra a versão nova. Tudo precisa sair OK, menos "Marca configurada" se ainda não tiver marca. Se "Licença" aparecer em FALTA, siga a seção Licença da skill `painel`.
7. **Atalho.** Rode `npm run atalho` (cria ou atualiza o ícone **Novu Studio** da área de trabalho; não tem problema rodar de novo).
8. **Abrir o painel de novo** (skill `painel`). O número da versão aparece na conferência do estúdio (ícone de engrenagem do painel).

## No fim

Se o `<modelo>` foi baixado, apague essa pasta temporária.


Diga em duas ou três linhas: de qual versão para qual foi, o que mudou de importante para a pessoa (veja o README do plugin) e que os vídeos, clientes e aprovações dela continuam iguais. Se algo deu errado, os arquivos antigos estão em `.atualizacao/` dentro do estúdio: volte-os para o lugar e avise.
