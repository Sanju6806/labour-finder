import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { labourApi } from '../api/labourApi.js';
import { useGeolocation } from '../hooks/useGeolocation.js';
import { reverseGeocode } from '../utils/geocode.js';
import LocationBar from '../components/LocationBar.jsx';
import WorkTypeGrid from '../components/WorkTypeGrid.jsx';
import LabourCard from '../components/LabourCard.jsx';
import Spinner from '../components/Spinner.jsx';
import EmptyState from '../components/EmptyState.jsx';

const SORTERS = {
  distance: (a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0),
  rating: (a, b) => b.rating - a.rating,
  priceLow: (a, b) => Number(a.minPrice) - Number(b.minPrice),
  experience: (a, b) => b.experienceYears - a.experienceYears,
};

export default function HomePage() {
  const geo = useGeolocation();
  const [manualCity, setManualCity] = useState('');
  const [radiusKm, setRadiusKm] = useState(10);
  const [placeName, setPlaceName] = useState('');
  const [cities, setCities] = useState([]);

  const [summary, setSummary] = useState([]);
  const [labours, setLabours] = useState([]);
  const [selectedType, setSelectedType] = useState(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [loadingList, setLoadingList] = useState(false);
  const [error, setError] = useState(null);

  const [query, setQuery] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState('distance');

  // A chosen city always wins; otherwise use the device location once we have it.
  let mode = 'city';
  if (!manualCity && geo.status === 'granted') mode = 'location';
  if (!manualCity && geo.status === 'pending') mode = 'pending';

  const scope = useMemo(() => (mode === 'location'
    ? { lat: geo.coords.lat, lng: geo.coords.lng, radiusKm }
    : { city: manualCity }), [mode, geo.coords, radiusKm, manualCity]);
  const scopeKey = JSON.stringify(scope);

  useEffect(() => {
    const ctrl = new AbortController();
    labourApi.cities(ctrl.signal).then(setCities).catch(() => {});
    return () => ctrl.abort();
  }, []);

  useEffect(() => {
    if (!geo.coords) return;
    let cancelled = false;
    reverseGeocode(geo.coords.lat, geo.coords.lng).then((place) => {
      if (!cancelled && place) setPlaceName([place.area, place.city].filter(Boolean).join(', '));
    });
    return () => { cancelled = true; };
  }, [geo.coords]);

  useEffect(() => {
    setSortBy((s) => (mode !== 'location' && s === 'distance' ? 'rating' : s));
  }, [mode]);

  // Work type counts for the current area.
  useEffect(() => {
    if (mode === 'pending') return;
    const ctrl = new AbortController();
    setLoadingSummary(true);
    setError(null);
    labourApi.workTypeSummary(scope, ctrl.signal)
      .then(setSummary)
      .catch((e) => e.name !== 'AbortError' && setError(e.message))
      .finally(() => !ctrl.signal.aborted && setLoadingSummary(false));
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, scopeKey]);

  // Labour list for the current area and selected work type.
  useEffect(() => {
    if (mode === 'pending') return;
    const ctrl = new AbortController();
    setLoadingList(true);
    const load = mode === 'location'
      ? labourApi.nearby({ ...scope, workType: selectedType }, ctrl.signal)
      : labourApi.search({ city: scope.city, workType: selectedType, size: 100, sort: 'rating,desc' }, ctrl.signal)
        .then((page) => page.content);
    load
      .then(setLabours)
      .catch((e) => e.name !== 'AbortError' && setError(e.message))
      .finally(() => !ctrl.signal.aborted && setLoadingList(false));
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, scopeKey, selectedType]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return labours
      .filter((l) => !availableOnly || l.available)
      .filter((l) => !q || [l.fullName, l.area, l.city, ...(l.skills || [])]
        .some((v) => v && v.toLowerCase().includes(q)))
      .sort(SORTERS[sortBy]);
  }, [labours, query, availableOnly, sortBy]);

  const totalNearby = summary.reduce((sum, s) => sum + s.count, 0);
  const activeCategories = summary.filter((s) => s.count > 0).length;
  const selectedLabel = summary.find((s) => s.workType === selectedType)?.label;
  const areaText = mode === 'location' ? 'near you' : manualCity ? `in ${manualCity}` : 'across all cities';

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">Local • Skilled • Affordable</span>
            <h1>Find trusted workers <span className="highlight">near you</span></h1>
            <p>
              Carpenters, plumbers, electricians, painters and more, right in your neighbourhood.
              Compare experience and price ranges, then call them directly.
            </p>
            <div className="hero-actions">
              <a href="#browse" className="btn btn-light">Browse workers</a>
              <Link to="/register" className="btn btn-outline-light">Register as a labour</Link>
            </div>
          </div>
          <div className="hero-stats">
            <div className="stat"><strong>{totalNearby}</strong><span>workers {areaText}</span></div>
            <div className="stat"><strong>{activeCategories}</strong><span>types of work</span></div>
            <div className="stat"><strong>{cities.length}</strong><span>cities covered</span></div>
          </div>
        </div>
      </section>

      <div className="container" id="browse">
        {mode === 'pending' ? (
          <Spinner label="Detecting your location…" />
        ) : (
          <LocationBar
            mode={mode}
            placeName={placeName}
            geoStatus={geo.status}
            geoError={geo.error}
            onLocate={() => { setManualCity(''); geo.locate(); }}
            radiusKm={radiusKm}
            onRadiusChange={setRadiusKm}
            cities={cities}
            city={manualCity}
            onCityChange={setManualCity}
          />
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {mode !== 'pending' && (
          <>
            <section className="section">
              <div className="section-head">
                <h2>Browse by Work Type</h2>
                {loadingSummary && <span className="muted small">Updating…</span>}
              </div>
              <WorkTypeGrid summary={summary} selected={selectedType} onSelect={setSelectedType} />
            </section>

            <section className="section">
              <div className="section-head">
                <h2>{selectedLabel ? `${selectedLabel}s ${areaText}` : `All Workers ${areaText}`}</h2>
                <span className="muted small">{visible.length} shown</span>
              </div>

              <div className="filters">
                <input
                  type="search"
                  placeholder="Search by name, area or skill"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search workers"
                />
                <label className="checkbox">
                  <input type="checkbox" checked={availableOnly} onChange={(e) => setAvailableOnly(e.target.checked)} />
                  Available only
                </label>
                <label className="inline-field">
                  <span>Sort</span>
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                    {mode === 'location' && <option value="distance">Nearest</option>}
                    <option value="rating">Top rated</option>
                    <option value="priceLow">Lowest price</option>
                    <option value="experience">Most experienced</option>
                  </select>
                </label>
              </div>

              {loadingList ? (
                <Spinner label="Finding workers…" />
              ) : visible.length === 0 ? (
                <EmptyState
                  icon="🧐"
                  title={`No ${selectedLabel ? selectedLabel.toLowerCase() + 's' : 'workers'} found ${areaText}`}
                  message={mode === 'location'
                    ? 'Try a larger radius, another work type, or clear your filters.'
                    : 'Try another city or work type, or clear your filters.'}
                >
                  {mode === 'location' && radiusKm < 50 && (
                    <button type="button" className="btn btn-ghost" onClick={() => setRadiusKm(50)}>Search within 50 km</button>
                  )}
                  <Link to="/register" className="btn btn-primary">Offer your services</Link>
                </EmptyState>
              ) : (
                <div className="labour-grid">
                  {visible.map((l) => <LabourCard key={l.id} labour={l} />)}
                </div>
              )}
            </section>

            <section className="cta-banner">
              <div>
                <h2>Are you a skilled worker?</h2>
                <p>Create a free profile, set your own price range and get calls from customers nearby.</p>
              </div>
              <Link to="/register" className="btn btn-light">Register as a labour</Link>
            </section>
          </>
        )}
      </div>
    </>
  );
}
