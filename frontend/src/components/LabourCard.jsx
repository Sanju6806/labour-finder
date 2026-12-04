import { useState } from 'react';
import { workTypeMeta } from '../utils/workTypes.js';
import { formatDate, formatDistance, formatPriceRange, initials } from '../utils/format.js';

export default function LabourCard({ labour }) {
  const [expanded, setExpanded] = useState(false);
  const meta = workTypeMeta(labour.workType);
  const detailsId = `labour-details-${labour.id}`;

  return (
    <article className={`labour-card ${expanded ? 'expanded' : ''}`} style={{ '--accent': meta.color }}>
      <div className="labour-head">
        <div className="avatar" aria-hidden="true">{initials(labour.fullName)}</div>
        <div className="labour-title">
          <h3>{labour.fullName}</h3>
          <div className="labour-sub">
            <span className="badge" style={{ background: `${meta.color}1a`, color: meta.color }}>
              {meta.icon} {labour.workTypeLabel}
            </span>
            <span className="rating" aria-label={`Rated ${labour.rating} out of 5`}>★ {labour.rating.toFixed(1)}</span>
          </div>
        </div>
        <span className={`status ${labour.available ? 'on' : 'off'}`}>
          {labour.available ? 'Available' : 'Busy'}
        </span>
      </div>

      <div className="labour-meta">
        <span>📍 {[labour.area, labour.city].filter(Boolean).join(', ')}</span>
        {formatDistance(labour.distanceKm) && <span>🧭 {formatDistance(labour.distanceKm)}</span>}
        <span>🧰 {labour.experienceYears} yrs exp</span>
      </div>

      <div className="labour-price">
        <span className="muted">Price range</span>
        <strong>{formatPriceRange(labour.minPrice, labour.maxPrice, labour.priceUnitLabel)}</strong>
      </div>

      {expanded && (
        <div className="labour-details" id={detailsId}>
          {labour.bio && <p>{labour.bio}</p>}
          {labour.skills?.length > 0 && (
            <div className="chips">
              {labour.skills.map((skill) => <span key={skill} className="chip">{skill}</span>)}
            </div>
          )}
          <dl className="detail-list">
            <div><dt>Experience</dt><dd>{labour.experienceYears} years</dd></div>
            <div><dt>Jobs completed</dt><dd>{labour.jobsCompleted}</dd></div>
            <div><dt>Phone</dt><dd>{labour.phone}</dd></div>
            <div><dt>Email</dt><dd>{labour.email}</dd></div>
            <div><dt>Member since</dt><dd>{formatDate(labour.createdAt)}</dd></div>
          </dl>
          <div className="card-actions">
            <a className="btn btn-primary" href={`tel:${labour.phone.replace(/\s+/g, '')}`}>Call now</a>
            <a className="btn btn-ghost" href={`mailto:${labour.email}`}>Send email</a>
          </div>
        </div>
      )}

      <button
        type="button"
        className="expand-toggle"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        aria-controls={detailsId}
      >
        {expanded ? 'Hide details ▲' : 'View details ▼'}
      </button>
    </article>
  );
}
