export const config = { api: { bodyParser: false } };

const MAX_AUDIO_BYTES = 10 * 1024 * 1024;
const ROUTE_VERSION = '6.1.2-dual-transcription';
const REQUEST_BUDGET_MS = 25000;
const ATTEMPT_BUDGET_MS = 18000;
// Reserve part of the existing 30-second function window for the backup.
const BACKUP_RESERVE_MS = 13000;
const OPENAI_MODEL = 'gpt-transcribe';
const OPENAI_EXT = Object.freeze({
  'audio/m4a':'m4a', 'audio/mp4':'mp4', 'audio/webm':'webm',
  'audio/wav':'wav', 'audio/mpeg':'mp3', 'audio/ogg':'ogg', 'audio/flac':'flac'
});

async function openAITranscript({key, audio, mimeType, language, timeoutMs}) {
  const ext = OPENAI_EXT[mimeType];
  if (!ext) return {status:415, text:'', wait:0};
  const body = new FormData();
  body.append('file', new Blob([audio], {type:mimeType}), `recording.${ext}`);
  body.append('model', OPENAI_MODEL);
  const lang = String(language).split(/[-_]/)[0].toLowerCase();
  if (/^[a-z]{2}$/.test(lang)) body.append('languages[]', lang);
  body.append('prompt', 'Conversa de treinador de futebol. Transcreva fielmente, preservando nomes próprios, termos táticos e mudanças de idioma. Não resuma nem acrescente palavras.');
  const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method:'POST', headers:{Authorization:`Bearer ${key}`}, body,
    signal:AbortSignal.timeout(timeoutMs)
  });
  const data = await response.json().catch(()=>({}));
  return {status:response.status, text:response.ok && typeof data.text==='string' ? data.text.trim() : '', wait:retrySeconds(response,data)};
}

// Gemini can provide RetryInfo or Retry-After. Do not retry a busy model
// merely by changing the authentication method.
function retrySeconds(response, data) {
  const value = response.headers?.get?.('retry-after');
  const headerSeconds = value && (/^\d+(?:\.\d+)?$/.test(value) ? Number(value) : (Date.parse(value)-Date.now())/1000);
  const details = (Array.isArray(data?.error?.details) ? data.error.details : []).map(x => /^([\d.]+)s$/.exec(String(x?.retryDelay || ''))?.[1]);
  const textSeconds = /retry in\s+([\d.]+)s/i.exec(String(data?.error?.message || ''))?.[1];
  return Math.min(86400, Math.max(0, ...[headerSeconds, ...details, textSeconds].map(Number).filter(Number.isFinite).map(Math.ceil)));
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function readBody(req) {
  if (Buffer.isBuffer(req.body)) return req.body;
  if (req.body instanceof Uint8Array) return Buffer.from(req.body);

  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > MAX_AUDIO_BYTES) throw new Error('AUDIO_TOO_LARGE');
    chunks.push(buffer);
  }
  return Buffer.concat(chunks);
}

function normalizeMime(value) {
  const raw = String(value || '').toLowerCase().split(';')[0].trim();

  // Safari/iPhone costuma gravar AAC dentro de MP4.
  if (raw === 'audio/mp4' || raw === 'video/mp4' || raw === 'audio/x-m4a') return 'audio/m4a';

  // Gravação somente de áudio em WebM deve continuar sendo enviada como áudio.
  if (raw === 'video/webm' || raw.includes('webm')) return 'audio/webm';

  if (raw.includes('ogg')) return 'audio/ogg';
  if (raw.includes('wav')) return 'audio/wav';
  if (raw.includes('mpeg') || raw.includes('mp3')) return 'audio/mpeg';
  if (raw.includes('aac')) return 'audio/aac';
  if (raw.includes('aiff')) return 'audio/aiff';
  if (raw.includes('flac')) return 'audio/flac';
  if (raw.includes('opus')) return 'audio/opus';

  return raw.startsWith('audio/') ? raw : 'audio/m4a';
}

function extractGenerateContentText(data) {
  const pieces = [];
  for (const candidate of data?.candidates || []) {
    for (const part of candidate?.content?.parts || []) {
      if (typeof part?.text === 'string' && part.text.trim()) pieces.push(part.text.trim());
    }
  }
  return pieces.join('\n').trim();
}

function uniqueModels() {
  const configured = process.env.GEMINI_TRANSCRIBE_MODEL || '';
  return [...new Set([
    configured,
    'gemini-3.1-flash-lite',
    'gemini-3.8-flash',
    'gemini-3.7-flash'
  ].filter(Boolean))];
}

async function generateTranscript({ apiKey, model, mimeType, base64, language, authMode, timeoutMs }) {
  const baseUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const url = authMode === 'query'
    ? `${baseUrl}?key=${encodeURIComponent(apiKey)}`
    : baseUrl;

  const headers = { 'Content-Type': 'application/json' };
  if (authMode === 'header') headers['x-goog-api-key'] = apiKey;

  const prompt = [
    `Transcreva fielmente esta fala em ${language}.`,
    'Retorne somente a transcrição, sem comentários, sem aspas e sem explicações.',
    'Preserve nomes próprios, termos de futebol e mudanças de idioma quando forem audíveis.',
    'Use pontuação natural, mas não resuma nem invente palavras.'
  ].join(' ');

  const response = await fetch(url, {
    method: 'POST',
    headers,
    signal: AbortSignal.timeout(timeoutMs),
    body: JSON.stringify({
      contents: [{
        role: 'user',
        parts: [
          {
            inline_data: {
              mime_type: mimeType,
              data: base64
            }
          },
          { text: prompt }
        ]
      }],
      generationConfig: {
        temperature: 0,
        maxOutputTokens: 4096
      }
    })
  });

  const data = await response.json().catch(() => ({}));
  return { response, data, text: extractGenerateContentText(data) };
}

export default async function handler(req, res) {
  const apiKey = process.env.GEMINI_API_KEY;
  const models = uniqueModels();
  const backupKey = process.env.OPENAI_API_KEY?.trim();

  if (req.method === 'GET') {
    return sendJson(res, 200, {
      configured: Boolean(apiKey),
      provider: 'gemini',
      routeVersion: ROUTE_VERSION,
      model: models[0],
      fallbackModels: models.slice(1),
      backupConfigured: Boolean(backupKey),
      backupModel: backupKey ? OPENAI_MODEL : null
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return sendJson(res, 405, { error: 'Método não permitido.' });
  }

  if (!apiKey) {
    return sendJson(res, 503, {
      error: 'GEMINI_API_KEY ainda não foi configurada para a transcrição.'
    });
  }

  try {
    const audio = await readBody(req);
    if (!audio.length) return sendJson(res, 400, { error: 'O áudio recebido está vazio.' });
    if (audio.length > MAX_AUDIO_BYTES) {
      return sendJson(res, 413, { error: 'O áudio ficou grande demais. Grave uma fala um pouco mais curta.' });
    }

    const mimeType = normalizeMime(req.headers['content-type']);
    const language = String(req.query?.lang || 'pt-BR');
    const base64 = audio.toString('base64');

    const deadline = Date.now() + REQUEST_BUDGET_MS;
    const backupAvailable = Boolean(backupKey && OPENAI_EXT[mimeType]);
    const primaryDeadline = deadline - (backupAvailable ? BACKUP_RESERVE_MS : 0);
    let sawQuota = false, sawBusy = false, cooldown = 0;
    let lastStatus = 502;
    let lastMessage = 'A transcrição Gemini não respondeu.';

    // Retry alternate authentication only for authentication failures.
    // A busy or quota-limited model is not called twice in the same request.
    for (const model of models) {
      for (const authMode of ['query', 'header']) {
        const remaining = primaryDeadline - Date.now();
        if (remaining < 500) { sawBusy = true; break; }
        try {
          const { response, data, text } = await generateTranscript({
            apiKey, model, mimeType, base64, language, authMode, timeoutMs: Math.max(1, Math.min(ATTEMPT_BUDGET_MS, remaining))
          });

          if (response.ok && text && !data?.candidates?.some(c => c.finishReason === 'MAX_TOKENS')) {
            return sendJson(res, 200, {
              text,
              provider: 'gemini',
              model,
              routeVersion: ROUTE_VERSION
            });
          }

          lastStatus = response.status || 502;
          lastMessage =
            data?.error?.message ||
            (response.ok ? 'A transcrição retornou um texto vazio.' : 'A transcrição Gemini não respondeu.');

          console.error('Gemini transcription attempt failed:', {
            status: lastStatus,
            model,
            authMode,
            mimeType,
            message: lastMessage
          });

          if (lastStatus === 429) sawQuota = true;
          if (lastStatus >= 500 || response.ok) sawBusy = true;
          if ([429, 502, 503, 504].includes(lastStatus)) cooldown = Math.max(cooldown, retrySeconds(response, data));
          if (![401, 403].includes(lastStatus)) break;
        } catch (error) {
          lastMessage = error?.message || 'Falha de rede ao chamar o Gemini.';
          console.error('Gemini transcription request error:', {
            model, authMode, mimeType, message: lastMessage
          });
          sawBusy = true;
          break;
        }
      }
    }

    // Only temporary primary failures trigger the alternate provider; no
    // audio, diary, API key or transcript is written to logs or storage here.
    if (backupAvailable && (sawQuota || sawBusy) && deadline - Date.now() >= 500) {
      try {
        const alternative = await openAITranscript({key:backupKey, audio, mimeType, language,
          timeoutMs:Math.max(1, deadline-Date.now())});
        if (alternative.text) {
          return sendJson(res, 200, {text:alternative.text, provider:'openai',
            model:OPENAI_MODEL, routeVersion:ROUTE_VERSION});
        }
        if (alternative.status === 429) sawQuota = true;
        cooldown = Math.max(cooldown, alternative.wait);
        console.error('Backup transcription failed:', {status:alternative.status, model:OPENAI_MODEL});
      } catch {
        console.error('Backup transcription request failed:', {model:OPENAI_MODEL});
      }
    }
    if (sawQuota || sawBusy) {
      const wait = cooldown || (sawQuota ? 60 : 20);
      res.setHeader('Retry-After', String(wait));
      return sendJson(res, sawQuota ? 429 : 503, {
        error: 'Serviço de transcrição temporariamente ocupado. Aguarde antes de reenviar a gravação salva.',
        retryAfterSeconds: wait,
        routeVersion: ROUTE_VERSION
      });
    }

    const clientStatus =
      lastStatus === 429 ? 429 :
      lastStatus === 401 || lastStatus === 403 ? 502 :
      lastStatus >= 400 && lastStatus < 500 ? 422 :
      502;

    return sendJson(res, clientStatus, {
      error: lastStatus === 429
        ? 'O serviço de transcrição atingiu o limite temporário. Tente novamente em instantes.'
        : 'Não foi possível transcrever este áudio agora. A gravação pode ser reenviada sem você falar novamente.',
      detail: lastMessage,
      routeVersion: ROUTE_VERSION
    });
  } catch (error) {
    console.error('Gemini transcription route error:', error);
    if (error?.message === 'AUDIO_TOO_LARGE') {
      return sendJson(res, 413, {
        error: 'O áudio ficou grande demais. Grave uma fala um pouco mais curta.'
      });
    }
    return sendJson(res, 500, {
      error: 'Não foi possível processar o áudio.',
      routeVersion: ROUTE_VERSION
    });
  }
}
