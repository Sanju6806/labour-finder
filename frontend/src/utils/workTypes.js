/** Visual identity per work type code returned by labour-service. */
const META = {
  CARPENTER: { icon: '🪚', color: '#b45309' },
  PLUMBER: { icon: '🔧', color: '#0369a1' },
  ELECTRICIAN: { icon: '💡', color: '#ca8a04' },
  PAINTER: { icon: '🎨', color: '#c026d3' },
  MASON: { icon: '🧱', color: '#b91c1c' },
  WELDER: { icon: '🔥', color: '#ea580c' },
  MECHANIC: { icon: '🔩', color: '#475569' },
  AC_TECHNICIAN: { icon: '❄️', color: '#0891b2' },
  CLEANER: { icon: '🧹', color: '#16a34a' },
  GARDENER: { icon: '🌿', color: '#15803d' },
  PACKER_MOVER: { icon: '📦', color: '#7c3aed' },
  DRIVER: { icon: '🚗', color: '#1d4ed8' },
};

export function workTypeMeta(code) {
  return META[code] || { icon: '🛠️', color: '#4f46e5' };
}
