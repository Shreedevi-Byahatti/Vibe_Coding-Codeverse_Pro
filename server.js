// ════════════════════════════════════════════════════════════════
//  Codeverse Pro — Local Proxy Server
//  Forwards requests to Anthropic API (bypasses browser CORS)
//
//  SETUP:
//    1. npm install express cors node-fetch
//    2. node server.js
//    3. Open http://localhost:3000 in your browser
// ════════════════════════════════════════════════════════════════

const express = require('express');
const cors    = require('cors');
const path    = require('path');

const app  = express();
const PORT = 3000;

// ── Your Anthropic API Key ────────────────────────────────────
// Replace with your actual key from https://console.anthropic.com
const ANTHROPIC_API_KEY = 'YOUR_API_KEY_HERE';
// ─────────────────────────────────────────────────────────────

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Serve index.html and static files from the same folder
app.use(express.static(path.join(__dirname)));

// Proxy endpoint — frontend calls /api/chat instead of Anthropic directly
app.post('/api/chat', async (req, res) => {
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type':         'application/json',
        'x-api-key':            ANTHROPIC_API_KEY,
        'anthropic-version':    '2023-06-01'
      },
      body: JSON.stringify(req.body)
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.json(data);

  } catch (err) {
    console.error('Proxy error:', err.message);
    res.status(500).json({ error: { message: err.message } });
  }
});

app.listen(PORT, () => {
  console.log('');
  console.log('  ⚡ Codeverse Pro server running!');
  console.log(`  👉 Open http://localhost:${PORT} in your browser`);
  console.log('');
});
