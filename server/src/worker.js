require('dotenv').config();
const { claimJob, finishJob } = require('./queue');
const handlers = require('./handlers');

const workerId = `worker-${process.pid}`;

async function main() {
  console.log(`${workerId} is waiting for jobs`);
  while (true) {
    const job = await claimJob(workerId);
    if (!job) { await new Promise((r) => setTimeout(r, 1000)); continue; }
    console.log(`${workerId} took job ${job.id} (${job.type})`);
    try {
      await handlers[job.type](job.payload);
      await finishJob(job.id, workerId, { status: 'SUCCEEDED' });
    } catch (e) {
      // retries come in Step 5
      await finishJob(job.id, workerId, { status: 'DEAD', lastError: e.message });
      console.log(`job ${job.id} failed: ${e.message}`);
    }
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
