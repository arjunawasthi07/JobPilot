import { useState } from 'react';
import { useJobs } from './hooks/useJobs';
import Pipeline from './components/Pipeline';
import JobForm from './components/JobForm';
import JobTable from './components/JobTable';

export default function App() {
  const { jobs, live, error, load } = useJobs();
  const [filter, setFilter] = useState(null);
  return (
    <>
      <header>
        <strong>JobPilot</strong>
        <span className={live ? 'conn on' : 'conn'}>{live ? 'Live' : 'Offline'}</span>
      </header>
      <main>
        <h1>Queue overview</h1>
        <p className="muted">Latest 50 jobs. Select a stage to filter.</p>
        {error && <p className="bad" role="alert">{error}</p>}
        <Pipeline jobs={jobs} filter={filter} onFilter={setFilter} />
        <div className="layout">
          <JobForm onCreated={load} />
          <JobTable jobs={filter ? jobs.filter((j) => j.status === filter) : jobs} />
        </div>
      </main>
    </>
  );
}
