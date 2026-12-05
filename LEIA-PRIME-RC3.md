# CoachVoice PRIME RC3 — v5.17.0 · Podcast & Coaching TV

Base: PRIME RC2 v5.16.0. Nenhum módulo foi excluído. Os arquivos do motor de áudio RC1/RC2 permanecem idênticos; a validação de voz real continua pendente.

## Acesso e funções
- Novo atalho Podcasts e entrevistas no dashboard compacto e na aba Notícias, mantendo o Café com Futebol do RC2.
- Catálogo inicial de oito canais: Footure, The Coaches' Voice (inglês), Coaches' Voice en español, Entendendo o Jogo, Charla Podcast, Trivela, Tática Didática e Paulistão. Sete possuem consulta por feed público do YouTube; Entendendo o Jogo é link direto ao catálogo original. Os links de podcast disponíveis apontam para plataformas originais. A consulta de vídeos ocorre ao abrir e a cada cinco minutos com a página visível (cache de cinco minutos por canal), ou manualmente, respeitando disponibilidade dos feeds.
- Listas recentes, seguindo, salvos, categorias, busca, miniaturas originais e player oficial incorporado sob ação do usuário; link externo se o vídeo não permitir incorporação. Não baixa áudio/vídeo de terceiros nem coleta transcrições. Alguns vídeos podem ser cortes ou outros conteúdos do canal, não somente podcasts.
- Anotações locais por vídeo, favoritos, envio ao Study Coach e ao mentor mediante confirmação. O mentor recebe metadados públicos e anotações, nunca uma transcrição suposta nem uma afirmação de que assistiu ao vídeo.
- Estúdio de podcast original: dez temas de formação, foco opcional, duração estimada de 5, 10 ou 15 minutos. A IA gera roteiro original sob demanda usando /api/coach-ai; o leitor PRIME existente narra o roteiro. Não é entrevista real nem voz clonada. Duração depende da resposta e velocidade; depende de chave/cota Gemini. Roteiros salvos localmente (até 40), podem ser ouvidos, lidos, excluídos ou discutidos com o mentor.
- Os 38 interesses e a atualização do feed de notícias do RC2 foram preservados. A aba de mídia não consulta canais a cada cinco segundos.

## Instalação
Descompacte o pacote incremental se a base já for RC2. O cumulativo contém alterações desde v5.14.1. O completo contém todo o sistema. Preserve pastas api/, data/ e tests/, faça backup, compare com o repositório e use branch de teste. Não envie chaves ao GitHub. Não limpe armazenamento local. Publicação não realizada neste chat.

## Validação
`npm test` aprovado, com feeds e respostas simulados. As duas verificações históricas de menu e versão do cache foram atualizadas para reconhecer a nova rota e versão. O Chromium bloqueou a navegação local (ERR_BLOCKED_BY_ADMINISTRATOR); interface visual, feeds reais, player incorporado e áudio de IA ainda precisam ser homologados no Vercel/iPhone/iPad. A nova rota pública restringe consulta aos sete IDs de canal cadastrados; a proteção global contra abuso das APIs continua pendente. Não expor acesso adicional antes de revisar autenticação e limites.
