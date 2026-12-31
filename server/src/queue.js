const db = require('./db');

async function claimJob(workerId) {
  // a crashed job with no attempts left is dead
  await db.$executeRaw`
    UPDATE "Job" SET status = 'DEAD', "lockedBy" = NULL, "lockedUntil" = NULL,
      "lastError" = 'Worker stopped on the last attempt'
    WHERE status = 'RUNNING' AND "lockedUntil" < now() AT TIME ZONE 'UTC'
      AND attempts >= "maxAttempts"`;

  const rows = await db.$queryRaw`
    UPDATE "Job" SET status = 'RUNNING', attempts = attempts + 1,
      "lockedBy" = ${workerId},
      "lockedUntil" = (now() AT TIME ZONE 'UTC') + interval '30 seconds',
      "updatedAt" = now() AT TIME ZONE 'UTC'
    WHERE id = (
      SELECT id FROM "Job"
      WHERE (status = 'PENDING' AND "runAt" <= now() AT TIME ZONE 'UTC')
         OR (status = 'RUNNING' AND "lockedUntil" < now() AT TIME ZONE 'UTC')
      ORDER BY "runAt", id
      FOR UPDATE SKIP LOCKED
      LIMIT 1
    )
    RETURNING *`;
  return rows[0] ?? null;
}

const renewLock = (id, workerId) => db.job.updateMany({
  where: { id, lockedBy: workerId, status: 'RUNNING' },
  data: { lockedUntil: new Date(Date.now() + 30000) },
});

const finishJob = (id, workerId, data) => db.job.updateMany({
  where: { id, lockedBy: workerId, status: 'RUNNING' },
  data: { ...data, lockedBy: null, lockedUntil: null },
});

async function runJob(job, workerId, handlers) {
  const beat = setInterval(() => renewLock(job.id, workerId).catch(console.error), 10000);
  try {
    await handlers[job.type](job.payload);
    await finishJob(job.id, workerId, { status: 'SUCCEEDED', lastError: null });
  } catch (e) {
    const dead = job.attempts >= job.maxAttempts;
    await finishJob(job.id, workerId, {
      status: dead ? 'DEAD' : 'PENDING',
      runAt: new Date(Date.now() + 2 ** job.attempts * 1000),
      lastError: e.message,
    });
    console.log(`job ${job.id} attempt ${job.attempts} failed${dead ? ', now DEAD' : ', will retry'}`);
  } finally {
    clearInterval(beat);
  }
}

module.exports = { claimJob, runJob };
