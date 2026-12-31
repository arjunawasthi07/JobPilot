const db = require('./db');

async function claimJob(workerId) {
  const rows = await db.$queryRaw`
    UPDATE "Job" SET status = 'RUNNING', attempts = attempts + 1,
      "lockedBy" = ${workerId},
      "lockedUntil" = (now() AT TIME ZONE 'UTC') + interval '30 seconds',
      "updatedAt" = now() AT TIME ZONE 'UTC'
    WHERE id = (
      SELECT id FROM "Job"
      WHERE status = 'PENDING' AND "runAt" <= now() AT TIME ZONE 'UTC'
      ORDER BY "runAt", id
      FOR UPDATE SKIP LOCKED
      LIMIT 1
    )
    RETURNING *`;
  return rows[0] ?? null;
}

const finishJob = (id, workerId, data) => db.job.updateMany({
  where: { id, lockedBy: workerId, status: 'RUNNING' },
  data: { ...data, lockedBy: null, lockedUntil: null },
});

module.exports = { claimJob, finishJob };
