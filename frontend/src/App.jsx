import { Link, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import HomePage from './pages/HomePage.jsx';
import RegisterLabourPage from './pages/RegisterLabourPage.jsx';
import EmptyState from './components/EmptyState.jsx';

export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/register" element={<RegisterLabourPage />} />
          <Route
            path="*"
            element={
              <div className="container">
                <EmptyState icon="🧭" title="Page not found" message="The page you opened does not exist.">
                  <Link to="/" className="btn btn-primary">Back to home</Link>
                </EmptyState>
              </div>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
