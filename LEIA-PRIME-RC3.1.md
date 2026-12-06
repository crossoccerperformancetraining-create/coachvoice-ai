# CoachVoice PRIME RC3.1 — V5.17.1 · Deployment Fix

Diagnóstico confirmado: o deploy do commit 4d00233 falhou com exceeded_serverless_functions_per_deployment (limite de 12 no Hobby). O repositório contém 12 funções legítimas e cópias antigas na pasta api/. Os três catálogos JSON e os testes foram enviados para a raiz em vez de data/ e tests/.

## Correção
- .vercelignore na raiz exclui do deploy somente os cinco arquivos antigos indevidos em api/. Não apaga nada no GitHub.
- Mantém as 12 funções e todos os endereços /api/. Nenhum arquivo de voz, mentor, devocional, notícias ou interface foi removido. A única mudança no código funcional é o caminho do catálogo lido por api/prime-media.js.
- Os três JSON originais também ficam na raiz, correspondendo exatamente aos blobs encontrados no GitHub. Rewrites do Vercel mantêm /data/... compatível com os clientes existentes e com o cache; o servidor de mídia lê o JSON da raiz. O pacote completo também preserva data/ para testes e ferramentas existentes.
- Atualiza a versão e o identificador do service worker. Nenhuma alteração nos dados pessoais do navegador.

## Atualização do repositório já existente
Use o pacote de correção, mantendo a estrutura. Na RAIZ do repositório, envie package.json, vercel.json e sw.js, e os três JSON caso ainda não estejam presentes (já estavam na raiz na auditoria). Em api/, substitua SOMENTE prime-media.js; NÃO envie o restante dos arquivos da raiz dentro de api/. Confirme que .vercelignore existe na RAIZ (arquivo oculto; pode ser necessário criá-lo manualmente pelo botão Add file > Create new file). Envie também os arquivos da pasta tests/ para uma pasta tests/ real se quiser rodar npm test no repositório; não os espalhe pela raiz. Os catálogos data/ estão no pacote completo; com os rewrites, não é necessário recriar essa pasta para a publicação atual. Não envie o ZIP fechado como arquivo do projeto. Faça backup e use branch de teste quando possível.

## Homologação
A validação local usa Node 22 e respostas simuladas. A contagem de 12 funções e a correspondência de catálogos são verificadas por testes. Ainda é necessário confirmar uma nova implantação READY no Vercel, os endereços /data/, o áudio real de IA, o feed, o player e o mentor. A chave Gemini não deve ser enviada ao GitHub. Proteção global e limites de uso das APIs permanecem pendentes. Não limpe armazenamento do navegador. A tentativa de escrita direta no GitHub foi recusada por 403.
