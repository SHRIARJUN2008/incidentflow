export default function FilterBar({ filters, onChange }) {
  return (
    <section className="filter-bar" aria-label="Filter Incidents">
      <input
        type="search"
        className="input search-input"
        placeholder="Search by title, service, assignee..."
        value={filters.search}
        onChange={(e) => onChange({ ...filters, search: e.target.value })}
      />

      <select
        className="select"
        aria-label="Filter by status"
        value={filters.status}
        onChange={(e) => onChange({ ...filters, status: e.target.value })}
      >
        <option value="all">All Statuses</option>
        <option value="open">Open</option>
        <option value="investigating">Investigating</option>
        <option value="mitigated">Mitigated</option>
        <option value="resolved">Resolved</option>
      </select>

      <select
        className="select"
        aria-label="Filter by severity"
        value={filters.severity}
        onChange={(e) => onChange({ ...filters, severity: e.target.value })}
      >
        <option value="all">All Severities</option>
        <option value="critical">Critical</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>

      <select
        className="select"
        aria-label="Sort incidents"
        value={filters.sort}
        onChange={(e) => onChange({ ...filters, sort: e.target.value })}
      >
        <option value="-createdAt">Newest First</option>
        <option value="createdAt">Oldest First</option>
        <option value="-updatedAt">Recently Updated</option>
      </select>
    </section>
  );
}
