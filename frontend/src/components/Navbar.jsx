import { Link, NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" aria-label="LabourFinder home">
          <span className="brand-mark">🛠️</span>
          <span>Labour<strong>Finder</strong></span>
        </Link>
        <nav className="nav-links">
          <NavLink to="/" end className="nav-link">Find Workers</NavLink>
          <NavLink to="/register" className="btn btn-primary btn-sm">Register as labour</NavLink>
        </nav>
      </div>
    </header>
  );
}
