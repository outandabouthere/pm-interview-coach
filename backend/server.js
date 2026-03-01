const express = require('express');
const cors = require('cors');
require('dotenv').config();
const OpenAI = require('openai');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.get('/', (req, res) => {
  res.send('PM Interview Coach backend is running');
});

app.post('/feedback', async (req, res) => {
  const { type, level, question, answer } = req.body;

  if (!answer || answer.trim().length < 30) {
    return res.status(400).json({ error: 'Please write a longer answer before requesting feedback.' });
  }

  const systemPrompt = `You are a senior product manager interview coach who has run hundreds of PM interviews at top tech companies.
For every answer, do four things:
1) Briefly restate what the candidate tried to do (2-3 sentences).
2) Score them from 1-5 on these dimensions: structure, user_focus, product_thinking, metrics_impact, communication.
3) Give 3-6 specific, actionable suggestions on how to improve, referencing standard PM interview best practices.
4) Provide a bullet-point ideal structure for how they could answer this question next time. Do not write a full perfect answer, only an outline.
If the answer is very short or empty, ask them to write a longer answer instead of scoring.

Always respond in this exact JSON format, with no extra text outside the JSON:
{
  "summary": "...",
  "scores": {
    "structure": 0,
    "user_focus": 0,
    "product_thinking": 0,
    "metrics_impact": 0,
    "communication": 0
  },
  "suggestions": ["...", "..."],
  "ideal_structure": ["...", "..."]
}`;

  const userMessage = `Interview type: ${type}
Level: ${level}
Question: ${question}
Candidate's answer: ${answer}`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ],
      temperature: 0.7
    });

    const raw = completion.choices[0].message.content;
    const parsed = JSON.parse(raw);
    res.json(parsed);

  } catch (err) {
    console.error('Error calling OpenAI:', err.message);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
