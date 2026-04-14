require('dotenv').config();
const axios = require('axios');
const express = require('express');
const cors = require('cors');
const { callOllama } = require('./modules/ollama/callOllama');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});


app.post('/message', (req, res) => {
  const { message, useWebSearch } = req.body;
  console.log(message);
  console.log("useWeb ", useWebSearch);
  
  
  callOllama({ prompt: message, useWebSearch: useWebSearch || false })
    .then(response => {
      res.json({ response });
    })
    .catch(error => {
      res.status(500).json({ error: 'Failed to get response from Ollama', msg: error });
    });
});