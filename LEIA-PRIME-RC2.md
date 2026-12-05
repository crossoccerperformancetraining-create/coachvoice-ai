# CoachVoice PRIME RC2 — v5.16.0

Base: pacote PRIME v5.15.0 RC1. O motor de voz, o devocional e a sessão de mentor permanecem na versão RC1. Não substitui o estúdio privado do Work.

## Novidades
- Aba Notícias com feed vertical, 38 interesses selecionáveis, Para você, Seguindo, Mercado, Salvas, busca local, filtros por tema e por tipo de fonte. O ranking é por recência, prioridades ECUS/A4 e votos do usuário; não é um modelo de recomendação de IA.
- Imagens originais quando o RSS fornecer media:thumbnail, media:content (imagem), enclosure (imagem) ou, no feed direto do ge, imagem na descrição. Nenhuma foto inventada; quando a fonte não fornecer imagem, o cartão indica a ausência. Links e data de publicação mantidos. As matérias do Google Notícias podem ter link intermediário e não ter foto.
- Google Notícias com consulta fixa e lista de domínios; feed direto do ge para futebol brasileiro e Série A. Redes sociais apenas quando indexadas na busca pública, sem APIs autenticadas. Nenhuma promessa de cobertura total ou em tempo real.
- Verificação visual a cada 5 segundos enquanto a aba Notícias está aberta. Consultas externas limitadas a lotes de até 3 temas, separados por 30 segundos (manual, 15 s), cache de 2 minutos por tema no servidor; a cobertura de muitos interesses leva mais tempo. As novas matérias não interrompem a leitura: botão para mostrá-las. Atualização automática desligável.
- Análise por IA e boletim Café com Futebol sob demanda, via rota existente /api/coach-ai e modo prime-news-analysis. A IA recebe somente manchetes e trechos disponíveis, não o texto completo. Ela distingue análise de fatos, não pesquisa diretamente as redes nem inventa notícias. Os áudios usam o motor RC1. A análise depende de chave/cota Gemini e não é gerada a cada 5 segundos.
- Votos, notícias salvas e preferências locais; integração com mentor e preenchimento do Study Coach.

## Atualização
Use a branch de teste do repositório já configurado. Descompacte o ZIP escolhido e copie os arquivos mantendo as pastas api/, data/, tests/. O pacote incremental RC1→RC2 pressupõe RC1 completo instalado. Se a base ainda for V5.14.1, use o cumulativo. Não envie o ZIP fechado para substituir arquivos. Não apague dados do navegador. Preserve backup e confirme diferenças com o repositório atual. Não insira chaves no GitHub público. Variáveis da Vercel mantidas.

## Testes
`npm test` passa com respostas simuladas, incluindo RSS, imagens, cache, URLs válidas, catálogo, navegação e regressão do RC1. Os testes de menu e nome do cache foram atualizados para reconhecer o novo destino/versão, sem remover verificações anteriores pertinentes. O acesso ao navegador local foi bloqueado pelo ambiente, portanto o feed visual, fotos reais, atualização de fontes, áudio e IA real ainda exigem teste no Vercel/iPad/iPhone. O pacote não foi publicado.

Checklist: abra Notícias, selecione interesses, consulte os feeds, confirme fonte/data/imagem, vote e salve, abra análise IA, converse com mentor, escute o boletim e teste a pausa/retomada. Confira os módulos anteriores e a biblioteca. A proteção das APIs públicas contra abuso continua pendente de homologação; não amplie acesso externo antes de revisar autenticação e limites.
