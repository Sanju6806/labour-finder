import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { labourApi } from '../api/labourApi.js';
import { forwardGeocode, reverseGeocode } from '../utils/geocode.js';
import { formatPriceRange } from '../utils/format.js';
import { workTypeMeta } from '../utils/workTypes.js';

const PRICE_UNITS = [
  { code: 'PER_HOUR', label: 'Per hour' },
  { code: 'PER_DAY', label: 'Per day' },
  { code: 'PER_JOB', label: 'Per job' },
];

const EMPTY = {
  fullName: '', phone: '', email: '', workType: '', experienceYears: '',
  minPrice: '', maxPrice: '', priceUnit: 'PER_HOUR', city: '', area: '', skills: '', bio: '',
};

function validate(f) {
  const e = {};
  if (!f.fullName.trim()) e.fullName = 'Enter your full name';
  if (!/^[+0-9][0-9 -]{6,18}$/.test(f.phone.trim())) e.phone = 'Enter a valid phone number';
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Enter a valid email address';
  if (!f.workType) e.workType = 'Choose the type of work you do';
  if (f.experienceYears === '' || f.experienceYears < 0 || f.experienceYears > 60) e.experienceYears = 'Between 0 and 60';
  if (f.minPrice === '' || Number(f.minPrice) < 0) e.minPrice = 'Enter your minimum price';
  if (f.maxPrice === '' || Number(f.maxPrice) < 0) e.maxPrice = 'Enter your maximum price';
  if (!e.minPrice && !e.maxPrice && Number(f.maxPrice) < Number(f.minPrice)) e.maxPrice = 'Must be at least the minimum price';
  if (!f.city.trim()) e.city = 'Enter your city';
  return e;
}

export default function RegisterLabourPage() {
  const [form, setForm] = useState(EMPTY);
  const [coords, setCoords] = useState(null);
  const [workTypes, setWorkTypes] = useState([]);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState(null);

  useEffect(() => {
    const ctrl = new AbortController();
    labourApi.workTypes(ctrl.signal).then(setWorkTypes)
      .catch((e) => e.name !== 'AbortError' && setFormError(e.message));
    return () => ctrl.abort();
  }, []);

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((errs) => ({ ...errs, [field]: undefined }));
  };

  const captureLocation = () => {
    if (!('geolocation' in navigator)) {
      setFormError('Your browser does not support location. Enter your city and area instead.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setCoords(c);
      const place = await reverseGeocode(c.lat, c.lng);
      if (place) {
        setForm((f) => ({ ...f, city: f.city || place.city || '', area: f.area || place.area || '' }));
      }
      setLocating(false);
    }, () => {
      setLocating(false);
      setFormError('Could not get your location. Enter your city and area and we will find it on the map.');
    }, { timeout: 10000 });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    const clientErrors = validate(form);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length) return;

    setSubmitting(true);
    try {
      let location = coords;
      if (!location) {
        location = (form.area && await forwardGeocode(`${form.area}, ${form.city}`)) || await forwardGeocode(form.city);
      }
      if (!location) {
        setFormError('We could not find that city on the map. Use "Use my current location" or check the spelling.');
        return;
      }
      const payload = {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        workType: form.workType,
        experienceYears: Number(form.experienceYears),
        minPrice: Number(form.minPrice),
        maxPrice: Number(form.maxPrice),
        priceUnit: form.priceUnit,
        city: form.city.trim(),
        area: form.area.trim() || null,
        latitude: location.lat,
        longitude: location.lng,
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
        bio: form.bio.trim() || null,
      };
      setCreated(await labourApi.register(payload));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (created) {
    const meta = workTypeMeta(created.workType);
    return (
      <div className="container narrow">
        <div className="success-card">
          <div className="success-icon" aria-hidden="true">🎉</div>
          <h1>You are registered, {created.fullName.split(' ')[0]}!</h1>
          <p className="muted">Customers near {created.area ? `${created.area}, ` : ''}{created.city} can now find and call you.</p>
          <div className="summary-box">
            <div><span className="muted">Work type</span><strong>{meta.icon} {created.workTypeLabel}</strong></div>
            <div><span className="muted">Price range</span><strong>{formatPriceRange(created.minPrice, created.maxPrice, created.priceUnitLabel)}</strong></div>
            <div><span className="muted">Profile id</span><strong>#{created.id}</strong></div>
            <div><span className="muted">Account id</span><strong>#{created.userId}</strong></div>
          </div>
          <div className="card-actions center">
            <Link to="/" className="btn btn-primary">See workers near you</Link>
            <button type="button" className="btn btn-ghost" onClick={() => { setCreated(null); setForm(EMPTY); setCoords(null); }}>
              Register another
            </button>
          </div>
        </div>
      </div>
    );
  }

  const field = (name, label, input, hint) => (
    <div className={`field ${errors[name] ? 'has-error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      {input}
      {errors[name] ? <span className="field-error">{errors[name]}</span> : hint && <span className="hint">{hint}</span>}
    </div>
  );

  return (
    <div className="container narrow">
      <div className="page-head">
        <h1>Register as a Labour</h1>
        <p className="muted">Create your free profile. Customers nearby will see your work type, experience and price range.</p>
      </div>

      <form className="card form" onSubmit={onSubmit} noValidate>
        {formError && <div className="alert alert-error" role="alert">{formError}</div>}

        <fieldset>
          <legend>Personal Details</legend>
          <div className="grid-2">
            {field('fullName', 'Full name', <input id="fullName" value={form.fullName} onChange={set('fullName')} autoComplete="name" />)}
            {field('phone', 'Phone number', <input id="phone" type="tel" value={form.phone} onChange={set('phone')} placeholder="+91 98765 43210" autoComplete="tel" />)}
            {field('email', 'Email', <input id="email" type="email" value={form.email} onChange={set('email')} autoComplete="email" />,
              'Used for your account. One profile per email.')}
          </div>
        </fieldset>

        <fieldset>
          <legend>Work Details</legend>
          <div className="worktype-picker" role="radiogroup" aria-label="Type of work">
            {workTypes.map((t) => {
              const meta = workTypeMeta(t.code);
              return (
                <button
                  type="button"
                  key={t.code}
                  role="radio"
                  aria-checked={form.workType === t.code}
                  className={`pick ${form.workType === t.code ? 'active' : ''}`}
                  style={{ '--accent': meta.color }}
                  onClick={() => set('workType')({ target: { value: t.code } })}
                >
                  <span aria-hidden="true">{meta.icon}</span> {t.label}
                </button>
              );
            })}
          </div>
          {errors.workType && <span className="field-error">{errors.workType}</span>}

          <div className="grid-2">
            {field('experienceYears', 'Years of experience', <input id="experienceYears" type="number" min="0" max="60" value={form.experienceYears} onChange={set('experienceYears')} />)}
            {field('priceUnit', 'I charge', (
              <select id="priceUnit" value={form.priceUnit} onChange={set('priceUnit')}>
                {PRICE_UNITS.map((u) => <option key={u.code} value={u.code}>{u.label}</option>)}
              </select>
            ))}
            {field('minPrice', 'Minimum price (₹)', <input id="minPrice" type="number" min="0" step="50" value={form.minPrice} onChange={set('minPrice')} />)}
            {field('maxPrice', 'Maximum price (₹)', <input id="maxPrice" type="number" min="0" step="50" value={form.maxPrice} onChange={set('maxPrice')} />)}
          </div>
          {field('skills', 'Skills', <input id="skills" value={form.skills} onChange={set('skills')} placeholder="Leak repair, Bathroom fitting, Water heater" />,
            'Separate skills with commas.')}
          {field('bio', 'About you', <textarea id="bio" rows="3" maxLength="1000" value={form.bio} onChange={set('bio')} placeholder="Tell customers about your work and what makes you reliable." />)}
        </fieldset>

        <fieldset>
          <legend>Where You Work</legend>
          <div className="location-pick">
            <button type="button" className="btn btn-ghost" onClick={captureLocation} disabled={locating}>
              {locating ? 'Locating…' : '📍 Use my current location'}
            </button>
            <span className="hint">
              {coords
                ? `Location captured (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`
                : 'Or just enter your city and area and we will place you on the map.'}
            </span>
          </div>
          <div className="grid-2">
            {field('city', 'City', <input id="city" value={form.city} onChange={set('city')} autoComplete="address-level2" />)}
            {field('area', 'Area / locality', <input id="area" value={form.area} onChange={set('area')} placeholder="e.g. Koramangala" />)}
          </div>
        </fieldset>

        <div className="form-actions">
          <Link to="/" className="btn btn-ghost">Cancel</Link>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Registering…' : 'Create my profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
