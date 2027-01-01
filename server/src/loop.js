const { claimJob, runJob } = require('./queue');
const { notify } = require('./events');
const handlers = require('./handlers');

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function startWorker(workerId) {
  console.log(`${workerId} is waiting for jobs`);
  while (true) {
    try {
      const job = await claimJob(workerId);
      if (!job) { await wait(1000); continue; }
      console.log(`${workerId} took job ${job.id} (${job.type}), attempt ${job.attempts}`);
      notify();
      await runJob(job, workerId, handlers);
      notify();
    } catch (e) {
      console.error(e.message);
      await wait(3000);
    }
  }
}

module.exports = { startWorker };
