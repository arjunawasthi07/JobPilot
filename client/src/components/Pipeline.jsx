const STAGES = [['PENDING', 'Pending'], ['RUNNING', 'Running'], ['SUCCEEDED', 'Succeeded'], ['DEAD', 'Dead']];

export default function Pipeline({ jobs, filter, onFilter }) {
  return (
    <div className="pipeline">
      {STAGES.map(([key, label]) => (
        <button key={key} className="stage" aria-pressed={filter === key}
          onClick={() => onFilter(filter === key ? null : key)}>
          <strong>{jobs.filter((j) => j.status === key).length}</strong>
          {label}
        </button>
      ))}
    </div>
  );
}
