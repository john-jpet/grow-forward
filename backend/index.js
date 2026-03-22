/**
 * StepForward – Express API (serverless-compatible)
 *
 * Deploy as a single serverless function (Vercel / Netlify / Railway)
 * or run locally with `node backend/index.js`.
 *
 * Routes:
 *   POST /api/session/generate
 */

const express = require('express');
const cors    = require('cors');
const { generateSession } = require('./services/sessionGenerator');

const app = express();

app.use(cors());
app.use(express.json());

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'StepForward API' });
});

// ── POST /api/session/generate ────────────────────────────────────────────────
/**
 * Body: {
 *   diagnosisSubtype: 'LGMD' | 'FSHD' | 'DM1' | 'DM2'
 *   fatigueLevel: number  (1–10 Borg Scale)
 *   weaknessZones?: string[]
 * }
 *
 * Response: {
 *   session:  Exercise[]
 *   warnings: string[]
 * }
 */
app.post('/api/session/generate', (req, res) => {
  try {
    const { diagnosisSubtype, fatigueLevel, weaknessZones } = req.body;

    // ── Input validation ──────────────────────────────────────────────
    if (!diagnosisSubtype) {
      return res.status(400).json({ error: 'diagnosisSubtype is required.' });
    }
    if (!['LGMD', 'FSHD', 'DM1', 'DM2'].includes(diagnosisSubtype)) {
      return res.status(400).json({
        error: `Invalid diagnosisSubtype "${diagnosisSubtype}". Must be LGMD, FSHD, DM1, or DM2.`,
      });
    }
    if (fatigueLevel == null) {
      return res.status(400).json({ error: 'fatigueLevel is required (Borg Scale 1–10).' });
    }
    const level = Number(fatigueLevel);
    if (isNaN(level) || level < 1 || level > 10) {
      return res.status(400).json({ error: 'fatigueLevel must be a number between 1 and 10.' });
    }

    // ── Generate ──────────────────────────────────────────────────────
    const result = generateSession({
      diagnosisSubtype,
      fatigueLevel: level,
      weaknessZones: weaknessZones ?? [],
    });

    return res.json(result);
  } catch (err) {
    console.error('[/api/session/generate]', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

// ── Start (local dev) ─────────────────────────────────────────────────────────
const PORT = process.env.PORT ?? 3001;
if (require.main === module) {
  app.listen(PORT, () =>
    console.log(`StepForward API listening on http://localhost:${PORT}`)
  );
}

// Export for serverless adapters
module.exports = app;
