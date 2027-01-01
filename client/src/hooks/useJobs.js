import { useCallback, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { API, api } from '../api';

export function useJobs() {
  const [jobs, setJobs] = useState([]);
  const [live, setLive] = useState(false);
  const [error, setError] = useState('');
  const load = useCallback(() => api('/jobs')
    .then((d) => { setJobs(d); setError(''); })
    .catch((e) => setError(e.message)), []);

  useEffect(() => {
    const socket = io(API);
    socket.on('connect', () => { setLive(true); load(); });
    socket.on('disconnect', () => setLive(false));
    socket.on('jobs:changed', load);
    load();
    return () => socket.disconnect();
  }, [load]);

  return { jobs, live, error, load };
}
