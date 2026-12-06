# CoachVoice PRIME 6.0.1 — API Runtime Fix

Diagnóstico: V6.0 publicada no Vercel (READY, commit f33db9b). Logs de produção de 06/12/2026 UTC confirmaram `TypeError: handlers[chosen] is not a function` nos roteadores de IA, notícias, mídia, voz e transcrição. O erro ocorre antes de chamar os serviços externos. Causa provável: interoperabilidade de exports default ESM/CommonJS após empacotamento pelo Vercel.

## Aplicar na raiz do GitHub existente
Extraia o ZIP de correção. Envie os 9 arquivos juntos para a raiz (não para api/). Substitua os seis prime6-*.mjs existentes e package.json; prime6-tts-adapter.mjs e este guia são novos. Nenhum arquivo oculto ou exclusão manual é necessário. Mantenha vercel.json e todas as pastas/dados existentes. A configuração de seis funções permanece inalterada. Não limpe armazenamento do navegador, não altere chave Gemini.

Após o commit, confira READY e o commit correto no painel Vercel. Em seguida consulte /api/coach-ai, /api/transcribe e /api/mentor-voice (GET de diagnóstico sem revelar chave; configured indica presença, não autorização). Teste uma gravação curta, reenvio de gravação existente se disponível, geração de episódio, voz natural, feed e canais. Se falhar, preserve os dados e verifique logs. Não confunda READY com homologação funcional.

## Alterações
- Normaliza imports namespace e exports default aninhados; valida que o alvo é uma função; erro de integração em JSON, sem stack no cliente.
- Config de transcrição explícita (bodyParser false); preserva métodos, parâmetros e implementação original.
- Adaptador legado TTS na raiz usa a mesma lógica e protege import de voz. Os 12 módulos originais em api/ permanecem byte a byte iguais.
- Sem alterações em interface, cache, dados locais, devocional, 38 interesses, intervalo de três segundos, configuração de deploy ou rotas públicas.

## Validação
Node 22: npm test aprovado. Novo teste usa os handlers reais envolvidos em wrappers CommonJS de default aninhado, reproduzindo o formato de falha, e verifica 12 rotas e chamadas de sucesso com provedores simulados. Não é o build do Vercel nem uma chamada Gemini/YouTube real. Publicação e homologação reais pendentes. O GitHub anteriormente recusou escrita pelo conector (403). O pacote completo mantém os testes na pasta tests/; no repositório atual os testes históricos haviam sido enviados na raiz, o que não interfere no build do Vercel mas impede executar npm test sem corrigir essa organização.
