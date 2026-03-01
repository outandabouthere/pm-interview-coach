const questionElement = document.getElementById('question');
const typeSelect = document.getElementById('type');
const levelSelect = document.getElementById('level');
const answerTextarea = document.getElementById('answer');
const feedbackDiv = document.getElementById('feedback');
const getFeedbackBtn = document.getElementById('get-feedback');

const questions = [
  // Product sense – Junior
  { type: 'product_sense', level: 'junior', text: 'How would you improve Spotify for new users?' },
  { type: 'product_sense', level: 'junior', text: 'Design a feature to help people find local events.' },

  // Product sense – Mid
  { type: 'product_sense', level: 'mid', text: 'How would you improve the onboarding experience for a new user of a food delivery app?' },
  { type: 'product_sense', level: 'mid', text: 'How would you redesign the Instagram explore page?' },
  { type: 'product_sense', level: 'mid', text: 'What product would you build to help remote teams collaborate better?' },

  // Product sense – Senior
  { type: 'product_sense', level: 'senior', text: 'How would you grow WhatsApp in a market where it already has 80% penetration?' },
  { type: 'product_sense', level: 'senior', text: 'You are the PM for Google Maps. What is the next big bet you would make and why?' },

  // Execution – Junior
  { type: 'execution', level: 'junior', text: 'How would you prioritize a backlog of 10 features with limited engineering resources?' },
  { type: 'execution', level: 'junior', text: 'A key metric dropped 15% last week. Walk me through how you would investigate.' },

  // Execution – Mid
  { type: 'execution', level: 'mid', text: 'You launched a new feature and engagement dropped 10%. How would you investigate and respond?' },
  { type: 'execution', level: 'mid', text: 'How would you define and measure success for a new checkout flow?' },
  { type: 'execution', level: 'mid', text: 'Your team is 2 sprints behind schedule. How do you handle it?' },

  // Execution – Senior
  { type: 'execution', level: 'senior', text: 'How would you align three cross-functional teams on a shared quarterly goal?' },
  { type: 'execution', level: 'senior', text: 'Describe how you would build and communicate a product roadmap to executives.' },

  // Estimation – Junior
  { type: 'estimation', level: 'junior', text: 'Estimate how many rides are taken per day on a ride-sharing app in Madrid.' },
  { type: 'estimation', level: 'junior', text: 'How many pizzas are ordered in Spain on a Saturday night?' },

  // Estimation – Mid
  { type: 'estimation', level: 'mid', text: 'Estimate the number of active Airbnb listings in Europe.' },
  { type: 'estimation', level: 'mid', text: 'How many hours of video are uploaded to YouTube every minute?' },

  // Estimation – Senior
  { type: 'estimation', level: 'senior', text: 'Estimate the total revenue Spotify generates from podcasts annually.' },
  { type: 'estimation', level: 'senior', text: 'Estimate the market size for B2B SaaS tools in Europe.' }
];

document.getElementById('generate-question').addEventListener('click', () => {
  const type = typeSelect.value;
  const level = levelSelect.value;

  const filtered = questions.filter(q => q.type === type && q.level === level);
  const list = filtered.length ? filtered : questions;
  const random = list[Math.floor(Math.random() * list.length)];

  questionElement.textContent = random.text;
  feedbackDiv.innerHTML = '';
  answerTextarea.value = '';
});

getFeedbackBtn.addEventListener('click', async () => {
  const question = questionElement.textContent;
  const answer = answerTextarea.value;

  if (!question || question.includes('Click "Generate question"')) {
    alert('Please generate a question first.');
    return;
  }
  if (!answer.trim() || answer.trim().length < 30) {
    alert('Please write a longer answer before requesting feedback (at least a few sentences).');
    return;
  }

  feedbackDiv.innerHTML = '<em>⏳ Analysing your answer, please wait...</em>';
  getFeedbackBtn.disabled = true;

  const BACKEND_URL = window.location.hostname === 'localhost'
    ? 'http://localhost:3000'
    : 'https://YOUR-RENDER-APP-NAME.onrender.com';

  try {
    const response = await fetch(`${BACKEND_URL}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: typeSelect.value,
        level: levelSelect.value,
        question,
        answer
      })
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || 'Request failed');
    }

    const data = await response.json();

    const scoresHtml = Object.entries(data.scores)
      .map(([key, val]) => `<li><strong>${key.replace('_', ' ')}:</strong> ${'⭐'.repeat(val)} (${val}/5)</li>`)
      .join('');

    feedbackDiv.innerHTML = `
      <h3>📋 Summary</h3>
      <p>${data.summary}</p>

      <h3>📊 Scores</h3>
      <ul>${scoresHtml}</ul>

      <h3>💡 Suggestions</h3>
      <ul>${data.suggestions.map(s => `<li>${s}</li>`).join('')}</ul>

      <h3>🗂️ Ideal structure</h3>
      <ul>${data.ideal_structure.map(s => `<li>${s}</li>`).join('')}</ul>
    `;

  } catch (err) {
    console.error(err);
    feedbackDiv.innerHTML = '<p style="color:red;">Error getting feedback. Check the terminal for details.</p>';
  } finally {
    getFeedbackBtn.disabled = false;
  }
});
