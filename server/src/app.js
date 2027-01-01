const express = require('express');
const cors = require('cors');
const db = require('./db');
const { notify } = require('./events');

const TYPES = ['log', 'sleep', 'slow', 'fail'];
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.set('trust proxy', 1);
app.use(require('express-rate-limit').rateLimit({
  windowMs: 60000, limit: 20, skip: (req) => req.method !== 'POST',
  message: { error: 'Too many jobs. Wait a minute.' },
}));

app.post('/api/jobs', async (req, res) => {
  const { type, payload = {}, runAt, idempotencyKey } = req.body ?? {};
  if (!TYPES.includes(type))
    return res.status(400).json({ error: `type must be one of: ${TYPES.join(', ')}` });
  const when = runAt ? new Date(runAt) : new Date();
  if (Number.isNaN(when.getTime()))
    return res.status(400).json({ error: 'runAt is not a valid date' });
  if (idempotencyKey !== undefined && typeof idempotencyKey !== 'string')
    return res.status(400).json({ error: 'idempotencyKey must be text' });
  try {
    const job = await db.job.create({ data: { type, payload, runAt: when, idempotencyKey } });
    notify();
    res.status(201).json(job);
  } catch (e) {
    if (e.code !== 'P2002') throw e;
    // same key sent again: return the first job, do not create another
    res.json(await db.job.findUnique({ where: { idempotencyKey } }));
  }
});

app.get('/api/jobs', async (req, res) => {
  res.json(await db.job.findMany({ orderBy: { id: 'desc' }, take: 50 }));
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: 'Request failed' });
});

module.exports = app;
