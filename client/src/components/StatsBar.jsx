export default function StatsBar({ stats }) {
  const cards = [
    { label: 'Total Incidents', value: stats.total, tone: 'neutral' },
    { label: 'Active / Open', value: stats.open, tone: 'warning' },
    { label: 'Critical Active', value: stats.critical, tone: 'danger' },
    { label: 'Resolved', value: stats.resolved, tone: 'success' },
  ];

  return (
    <section className="stats-grid" aria-label="Incident Summary">
      {cards.map((card) => (
        <div key={card.label} className={`stat-card stat-${card.tone}`}>
          <span className="stat-label">{card.label}</span>
          <strong className="stat-value">{card.value}</strong>
        </div>
      ))}
    </section>
  );
}
