import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { uploadHandler } from './routes/upload.js';
import { analyticsHandler } from './routes/analytics.js';
import { textInsightsHandler } from './routes/textInsights.js';

const app = express();
const PORT = 4000;

// Middleware
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Configure multer for memory storage (no disk writes)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  }
});

// In-memory storage for parsed CSV data
let csvData = null;
let csvMetadata = null;

// Routes
app.post('/api/upload', upload.single('csvFile'), (req, res) => {
  try {
    const result = uploadHandler(req.file);
    csvData = result.data;
    csvMetadata = result.metadata;
    res.json(result.metadata);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/analytics', (req, res) => {
  try {
    if (!csvData) {
      return res.status(400).json({ error: 'No CSV data uploaded. Please upload a CSV file first.' });
    }
    // Log the incoming filters for debugging
    console.log('Received filters:', JSON.stringify(req.body.filters));
    const result = analyticsHandler(csvData, req.body.filters || {});
    res.json(result);
  } catch (error) {
    console.error('Analytics error:', error.message);
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/text-insights', async (req, res) => {
  try {
    if (!csvData) {
      return res.status(400).json({ error: 'No CSV data uploaded. Please upload a CSV file first.' });
    }
    const result = await textInsightsHandler(csvData, req.body.filters || {});
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

