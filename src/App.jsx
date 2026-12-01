import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import Layout from './components/layout/Layout';
import LexiMentisLanding from './components/landing/leximentis-landing';
import ServicesPage from './pages/ServicesPage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import BookingPage from './pages/BookingCalendar';
import AboutPage from './pages/AboutPage';
import NotFoundPage from './pages/NotFoundPage';
import { ThemeProvider } from './context/ThemeContext';

const BillReviewDemo = lazy(() => import('./pages/BillReviewDemo'));
const DemosPage = lazy(() => import('./pages/DemosPage'));
const SmallFirmsPage = lazy(() => import('./pages/SmallFirmsPage'));
const ContractReviewDemo = lazy(() => import('./pages/ContractReviewDemo'));
const AnalyticsDemo = lazy(() => import('./pages/AnalyticsDemo'));
const RecordsDemo = lazy(() => import('./pages/RecordsDemo'));
const AskDemo = lazy(() => import('./pages/AskDemo'));
const HowItWorksPage = lazy(() => import('./pages/HowItWorks'));
const DemoPage = lazy(() => import('./pages/AIDemo'));
const CalculatorPage = lazy(() => import('./pages/CostSavingsCalculator'));
const CaseManagementDashboard = lazy(() => import('./pages/CaseManagementDashboard'));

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
          <Suspense fallback={<div className="min-h-screen bg-paper" aria-busy="true" />}>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<LexiMentisLanding />} />
              <Route path="demos" element={<DemosPage />} />
              <Route path="bill-review" element={<BillReviewDemo />} />
              <Route path="small-firms" element={<SmallFirmsPage />} />
              <Route path="contract-review" element={<ContractReviewDemo />} />
              <Route path="analytics" element={<AnalyticsDemo />} />
              <Route path="records" element={<RecordsDemo />} />
              <Route path="ask" element={<AskDemo />} />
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
          </Suspense>
          <Analytics />
        </Router>
      </div>
    </ThemeProvider>
  );
}

export default App;
