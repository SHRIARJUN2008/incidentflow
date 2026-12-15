function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function IncidentList({ incidents, selectedId, onSelect, loading }) {
  if (loading) {
    return <div className="panel state-box">Loading incidents...</div>;
  }

  if (incidents.length === 0) {
    return (
      <div className="panel state-box">
        <p className="empty-title">No incidents match your filters</p>
        <p className="empty-sub">Adjust your search criteria or log a new incident to get started.</p>
      </div>
    );
  }

  return (
    <div className="incident-list">
      {incidents.map((item) => (
        <button
          key={item._id}
          type="button"
          className={`incident-card ${selectedId === item._id ? 'selected' : ''}`}
          onClick={() => onSelect(item)}
        >
          <div className="card-top">
            <span className={`badge badge-sev-${item.severity}`}>{item.severity}</span>
            <span className={`badge badge-status-${item.status}`}>{item.status}</span>
          </div>
          <h3 className="card-title">{item.title}</h3>
          <p className="card-desc">{item.description}</p>
          <div className="card-meta">
            <span>Service: <strong>{item.service}</strong></span>
            <span>Owner: <strong>{item.assignee}</strong></span>
            <span>{formatDate(item.createdAt)}</span>
          </div>
        </button>
      ))}
    </div>
  );
}
