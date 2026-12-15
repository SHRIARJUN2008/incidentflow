export default function Header({ onNewIncident }) {
  return (
    <header className="app-header">
      <div className="header-brand">
        <div className="brand-badge">IF</div>
        <div>
          <h1>IncidentFlow</h1>
          <p className="subtitle">Engineering Incident &amp; Triage Tracker</p>
        </div>
      </div>
      <button type="button" className="btn btn-primary" onClick={onNewIncident}>
        + Log Incident
      </button>
    </header>
  );
}
