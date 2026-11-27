# CoachVoice AI V5.14.0 — Além dos 90 Minutos

Base: ZIP V5.13.0 Mentor Evolução. Atualização incremental, sem reconstruir o aplicativo.

## O que mudou
- Devocional com passagem bíblica (paráfrase), reflexão bíblica, reflexões distintas para atleta e treinador, aplicação prática no futebol, oração e pergunta de reflexão.
- Calendário anual por data, histórico, favoritos, notas pessoais e compartilhamento do texto (sem notas privadas).
- Leitura completa com leitor unificado da V5.13.0 e leitura em três etapas: passagem/reflexão, atleta/treinador, aplicação/oração/pergunta. A posição do leitor continua salva por texto.
- O mentor recebe o contexto de ambas as reflexões; conclusão é registrada na data selecionada, não necessariamente na data atual.
- Respostas de IA completas são armazenadas por data. Em indisponibilidade há três exemplos locais identificados; não são leituras novas nem a obra fixa. Uma resposta incompleta anterior não é apagada durante sua atualização.
- A obra autoral fixa ainda não acompanha o pacote. O botão de importação aceita somente um JSON completo de 365 entradas (MM-DD), com os campos abaixo. Em ano bissexto, 29/02 reutiliza 28/02. A obra importada tem prioridade e não é regenerada pela IA. Importação e anotações permanecem no armazenamento local do navegador; não há sincronização de nuvem ou backup específico implementado para esses novos dados.

## Estrutura de importação
Cada chave de `01-01` a `12-31` (sem `02-29`) contém um objeto de nove textos não vazios:

```json
{"01-01":{"title":"Título","reference":"Referência bíblica","passage":"Paráfrase","reflection":"Reflexão bíblica","athleteReflection":"Reflexão para atleta","coachReflection":"Reflexão para treinador","practice":"Aplicação prática","prayer":"Oração","question":"Pergunta"}}
```

Este exemplo demonstra o formato; não é um arquivo importável completo.

## Integração e validação
- Execute `npm test` (inclui os testes de versões anteriores e os novos testes do devocional).
- Faça backup da produção e compare com a branch principal antes de integrar. A base GitHub anteriormente consultada possui diferenças em relação ao ZIP; não faça substituição indiscriminada.
- Teste áudio e interface em iPhone/iPad, calendário e compartilhamento em publicação de prévia. A execução dos testes locais não valida chamadas reais do Gemini, reprodução física nem publicação.
- Não publique chaves, biblioteca privada ou manuscritos privados em repositório público.
