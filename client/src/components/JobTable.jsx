import { Fragment, useState } from 'react';

const time = (v) => new Date(v).toLocaleTimeString();

export default function JobTable({ jobs }) {
  const [open, setOpen] = useState(null);
  if (!jobs.length) return <p className="panel empty">No jobs here yet. Add one to see it move.</p>;
  return (
    <div className="panel scroll">
      <table>
        <thead><tr><th>Job</th><th>Task</th><th>Status</th><th>Attempts</th><th>Worker</th></tr></thead>
        <tbody>
          {jobs.map((j) => (
            <Fragment key={j.id}>
              <tr>
                <td><button className="link" aria-expanded={open === j.id}
                  onClick={() => setOpen(open === j.id ? null : j.id)}>#{j.id}</button></td>
                <td>{j.type}</td>
                <td><span className={`badge ${j.status}`}>{j.status.toLowerCase()}</span></td>
                <td>{j.attempts} of {j.maxAttempts}</td>
                <td>{j.lockedBy || '-'}</td>
              </tr>
              {open === j.id && (
                <tr className="detail"><td colSpan="5">
                  <p>Created {time(j.createdAt)}. Runs at {time(j.runAt)}. Updated {time(j.updatedAt)}.</p>
                  <p>Data: {JSON.stringify(j.payload)}</p>
                  {j.lastError && <p className="bad">Last error: {j.lastError}</p>}
                </td></tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
