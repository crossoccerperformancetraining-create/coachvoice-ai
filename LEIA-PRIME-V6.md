# CoachVoice PRIME 6.0 — versão candidata (preview)

## ATENÇÃO: a publicação do RC3.1 anterior falhou. Este pacote é uma nova arquitetura, não apenas um tema.

### Atualizar o repositório existente (v5.17.1)
1. Faça backup dos seus dados pelo próprio aplicativo, sem apagar o armazenamento do navegador.
2. Extraia `CoachVoice_PRIME_V6.0_Atualizacao_RAIZ.zip`. Abra a raiz de https://github.com/crossoccerperformancetraining-create/coachvoice-ai (não a pasta api). Adicione todos os arquivos extraídos na raiz, de preferência numa branch de teste e em um único commit. Não envie o ZIP fechado. Não é necessário criar .vercelignore, reorganizar manualmente a pasta api, enviar o pacote completo ou pagar um plano para tentar esta correção.
3. Confira o resultado no painel do projeto Vercel. Somente quando a implantação estiver READY, confirme o endereço de preview e teste. Não promova para produção antes da homologação. O endereço oficial deve continuar https://coachvoice-ai.vercel.app/.
4. Se a publicação falhar, confira o motivo no painel; não repita uploads sem identificar o erro. Se ainda aparecer 5.14.1, o domínio ainda pode apontar para o deploy anterior. Não apague dados do navegador para tentar corrigir falhas de publicação.

### Implementação
- `prime-ui-v600.js/css` cria uma nova tela inicial de verdade, 5 atalhos na navegação, tema claro/escuro nas novas centrais e atalhos diretos de devocional, rotina, notícias, Café com Futebol, podcast, TV, Study Coach e formação. A central anterior e ferramentas continuam acessíveis.
- Perfil de metodologia: os cinco princípios são uma sugestão editável. Salvar mantém os dados no navegador; discutir com o mentor compartilha apenas após confirmação. Não envia automaticamente o perfil a todas as funções.
- Football News verifica a aba aberta a cada 3 segundos; consulta externa em lotes com intervalo mínimo de 30s, cache de 2 minutos por assunto. As fontes não publicam necessariamente nesse ritmo; as redes continuam indexadas, não autenticadas diretamente. Podem existir intervalos maiores para consultar todos os temas.
- Seis builders Node explicitamente listados no vercel.json; preservam as 12 URLs de API anteriores. Os módulos originais na pasta api/ são importados, não compilados como 12 funções separadas. Os arquivos estáticos são enumerados explicitamente. Esta estratégia usa a configuração legada `builds` documentada pela Vercel; não depende de .vercelignore para ignorar arquivos antigos na pasta api. O build real ainda precisa ser confirmado.
- Nenhuma alteração nas 12 implementações originais de API, no devocional, no mecanismo de voz ou nas chaves de armazenamento existentes. Não inclua segredos, PDFs privados ou manuscritos privados no GitHub público.

### Validação
- `npm test` aprovado no pacote completo, com mocks de serviços externos e verificação da lista de builds, rotas, arquivos estáticos e carregamento das seis funções.
- Teste visual completo no navegador local foi bloqueado pela política do ambiente (ERR_BLOCKED_BY_ADMINISTRATOR). A imagem de preview é uma renderização isolada do novo dashboard com módulos simulados, não uma captura de produção. Ela não confirma integração real nem áudio.
- Publicação e autenticação de voz, APIs de IA, vídeo, fontes externas, proteção global contra abuso e sincronização entre aparelhos ainda precisam de homologação.
- O pacote raiz é somente para atualizar o repositório RC3.1 existente. Os testes e a estrutura canônica estão no ZIP completo. Nenhuma chave está no pacote.
