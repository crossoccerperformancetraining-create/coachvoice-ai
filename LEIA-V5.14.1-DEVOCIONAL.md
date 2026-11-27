# CoachVoice AI V5.14.1 — Correção visual do devocional

Base: V5.14.0. Alteração localizada no módulo Além dos 90 Minutos.

- Cabeçalho azul-marinho e dourado, ícones verdes, títulos e textos de leitura maiores.
- Sete seções, na ordem do modelo de referência, visíveis por padrão.
- Modo por etapas opcional, com anterior/próxima e áudio por seção ou completo.
- Mantém calendário, histórico, favoritos, anotações, compartilhamento, mentor e importação da obra fixa.
- Mantém as chaves de armazenamento local existentes. Não limpe os dados do navegador.
- Atualização de versão de cache e dos parâmetros de CSS/JS para evitar recursos antigos.

## Publicação

Se seu GitHub já está na V5.14.0, envie os arquivos do ZIP de correção incremental, mantendo os caminhos relativos e substituindo os arquivos de mesmo nome. Se usar o pacote completo, confira antes se não há alterações posteriores no seu repositório. Mantenha as configurações da Vercel e as variáveis privadas.

## Validação

Suíte npm test aprovada após ajustar a expectativa de versão de cache; teste de interface com DOM simulado confirmou sete seções visíveis, navegação opcional e envio dos textos corretos ao leitor de voz. O navegador de teste bloqueou o acesso HTTP local; não houve homologação visual no navegador nem teste físico do áudio. Publicação no GitHub/Vercel não realizada por este pacote.
