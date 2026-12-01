import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import Layout from './components/layout/Layout';
import LexiMentisLanding from './components/landing/leximentis-landing';
import ServicesPage from './pages/ServicesPage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import HowItWorksPage from './pages/HowItWorks';
import DemoPage from './pages/AIDemo';
import BookingPage from './pages/BookingCalendar';
import CalculatorPage from './pages/CostSavingsCalculator';
import AboutPage from './pages/AboutPage';
import CaseManagementDashboard from './pages/CaseManagementDashboard';
import NotFoundPage from './pages/NotFoundPage';
import { ThemeProvider } from './context/ThemeContext';

// Single-page apps keep the previous scroll position on navigation; reset it.
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

function App() {
  return (
    <ThemeProvider>
      <div className="App">
        <Router>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<LexiMentisLanding />} />
              <Route path="services" element={<ServicesPage />} />
              <Route path="services/:slug" element={<ServiceDetailPage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="book" element={<BookingPage />} />
              {/* Workers' comp assistant showcase */}
              <Route path="how-it-works" element={<HowItWorksPage />} />
              <Route path="demo" element={<DemoPage />} />
              <Route path="calculator" element={<CalculatorPage />} />
              <Route path="case-management" element={<CaseManagementDashboard />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
          <Analytics />
        </Router>
      </div>
    </ThemeProvider>
  );
}

export default App;
