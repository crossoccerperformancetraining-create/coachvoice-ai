# CoachVoice PRIME V6.3 — Personal Coach Experience

Base: V6.2 completa, que inclui V6.1.2 (dupla transcrição) e V6.1.3 (inteligência de reserva do mentor). A produção consultada em 14/12/2026 ainda estava no commit a0ef9e26e62f12146df5e51eb252c6c9201b6563. A atualização de raiz é cumulativa (V6.2 + V6.3).

## Publicação
1. Descompacte o ZIP Atualizacao_RAIZ e envie os 9 arquivos à raiz do repositório. Não envie o próprio ZIP.
2. Se ainda não enviou o complemento V6.2 de notícias, envie exclusivamente prime-news.js do ZIP Complemento_Fonte_News à pasta api. Não altere outros arquivos de API.
3. Confira o status READY no Vercel e abra o endereço oficial. Não limpe os dados do navegador. As chaves existentes não precisam ser alteradas.
4. Em Hoje, abra PRIME Personal Coach; ou entre em Mentor e expanda o painel. Use a data selecionada e marque somente atividades realizadas. A missão tem 21 atividades entre 14/12/2026 e 03/01/2027; apresentação em 04/01/2027.

## Recursos
- Projeto inicial Missão 4 de Janeiro, objetivos editáveis, novos projetos, plano diário, atividades adicionais e conclusão explícita.
- Oito modos de prática, usando coach54OpenSession, com o mesmo motor de conversa, reconhecimento e voz. A qualidade de respostas depende do serviço de IA. O modo e o objetivo orientam o mentor; não há alteração de seu código ou garantias rígidas de geração.
- Memória local com notas confirmadas e sessões finalizadas com o identificador do projeto. A continuidade envia apenas o contexto selecionado após confirmação. Compromissos reais podem ser incluídos opcionalmente. Não copia conversas deste ChatGPT para o aplicativo.
- Ao finalizar sessão, sugestões de tarefas e decisões podem ser revisadas e adicionadas manualmente ao plano. A IA não grava decisões automaticamente.
- Laboratório: contagem de né, então, onde, a gente, claro, palavras e repetições consecutivas. Ritmo estimado apenas se a duração da fala for conhecida. Não mede acústica, pronúncia, dicção ou pausas; a transcrição pode conter erros. Comparação textual entre tentativas.
- Exportação dos projetos e registros em JSON; não inclui blobs de áudio/vídeo nem backup integral; não implementa importação nesta versão.
- Plano diário sugerido de 90 min, ajustável. O estudo de elenco e adversários depende de dados reais fornecidos/consultados pelo usuário; não inclui elenco ou resultados inventados.

## Validação
Suite npm test passou (inclui testes de regressão e de V6.3). Hashes dos arquivos de transcrição, voz, inteligência, sessão e leitor conferidos contra produção. Seis funções de servidor mantidas. Teste isolado em Chromium com dependências simuladas: navegação para painel, tarefa, contagem, handoff para sessão e recuperação de registro. Navegação integral local bloqueada por política do navegador. Publicação e teste real de voz/IA pendentes.

## Proteções
Não há alteração das APIs de voz ou IA, captura, conversação, leitura, devocional, páginas existentes ou dados locais antigos. A nova interface é um painel adicional e um atalho. O complemento opcional de notícias é a melhoria já autorizada da V6.2. Os dois testes históricos foram ajustados exclusivamente para reconhecer o cache V6.3.
