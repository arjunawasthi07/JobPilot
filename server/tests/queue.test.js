const request = require('supertest');
const app = require('../src/app');
const db = require('../src/db');
const { claimJob, runJob } = require('../src/queue');

beforeEach(() => db.job.deleteMany());
afterAll(() => db.$disconnect());

const add = (data = {}) => db.job.create({ data: { type: 'log', payload: {}, ...data } });
const past = () => new Date(Date.now() - 1000);

test('20 workers never claim the same job', async () => {
  for (let i = 0; i < 10; i++) await add();
  const got = await Promise.all(Array.from({ length: 20 }, (_, i) => claimJob(`w${i}`)));
  const ids = got.filter(Boolean).map((j) => j.id);
  expect(ids).toHaveLength(10);
  expect(new Set(ids).size).toBe(10);
});

test('a crashed job is taken over, and the old worker cannot overwrite it', async () => {
  await add();
  const first = await claimJob('A');
  await db.job.update({ where: { id: first.id }, data: { lockedUntil: past() } });
  const second = await claimJob('B');
  expect(second.id).toBe(first.id);
  expect(second.attempts).toBe(2);
  await runJob(first, 'A', { log: async () => {} });
  const now = await db.job.findUnique({ where: { id: first.id } });
  expect(now).toMatchObject({ status: 'RUNNING', lockedBy: 'B' });
});

test('a failing job waits, retries, then becomes DEAD', async () => {
  const { id } = await add({ type: 'fail', maxAttempts: 2 });
  const handlers = { fail: async () => { throw new Error('boom'); } };
  await runJob(await claimJob('A'), 'A', handlers);
  expect(await claimJob('A')).toBeNull();
  await db.job.update({ where: { id }, data: { runAt: past() } });
  await runJob(await claimJob('A'), 'A', handlers);
  const job = await db.job.findUnique({ where: { id } });
  expect(job).toMatchObject({ status: 'DEAD', attempts: 2, lastError: 'boom' });
});

test('the same idempotency key creates one job', async () => {
  const send = () => request(app).post('/api/jobs').send({ type: 'log', idempotencyKey: 'k1' });
  const [a, b] = await Promise.all([send(), send()]);
  expect(a.body.id).toBe(b.body.id);
  expect(await db.job.count()).toBe(1);
});
