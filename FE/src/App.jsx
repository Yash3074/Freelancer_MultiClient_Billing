import { useState, useEffect } from 'react';
import { ToastProvider } from './context/ToastContext.jsx';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { AppDataProvider } from './context/AppDataContext.jsx';

import LandingPage from './pages/LandingPage.jsx';
import AuthModal from './components/AuthModal.jsx';
import AppLayout from './components/AppLayout.jsx';

import DashboardPage from './pages/DashboardPage.jsx';
import AnalyticsPage from './pages/AnalyticsPage.jsx';
import CreateInvoicePage from './pages/CreateInvoicePage.jsx';
import InvoicesPage from './pages/InvoicesPage.jsx';
import ClientsPage from './pages/ClientsPage.jsx';
import ExpensesPage from './pages/ExpensesPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';

function TaxPulseApp() {
  const { isAuthenticated } = useAuth();
  const [viewMode, setViewMode] = useState(() => (isAuthenticated ? 'app' : 'landing'));
  const [activeTab, setActiveTab] = useState('dashboard');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');

  useEffect(() => {
    if (!isAuthenticated && viewMode === 'app') {
      setViewMode('landing');
    }
  }, [isAuthenticated, viewMode]);

  const openAuth = (mode = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'create-invoice':
        return <CreateInvoicePage onCreated={() => setActiveTab('invoices')} />;
      case 'invoices':
        return <InvoicesPage />;
      case 'clients':
        return <ClientsPage />;
      case 'expenses':
        return <ExpensesPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <>
      {viewMode === 'landing' || !isAuthenticated ? (
        <LandingPage
          onOpenAuth={openAuth}
          onGoToDashboard={() => setViewMode('app')}
        />
      ) : (
        <AppLayout
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onShowLanding={() => setViewMode('landing')}
        >
          {renderTab()}
        </AppLayout>
      )}

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={() => {
          setViewMode('app');
          setActiveTab('dashboard');
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppDataProvider>
          <TaxPulseApp />
        </AppDataProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
