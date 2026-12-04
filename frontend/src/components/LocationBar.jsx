const RADII = [5, 10, 25, 50];

/**
 * Shows where we are searching and lets the user switch between "near me" and a chosen city.
 */
export default function LocationBar({
  mode, placeName, geoStatus, geoError, onLocate,
  radiusKm, onRadiusChange, cities, city, onCityChange,
}) {
  return (
    <div className="location-bar">
      <div className="location-current">
        <span className="pulse" aria-hidden="true" />
        {mode === 'location' ? (
          <span>Showing workers within <strong>{radiusKm} km</strong> of <strong>{placeName || 'your location'}</strong></span>
        ) : (
          <span>Showing workers in <strong>{city || 'all cities'}</strong></span>
        )}
      </div>

      <div className="location-controls">
        {mode === 'location' && (
          <label className="inline-field">
            <span>Radius</span>
            <select value={radiusKm} onChange={(e) => onRadiusChange(Number(e.target.value))}>
              {RADII.map((r) => <option key={r} value={r}>{r} km</option>)}
            </select>
          </label>
        )}

        <label className="inline-field">
          <span>City</span>
          <select
            value={mode === 'city' ? city : ''}
            onChange={(e) => onCityChange(e.target.value)}
          >
            <option value="">{mode === 'location' ? 'Near me' : 'All cities'}</option>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>

        <button type="button" className="btn btn-ghost btn-sm" onClick={onLocate} disabled={geoStatus === 'pending'}>
          {geoStatus === 'pending' ? 'Locating…' : '📍 Use my location'}
        </button>
      </div>

      {geoError && mode === 'city' && <p className="hint warn">{geoError} Pick a city instead, or allow location access and retry.</p>}
    </div>
  );
}
