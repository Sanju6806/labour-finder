const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

export function formatPrice(value) {
  return inr.format(Number(value));
}

export function formatPriceRange(min, max, unitLabel) {
  const range = Number(min) === Number(max) ? formatPrice(min) : `${formatPrice(min)} - ${formatPrice(max)}`;
  return unitLabel ? `${range} ${unitLabel}` : range;
}

export function formatDistance(km) {
  if (km === undefined || km === null) return null;
  return km < 1 ? `${Math.round(km * 1000)} m away` : `${km.toFixed(1)} km away`;
}

export function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');
}

export function formatDate(iso) {
  return iso ? new Date(iso).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : '-';
}
