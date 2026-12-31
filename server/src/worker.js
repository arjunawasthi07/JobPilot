require('dotenv').config();
const { claimJob, runJob } = require('./queue');
const handlers = require('./handlers');

const workerId = `worker-${process.pid}`;

async function main() {
  console.log(`${workerId} is waiting for jobs`);
  while (true) {
    const job = await claimJob(workerId);
    if (!job) { await new Promise((r) => setTimeout(r, 1000)); continue; }
    console.log(`${workerId} took job ${job.id} (${job.type}), attempt ${job.attempts}`);
    await runJob(job, workerId, handlers);
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
