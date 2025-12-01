const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

// Serve static files from the project root
app.use(express.static(__dirname));

// Parse JSON bodies
app.use(express.json());

// GET /buses.json
app.get('/buses.json', (req, res) => {
  const filePath = path.join(__dirname, 'buses.json');
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) return res.status(500).send({ error: 'Failed to load buses' });
    res.json(JSON.parse(data));
  });
});

// POST /buses.json
app.post('/buses.json', (req, res) => {
  const buses = req.body;
  const filePath = path.join(__dirname, 'buses.json');
  fs.writeFile(filePath, JSON.stringify(buses, null, 2), 'utf8', (err) => {
    if (err) return res.status(500).send({ error: 'Failed to update buses' });
    res.send({ success: true, buses });
  });
});

// SPA fallback (catch-all)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
