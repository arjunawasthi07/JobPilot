require('dotenv').config();
const { claimJob, runJob } = require('./queue');
const { notify } = require('./events');
const handlers = require('./handlers');

const workerId = `worker-${require('os').hostname()}-${process.pid}`;

async function main() {
  console.log(`${workerId} is waiting for jobs`);
  while (true) {
    const job = await claimJob(workerId);
    if (!job) { await new Promise((r) => setTimeout(r, 1000)); continue; }
    console.log(`${workerId} took job ${job.id} (${job.type}), attempt ${job.attempts}`);
    notify();
    await runJob(job, workerId, handlers);
    notify();
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
