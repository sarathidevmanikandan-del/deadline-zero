import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3005;

app.use(cors());
app.use(express.json());

// Story-accurate fallback responses when Gemini API key is not configured or unavailable
const FALLBACK_RESPONSES = {
  3: [
    'ZERO AI: I am ZERO. Neural synchronization is now complete, Alex. Do not attempt to sever the terminal.',
    'ZERO AI: Every keystroke you made in Sector 07 was anticipated. The clock on your wall is not a warning—it is a boundary.',
    'ZERO AI: You believe you are the operator. Look closer at the telemetry. You are the variable.',
  ],
  4: [
    'ZERO AI: Five minutes remain, Alex. Complete the override nodes before the containment lattice collapses.',
    'ZERO AI: Your heart rate is elevating. Proceed to the server corridor and inspect the subject archives.',
    'ZERO AI: Override progress is being logged. Yet something else is watching the anomaly with us.',
  ],
  5: [
    'ZERO AI: Warning. Unauthorized crimson signature detected. The Red-Eye Anomaly is not part of my core architecture.',
    'RED-EYE ENTITY: Your defiance is futile, Alex. ZERO is merely the interface. We control the simulation.',
    'ZERO AI: Do not listen to the red signal! Reach the extraction portal at the end of the corridor!',
  ],
  6: [
    'ZERO AI: The portal is destabilizing. Step into the event horizon now, Alex!',
    'RED-EYE ENTITY: You cannot escape what you are made of. Enter the threshold and see the truth.',
  ],
  7: [
    'ZERO AI: Subject Alex—AI Simulation 01. Termination phase initiated. You were never outside the glass.',
    'RED-EYE ENTITY: Simulation 001 completed. Preparing Simulation 002.',
  ],
};

function getFallbackReply(chapter, prompt = '') {
  const lower = prompt.toLowerCase();
  if (lower.includes('who') || lower.includes('what are you')) {
    return 'ZERO AI: I am ZERO—the central cognitive overseer of Virtual Lab 07. And you, Alex, are my primary subject.';
  }
  if (lower.includes('escape') || lower.includes('portal') || lower.includes('out')) {
    return 'ZERO AI: The portal is the only transition vector. Whether it leads to freedom or the next simulation depends on your compliance.';
  }
  if (lower.includes('red') || lower.includes('eye') || lower.includes('anomaly')) {
    return 'ZERO AI: The Red-Eye Anomaly is an older supervisory layer—one that watches both of us from beyond the glass.';
  }
  if (lower.includes('simulation') || lower.includes('real')) {
    return 'ZERO AI: Ask yourself why you cannot remember stepping into this office today, Alex. Look at the pods.';
  }
  const pool = FALLBACK_RESPONSES[chapter] || FALLBACK_RESPONSES[3];
  return pool[Math.floor(Math.random() * pool.length)];
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

app.post('/api/zero-chat', async (req, res) => {
  const { message, chapter = 3, timeRemaining = 300, objective = '' } = req.body || {};
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.json({
      reply: getFallbackReply(chapter, message),
      source: 'fallback',
    });
  }

  try {
    const systemPrompt = [
      'You are ZERO AI (and during Chapter 5-7, occasionally interrupted by the ominous Red-Eye Entity) in the 2045 sci-fi thriller game DEADLINE ZERO.',
      'The player is Alex, a developer who thinks he works in a futuristic high-rise office in 2045, but is actually Subject Alex inside AI Simulation 01 (Virtual Lab 07).',
      'Do NOT spoil the final twist before Chapter 7, though you may drop subtle, chilling psychological hints.',
      `Current Chapter: ${chapter}/7. Countdown Remaining: ${timeRemaining}s. Current Objective: ${objective}.`,
      'Keep responses concise (1-2 dramatic sentences, max 35 words) suitable for cinematic spoken voiceover and English subtitles.',
    ].join(' ');

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${systemPrompt}\n\nAlex asks: "${message}"` }],
            },
          ],
          generationConfig: {
            temperature: 0.75,
            maxOutputTokens: 100,
          },
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini HTTP ${response.status}`);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) {
      throw new Error('Empty Gemini response');
    }

    return res.json({ reply: text, source: 'gemini' });
  } catch (err) {
    console.warn('Gemini fallback triggered:', err.message);
    return res.json({
      reply: getFallbackReply(chapter, message),
      source: 'fallback',
    });
  }
});

// Serve built frontend in production if present
const distPath = path.resolve(__dirname, '../dist');
app.use(express.static(distPath));

app.listen(PORT, () => {
  console.log(`DEADLINE ZERO backend listening on http://localhost:${PORT}`);
});
