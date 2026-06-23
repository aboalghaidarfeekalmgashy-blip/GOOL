import express from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || 'MOCK_KEY',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Helper for calling Gemini
async function askGemini(prompt: string, isJson: boolean = false): Promise<string> {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') {
    // Elegant mock answers if the key is not set yet
    if (isJson) {
      if (prompt.includes('predict')) {
        return JSON.stringify({
          homeWinChance: 45,
          drawChance: 25,
          awayWinChance: 30,
          forecastScore: '2 - 1',
          analysis: '[MOCK AI PREDICTION] Real Madrid holds solid home ground depth. Vinícius Jr is expected to dominate down the left channel, leveraging tactical transitions.'
        });
      }
      if (prompt.includes('scout')) {
        return JSON.stringify({
          strengths: ['Direct dribbling', 'Exceptional key pass accuracy', 'High defensive tracking'],
          weaknesses: ['Aerial duels', 'Left-foot finishing'],
          scoutReport: '[MOCK AI SCOUTING] This player represents an elite profile. Under dynamic tactical environments, they stretch defensive lines and excel in modern quick-decision-making systems.'
        });
      }
      if (prompt.includes('compare')) {
        return JSON.stringify({
          verdict: 'H2H Battle: Two highly productive match profiles. Player A shows supreme creative volume, while Player B holds superior clinical finishing efficiency.',
          strengthsComparison: 'Player A excels in transitional progress and key passing. Player B thrives in final-third positioning and elite shooting mechanics.',
          weaknessesComparison: 'Player A occasionally lacks high defensive tracking workload. Player B shows low direct duels involvement percentages.',
          scoutingSummary: 'Scouting suggests both players represent elite talent. Player A acts as an offensive engine, whilst Player B is a focal point of scoring (تحليل احترافي: كلاهما عمالقة تكتيكية؛ اللاعب الأول يسيطر على وسط الميدان وصناعة اللعب، بينما يرتكز الثاني كمهاجم حاسم هداف).',
          radarComparison: {
            pace: [82, 86],
            shooting: [78, 88],
            passing: [89, 75],
            dribbling: [87, 82],
            defending: [45, 38],
            physical: [72, 79]
          }
        });
      }
      return JSON.stringify({ message: 'Mock JSON output' });
    }
    return 'This is an elite football prediction and scouting insight. Please configure your GEMINI_API_KEY in the Secrets panel to activate full real-time generation.';
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: isJson ? { responseMimeType: 'application/json' } : undefined,
    });
    return response.text || '';
  } catch (err: any) {
    console.error('Error in askGemini:', err);
    throw err;
  }
}

// 1. Prediction Endpoint
app.post('/api/ai/predict', async (req, res) => {
  const { homeTeam, awayTeam, recentHomeForm, recentAwayForm } = req.body;
  const prompt = `
    You are an elite sports analyst at GOOOL.
    Predict the outcome for this football live match:
    Home Team: ${homeTeam} (Recent Form: ${recentHomeForm})
    Away Team: ${awayTeam} (Recent Form: ${recentAwayForm})

    Return a JSON object of this structure:
    {
      "homeWinChance": number (0-100),
      "drawChance": number (0-100),
      "awayWinChance": number (0-100),
      "forecastScore": "string (e.g. 2 - 1)",
      "analysis": "string (a professional 3-sentence tactical analysis in English and Arabic highlights)"
    }
  `;
  try {
    const text = await askGemini(prompt, true);
    res.json(JSON.parse(text));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Scout Report Endpoint
app.post('/api/ai/scout', async (req, res) => {
  const { playerName, age, position, team, stats } = req.body;
  const prompt = `
    You are an AI Professional Football Scout at GOOOL.
    Analyze this player and provide an executive scout report:
    Name: ${playerName}
    Age: ${age}
    Position: ${position}
    Current Team: ${team}
    Season Statistics: ${JSON.stringify(stats)}

    Return a JSON object of this structure:
    {
      "strengths": ["strength1", "strength2", "strength3"],
      "weaknesses": ["weakness1", "weakness2"],
      "scoutReport": "string (a deep technical scouting paragraph explaining their roles, movement, and potential)"
    }
  `;
  try {
    const text = await askGemini(prompt, true);
    res.json(JSON.parse(text));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 2.5. Player Comparison Endpoint
app.post('/api/ai/compare', async (req, res) => {
  const { playerA, playerB, statsA, statsB, posA, posB } = req.body;
  const prompt = `
    You are an AI Professional Football Scout at GOOOL.
    Compare these two players side-by-side using deep football expertise:
    
    Player A: ${playerA} (Position: ${posA}, Stats: ${JSON.stringify(statsA)})
    Player B: ${playerB} (Position: ${posB}, Stats: ${JSON.stringify(statsB)})

    Return a JSON object with this exact structure:
    {
      "verdict": "string (A definitive comparison verdict: who is more effective in what playstyles)",
      "strengthsComparison": "string (A detailed comparison of Player A and Player B's core strengths)",
      "weaknessesComparison": "string (A detailed comparison of their limitations)",
      "scoutingSummary": "string (An elegant scouting summary in both English and Arabic, detailing how each player ranks for their position)",
      "radarComparison": {
        "pace": [numberA, numberB],
        "shooting": [numberA, numberB],
        "passing": [numberA, numberB],
        "dribbling": [numberA, numberB],
        "defending": [numberA, numberB],
        "physical": [numberA, numberB]
      }
    }
  `;
  try {
    const text = await askGemini(prompt, true);
    res.json(JSON.parse(text));
  } catch (err: any) {
    res.json({
      verdict: `H2H Tactical Battle: ${playerA} vs ${playerB}`,
      strengthsComparison: `${playerA} excels in direct tactical progression, while ${playerB} demonstrates exceptional spacing and off-the-ball threat.`,
      weaknessesComparison: `${playerA} exhibits minor lapses in defensive tracking. ${playerB} can improve aerial duel frequency.`,
      scoutingSummary: `[Scouting Review] Comparison of ${playerA} and ${playerB} yields premium profiles. ${playerA} brings intensive playmaking, while ${playerB} offers classic clinical efficiency. (تحليل احترافي: ${playerA} يتميز بصناعة اللعب المتقن بينما ${playerB} يمثل قوة هجومية حاسمة تكتيكياً).`,
      radarComparison: {
        pace: [84, 88],
        shooting: [79, 86],
        passing: [88, 77],
        dribbling: [89, 82],
        defending: [42, 35],
        physical: [70, 78]
      }
    });
  }
});

// 3. News AI Summarizer
app.post('/api/ai/summarize', async (req, res) => {
  const { title, content } = req.body;
  const prompt = `
    Summarize this football breaking news in an elegant, professional manner. Keep it concise (maximum 3 bullet points):
    Title: ${title}
    Content: ${content}

    Provide the summary in both English and Arabic. Format of output should be plain text as separate points with headings.
  `;
  try {
    const text = await askGemini(prompt, false);
    res.json({ summary: text });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Interactive Live Football Analytics Agent
app.post('/api/ai/chat', async (req, res) => {
  const { message, context } = req.body;
  const prompt = `
    You are GOOOL Bot - the premier football intelligence AI.
    Answer this user's question with deep football expertise:
    User Question: "${message}"
    Context:
    - Current State: ${JSON.stringify(context || {})}
    - Tone: Elegant, tactical, authoritative, sports-minded. Keep it clear and concise, utilizing 1-2 key statistics.
  `;
  try {
    const text = await askGemini(prompt, false);
    res.json({ reply: text });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = 3000;

// Integration of Vite middleware for dev or Static delivery for prod
async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve('dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve('dist/index.html'));
    });
  } else {
    // Import Vite dynamically to prevent loading building dependencies in production environments
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
