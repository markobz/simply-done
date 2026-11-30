import express from 'express';

const app = express();
app.use(express.json({ limit: '25mb' }));

const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY ?? '';
const PORT = process.env.PORT ?? 8080;
const TEXT_MODEL = process.env.MISTRAL_TEXT_MODEL ?? 'mistral-small-latest';
const VISION_MODEL = process.env.MISTRAL_VISION_MODEL ?? 'pixtral-large-latest';

const TASK_PROMPTS = {
  explain:
    'Explain this document in simple, everyday language. Avoid legal, technical or bureaucratic jargon. Use short sentences and bullet points.',
  translate:
    'Translate this document into the requested language. Preserve the meaning faithfully and keep the tone neutral.',
  summarize:
    'Summarize this document. Give the most important points, short and clear, as a simple list.',
  dates:
    'List every important date, deadline or appointment mentioned in this document. For each one, say what it refers to and what the person must do before it. If there are none, say so plainly.',
  next_steps:
    'Explain what action the person needs to take after reading this document. Give clear, numbered steps in simple language. Say explicitly if no action is needed.',
  write:
    'Write a simple letter following the instruction. Use a neutral, polite tone and everyday language.',
};

app.get('/health', (_req, res) => {
  res.json({ ok: true, configured: MISTRAL_API_KEY.length > 0 });
});

app.post('/api/assistant', async (req, res) => {
  if (!MISTRAL_API_KEY) {
    return res.status(503).json({ error: 'MISTRAL_API_KEY is not configured on the server.' });
  }

  const { task, targetLanguage, instruction, images, text } = req.body ?? {};
  const safeTask = typeof task === 'string' && task in TASK_PROMPTS ? task : 'explain';
  const safeLanguage = typeof targetLanguage === 'string' ? targetLanguage.slice(0, 40) : 'English';

  const systemPrompt =
    `${TASK_PROMPTS[safeTask]} ` +
    `You are SimplyDone's assistant for people who find documents difficult. ` +
    `Respond in ${safeLanguage}. Be warm, plain and concrete. Never invent facts that are not in the document.`;

  const instructionText =
    typeof instruction === 'string' && instruction.trim().length > 0 ? instruction.trim().slice(0, 4000) : '';

  const content = [{ type: 'text', text: instructionText || TASK_PROMPTS[safeTask] }];

  if (Array.isArray(images)) {
    for (const img of images.slice(0, 5)) {
      if (typeof img !== 'string' || img.length === 0) continue;
      const data = img.startsWith('data:') ? img : `data:image/jpeg;base64,${img}`;
      content.push({ type: 'image_url', imageUrl: data });
    }
  } else if (typeof text === 'string' && text.trim().length > 0) {
    content[0].text = text.trim().slice(0, 12000);
  }

  const hasImages = content.some((part) => part.type === 'image_url');
  const model = hasImages ? VISION_MODEL : TEXT_MODEL;

  try {
    const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${MISTRAL_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content },
        ],
      }),
    });

    if (!response.ok) {
      return res.status(502).json({ error: `Mistral API error ${response.status}` });
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== 'string' || reply.length === 0) {
      return res.status(502).json({ error: 'Empty reply from Mistral API' });
    }
    res.json({ reply });
  } catch (err) {
    res.status(502).json({ error: 'Could not reach Mistral API', detail: String(err) });
  }
});

app.listen(PORT, () => {
  console.log(
    `SimplyDone backend listening on port ${PORT}. Mistral key configured: ${MISTRAL_API_KEY.length > 0}`,
  );
});
