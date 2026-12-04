import { workTypeMeta } from '../utils/workTypes.js';

/** Category tiles with live counts, e.g. "Plumber 5". Clicking a tile expands its labour list. */
export default function WorkTypeGrid({ summary, selected, onSelect }) {
  const total = summary.reduce((sum, s) => sum + s.count, 0);

  return (
    <div className="worktype-grid" role="list">
      <button
        type="button"
        role="listitem"
        className={`worktype-card ${selected === null ? 'active' : ''}`}
        style={{ '--accent': '#4f46e5' }}
        onClick={() => onSelect(null)}
        aria-pressed={selected === null}
      >
        <span className="worktype-icon" aria-hidden="true">✨</span>
        <span className="worktype-label">All Workers</span>
        <span className="worktype-count">{total}</span>
      </button>

      {summary.map((s) => {
        const meta = workTypeMeta(s.workType);
        const isActive = selected === s.workType;
        return (
          <button
            key={s.workType}
            type="button"
            role="listitem"
            className={`worktype-card ${isActive ? 'active' : ''} ${s.count === 0 ? 'empty' : ''}`}
            style={{ '--accent': meta.color }}
            onClick={() => onSelect(isActive ? null : s.workType)}
            aria-pressed={isActive}
            title={s.count === 0 ? `No ${s.label.toLowerCase()}s in this area yet` : `Show ${s.label.toLowerCase()}s`}
          >
            <span className="worktype-icon" aria-hidden="true">{meta.icon}</span>
            <span className="worktype-label">{s.label}</span>
            <span className="worktype-count">{s.count}</span>
          </button>
        );
      })}
    </div>
  );
}
