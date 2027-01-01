require('dotenv').config();
const db = require('./src/db');
const { claimJob, runJob } = require('./src/queue');

const handlers = { bench: () => new Promise((r) => setTimeout(r, 50)) };
const TOTAL = 500;

async function run(workers) {
  await db.job.deleteMany({ where: { type: 'bench' } });
  await db.job.createMany({ data: Array.from({ length: TOTAL }, () => ({ type: 'bench', payload: {} })) });
  const start = Date.now();
  await Promise.all(Array.from({ length: workers }, async (_, i) => {
    let job;
    while ((job = await claimJob(`bench-${i}`))) await runJob(job, `bench-${i}`, handlers);
  }));
  const seconds = (Date.now() - start) / 1000;
  const done = await db.job.count({ where: { type: 'bench', status: 'SUCCEEDED', attempts: 1 } });
  console.log(`${workers} workers: ${(TOTAL / seconds).toFixed(0)} jobs/sec, ${done}/${TOTAL} ran exactly once`);
}

async function main() {
  for (const n of [1, 5, 10]) await run(n);
  await db.job.deleteMany({ where: { type: 'bench' } });
  await db.$disconnect();
}
main();
