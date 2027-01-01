import { useState } from 'react';
import { api } from '../api';

const TYPES = { log: 'Write a log message', sleep: 'Short task (2s)', slow: 'Long task (20s)', fail: 'Failing task' };

export default function JobForm({ onCreated }) {
  const [type, setType] = useState('log');
  const [delay, setDelay] = useState(0);
  const [note, setNote] = useState('');

  async function submit(e) {
    e.preventDefault();
    try {
      const runAt = new Date(Date.now() + delay * 1000).toISOString();
      const job = await api('/jobs', { type, runAt, payload: { msg: 'from dashboard' } });
      setNote(`Added job ${job.id}`);
      onCreated();
    } catch (err) { setNote(err.message); }
  }

  return (
    <form className="panel form" onSubmit={submit}>
      <h2>New job</h2>
      <label>Task
        <select value={type} onChange={(e) => setType(e.target.value)}>
          {Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      <label>Start after (seconds)
        <input type="number" min="0" value={delay} onChange={(e) => setDelay(Number(e.target.value))} />
      </label>
      <button className="primary">Add job</button>
      <p role="status">{note}</p>
    </form>
  );
}
