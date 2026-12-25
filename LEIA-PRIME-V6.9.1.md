# CoachVoice PRIME 6.9.1 — Futebol ao vivo

- A TV abre com **Futebol ao vivo**: o que está no ar agora e a **Programação ao vivo** dos canais, com horário de Brasília.
- "+" salva a transmissão na Agenda, com lembrete de 15 minutos antes (com o app aberto).
- Vídeo que não pode tocar no app abre no YouTube.
- Usa a API oficial do YouTube. Requer a variável `YOUTUBE_API_KEY` na Vercel (Production). Sem ela, a TV funciona como antes e avisa.
- Consumo previsto: até 8 unidades por consulta, no máximo uma a cada 4 minutos por servidor; a cota gratuita padrão é de 10.000 por dia.
