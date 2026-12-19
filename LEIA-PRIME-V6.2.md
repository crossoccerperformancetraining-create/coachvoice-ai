# CoachVoice PRIME V6.2 — Intelligence & Knowledge Experience

Base: V6.1.0 + correções V6.1.2 e V6.1.3, conferidas contra o commit de produção a0ef9e26e62f12146df5e51eb252c6c9201b6563. Os arquivos de transcrição, voz, mentor, conversação, leitor unificado e devocional não foram modificados. Seis funções de servidor mantidas.

## Publicação incremental (recomendada)
1. Extraia o ZIP Atualizacao_RAIZ e envie os sete arquivos à raiz do GitHub. Não envie os arquivos para a pasta api. Mantenha todos os demais arquivos existentes.
2. Extraia o ZIP Complemento_Fonte_News e envie somente prime-news.js para a pasta api do repositório, substituindo o existente. A alteração é apenas de coleta e agrupamento de notícias. Pode ser feita em branch de teste; a interface nova funciona também com a API anterior.
3. Confira READY no Vercel, depois teste as funções reais. O endereço e as variáveis Gemini/OpenAI permanecem os mesmos. Não limpe dados do navegador.

## Recursos
- Painéis opcionais dentro das telas atuais. Radar com prioridade de coleta e leitura de até 12 manchetes, preferências de fontes pelo nome, preservação de links alternativos de manchetes idênticas. Verificação a cada 3 segundos, lote de 5 a cada pelo menos 20 segundos, cache de 2 minutos por tema. Guardian RSS adicional para mundo/Europa. Sem integração direta com X e sem busca automática de imagens fora das fontes.
- Café: preparação manual de edição editorial com agenda opcional e histórico; escuta contínua no leitor atual. Não é transmissão de rádio ao vivo. O recurso de análise IA anterior permanece.
- Podcast: seis séries para criação sob demanda por IA existente, catálogo adicional de quatro referências externas, fila manual de estudos audiovisuais, histórico e progresso. Sem novo RSS de podcasts ou download de áudio de terceiros. A duração é estimada. Geração depende da disponibilidade do Gemini; não amplia o fallback OpenAI para conteúdo.
- Formação: sete trilhas, 28 etapas, abertura no Study Coach existente e conclusão registrada manualmente. Sem certificação.
- Livros: meta de leitura, minutos informados, registro de passagem e revisão de anotações com autorização. Audiobooks e biblioteca original não modificados, sem cópia de novas obras comerciais.
- Coach Moments: cinco referências adicionais verificadas, com aplicações originais e fontes. Não se atribuem frases inventadas aos treinadores.
- PRIME Memory: seleção manual de aprendizado, busca, contexto enviado somente por confirmação, relatório de contagem de registros dos últimos 30 dias. Exportação dos dados de estudo em JSON; importação incremental apenas dos registros de memória V6.2, sem substituir dados existentes. Não é backup integral de conversas, agenda ou livros IndexedDB. Guarde o arquivo localmente.
- As funções novas não são serviço de monitoramento contínuo com aplicativo fechado. Não há tarefas agendadas em servidor.

## Validação
Testes automatizados em Node e nove painéis isolados em Chromium com dados simulados. O ambiente bloqueou a navegação integral por HTTP local. A publicação real, áudio, coleta ao vivo, uso de API e teste no iPad ainda precisam de homologação. Não foram alteradas chaves, planos, limites nem a publicação em produção.
