# CoachVoice AI v5.13.0 — Mentor de evolução do treinador

Base: ZIP v5.12.0 CONSOLIDADA enviado pelo usuário (15/11/2026), não uma captura do código do Work V87. A versão publicada pode conter alterações posteriores. Compare as diferenças antes de integrar.

## Alterações
- Central compacta com oito acessos, rotina diária e radar. O botão “Abrir painel completo” mostra as ferramentas e indicadores originais.
- Além dos 90 Minutos: devocional diário gerado, com reflexão, oração e aplicação; histórico ampliado. Não inclui uma obra autoral fechada de 365 textos.
- Leitura diária: consulta trechos da biblioteca privada quando disponível e cita referências; sem trechos válidos, apresenta insight geral explicitamente identificado. A biblioteca original não vem neste ZIP: continua no IndexedDB do navegador e deve ser exportada/importada pelo procedimento existente se a origem do site mudar.
- Radar A4 2027: busca indexada por portais e federação, foco no grupo 2 e prioridade ECUS. Filtros por fontes, últimas notícias, consulta ao abrir/retomar a página (intervalo mínimo de 30 min), botão atualizar, votação local e cadastro local de links sociais. O radar usa Google Notícias RSS, não acessa diretamente APIs de Instagram, X ou Threads, não garante cobertura ou tempo real e não confirma rumores. Os perfis cadastrados são atalhos, não feeds automáticos.
- Leitor: partes de até 900 caracteres, cancelamento seguro, retomada por parte, controles anterior/próxima, escolha de voz, recuperação de bloqueio de autoplay e fim somente após evento de conclusão. Não há garantia de áudio contínuo em segundo plano no iPhone. A posição anterior v5.12 não é reaproveitada porque o tamanho das partes mudou; os textos e demais dados continuam intactos.
- Service worker atualizado com arquivos do leitor e painel; reposto WAV de diagnóstico ausente no pacote original. Não alteradas as chaves da API nem o vercel.json.

## GitHub / Vercel
1. Faça backup pelo app e, separadamente, do arquivo de índice privado dos livros. Preserve o repositório e a versão publicada atual (branch/tag).
2. Extraia o ZIP. Compare com a branch atual; faça commit em branch nova (ex.: `coachvoice-v5.13`). Não envie o ZIP como único arquivo. Não apague arquivos mais recentes do repositório. Mantenha configurações, segredos e arquivos existentes não contidos neste pacote.
3. Rode `npm test` com Node 22 e publique em preview no Vercel. Confira a mesma configuração de variáveis do ambiente, sem copiar chaves para o GitHub.
4. Teste Safari/iPhone: painel, 8 atalhos, abrir painel completo, devocional, leitura da biblioteca, radar, áudio longo, pausa/retomada, anterior/próxima, troca de voz, falhas de conexão e continuidade entre etapas. Só então integre à branch de produção.
5. O site do Work e o deploy GitHub/Vercel podem ser projetos distintos. O commit não garante alteração do endereço chatgpt.site.

## Validação
Suíte automatizada original e novos testes de divisão de texto, fontes, foco e assets. Não houve acesso às APIs reais, ao repositório ou ao iPhone. A tentativa de teste visual em navegador foi bloqueada pelo ambiente; validar preview antes de publicar.
