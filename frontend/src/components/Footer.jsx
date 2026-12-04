export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <span>© {new Date().getFullYear()} LabourFinder</span>
        <span className="muted">Connecting local skilled workers with people who need them.</span>
      </div>
    </footer>
  );
}
