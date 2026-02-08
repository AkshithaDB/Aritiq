import express from 'express';
import cors from 'cors';
import multer from 'multer';
import pool from './db.js';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

// Gemini AI Setup
const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY) {
  console.error("❌ ERROR: GEMINI_API_KEY is not defined in your .env file.");
  // Don't exit here to allow normal operation, but AI review will fail
}

const genAI = new GoogleGenerativeAI(API_KEY);
console.log("Your Gemini Key is:", API_KEY ? "Found" : "NOT FOUND");

// ====== GLOBAL ERROR HANDLERS ======
process.on('uncaughtException', (err) => {
  console.error('💥 UNCAUGHT EXCEPTION!');
  console.error(err);
});

process.on('unhandledRejection', (reason) => {
  console.error('💥 UNHANDLED REJECTION!');
  console.error(reason);
});

process.on('exit', (code) => {
  console.log('⚠️ Process exiting with code:', code);
});
// ===================================

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Simple request logger
app.use((req, res, next) => {
  console.log(`📥 ${req.method} ${req.url}`);
  next();
});

// File upload configuration
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

const initDB = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS articles (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        type TEXT NOT NULL,
        content TEXT,
        pdf_data BYTEA,
        status TEXT DEFAULT 'To be reviewed',
        writer_name TEXT DEFAULT 'Writer',
        ai_score INTEGER,
        ai_suggestions TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS challenges (
        id SERIAL PRIMARY KEY,
        article_id INTEGER REFERENCES articles(id) ON DELETE CASCADE,
        reason TEXT NOT NULL,
        suggested_fix TEXT,
        status TEXT DEFAULT 'Pending Review',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log("✅ YugabyteDB: 'articles' and 'challenges' tables ready.");
  } catch (err) {
    console.error("❌ Error initializing DB:", err.message);
  }
};

initDB();

// ==== CHALLENGES ENDPOINTS ====
app.get('/api/challenges', async (req, res) => {
  try {
    const query = `
      SELECT c.*, a.title as article_title 
      FROM challenges c 
      JOIN articles a ON c.article_id = a.id 
      ORDER BY c.created_at DESC
    `;
    const result = await pool.query(query);
    res.json({ success: true, challenges: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/challenges', async (req, res) => {
  const { article_id, reason, suggested_fix } = req.body;
  try {
    const query = 'INSERT INTO challenges (article_id, reason, suggested_fix) VALUES ($1, $2, $3) RETURNING *';
    const values = [article_id, reason, suggested_fix];
    const result = await pool.query(query, values);
    res.status(201).json({ success: true, challenge: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});


// ==== PUBLISH ENDPOINT (From Writer) ====
app.post('/api/publish', upload.single('file'), async (req, res) => {
  try {
    const { title, type, content, writer_name } = req.body || {};
    const file = req.file;

    let query;
    let values;

    if (type === 'pdf' && file) {
      query = 'INSERT INTO articles (title, type, pdf_data, status, writer_name) VALUES ($1, $2, $3, $4, $5) RETURNING id, title, type, status, created_at';
      values = [title || 'Untitled', 'pdf', file.buffer, 'To be reviewed', writer_name || 'Writer'];
    } else {
      query = 'INSERT INTO articles (title, type, content, status, writer_name) VALUES ($1, $2, $3, $4, $5) RETURNING id, title, type, status, created_at';
      values = [title || 'Untitled', 'text', content || '', 'To be reviewed', writer_name || 'Writer'];
    }

    const result = await pool.query(query, values);
    res.status(201).json({ success: true, article: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: String(err?.message || err) });
  }
});

// ==== GET ALL ARTICLES ====
app.get('/api/articles', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, title, type, status, writer_name, ai_score, created_at FROM articles ORDER BY created_at DESC'
    );
    res.json({ success: true, articles: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==== GET SINGLE ARTICLE ====
app.get('/api/articles/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, title, type, content, status, writer_name, ai_score, ai_suggestions, created_at FROM articles WHERE id = $1',
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ success: false, error: 'Article not found' });
    res.json({ success: true, article: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==== UPDATE ARTICLE ENDPOINT ====
app.put('/api/articles/:id', upload.single('file'), async (req, res) => {
  const { id } = req.params;
  try {
    const { title, type, content } = req.body || {};
    const file = req.file;

    let query;
    let values;

    if (type === 'pdf' && file) {
      query = 'UPDATE articles SET title = $1, type = $2, pdf_data = $3, status = $4, ai_score = NULL, ai_suggestions = NULL WHERE id = $5 RETURNING id';
      values = [title || 'Untitled', 'pdf', file.buffer, 'To be reviewed', id];
    } else {
      query = 'UPDATE articles SET title = $1, type = $2, content = $3, status = $4, ai_score = NULL, ai_suggestions = NULL WHERE id = $5 RETURNING id';
      values = [title || 'Untitled', 'text', content || '', 'To be reviewed', id];
    }

    const result = await pool.query(query, values);
    if (result.rows.length === 0) return res.status(404).json({ success: false, error: 'Article not found' });

    res.json({ success: true, article: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: String(err?.message || err) });
  }
});

// ==== AI REVIEW ENDPOINT ====
app.post('/api/articles/:id/review', async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM articles WHERE id = $1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ success: false, error: 'Article not found' });

    const article = result.rows[0];
    let textToReview = article.content;

    if (article.type === 'pdf') {
      const data = await pdfParse(article.pdf_data);
      textToReview = data.text;
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const prompt = `
      Review the following article for grammar and factual accuracy. 
      DO NOT rewrite the content.
      Check for grammar, clarity, and accuracy.
      Provide a percentage accuracy score (0-100) based on grammar and content quality.
      Provide specific suggestions for changes if needed.
      Format your response as a JSON object strictly: 
      {
        "score": number,
        "suggestions": "text description of suggestions"
      }
      
      Article Title: ${article.title}
      Article Content: ${textToReview}
    `;

    const aiResult = await model.generateContent(prompt);
    const response = await aiResult.response;
    let jsonResponse;
    try {
      const text = response.text().replace(/```json|```/g, '').trim();
      jsonResponse = JSON.parse(text);
    } catch (e) {
      console.error("AI Response parse error:", e);
      jsonResponse = { score: 75, suggestions: response.text() };
    }

    const newStatus = jsonResponse.score >= 80 ? 'Published' : 'Needs Revision';
    await pool.query(
      'UPDATE articles SET ai_score = $1, ai_suggestions = $2, status = $3 WHERE id = $4',
      [jsonResponse.score, jsonResponse.suggestions, newStatus, id]
    );

    res.json({
      success: true,
      score: jsonResponse.score,
      suggestions: jsonResponse.suggestions,
      status: newStatus
    });

  } catch (err) {
    console.error("Review Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ==== SERVE PDF DATA ENDPOINT ====
app.get('/api/articles/:id/pdf', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT pdf_data FROM articles WHERE id = $1',
      [req.params.id]
    );
    if (result.rows.length === 0 || !result.rows[0].pdf_data) {
      return res.status(404).json({ success: false, error: 'PDF not found' });
    }
    res.contentType('application/pdf');
    res.send(result.rows[0].pdf_data);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
});
