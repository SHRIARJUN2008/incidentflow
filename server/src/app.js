const express = require('express');
const cors = require('cors');
const incidentRoutes = require('./routes/incidentRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/incidents', incidentRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
