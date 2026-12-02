# Lettercases

Cada letra tem uma página estática `letter-<letra>.html`. As páginas compartilham `shared/lettercase-runtime.js` e `shared/lettercase.css`; o conteúdo e os caminhos dos recursos estão no catálogo `data/lettercase-data.js`, indexado pela letra maiúscula.

Para acrescentar ou completar uma letra:

1. Adicione a entrada correspondente ao catálogo, com palavras e caminhos explícitos para imagens e áudios existentes.
2. Deixe recursos ainda não produzidos como `null`; o jogo usa narração do dispositivo quando não há áudio gravado.
3. Crie ou ajuste a página HTML da letra com `data-letter` correspondente.
4. Verifique os caminhos relativos a partir da página e teste os desafios, o traçado e os balões.

As imagens comuns ficam em `../../assets/Icons/webp/`, os áudios de palavras em `../../assets/audios/icons/` e os áudios específicos de Lettercases em `../../assets/audios/lettercases/<letra>/`. Não adicione referências a assets de outros repositórios: a estrutura deve continuar copiável e autocontida.
