import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from '@/lib/auth';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LoginPage from '@/pages/LoginPage';
import HomePage from '@/pages/HomePage';
import SubmitReviewPage from '@/pages/SubmitReviewPage';
import MyReviewsPage from '@/pages/MyReviewsPage';
import DashboardPage from '@/pages/DashboardPage';

type Page = 'home' | 'submit' | 'my-reviews' | 'dashboard';

function AppShell() {
  const { mode, loading } = useAuth();
  const [page, setPage] = useState<Page>('home');

  // Guard pages based on mode
  useEffect(() => {
    if (mode === 'student' && (page === 'dashboard')) setPage('home');
    if (mode === 'admin' && (page === 'submit' || page === 'my-reviews')) setPage('dashboard');
    if (!mode && (page === 'submit' || page === 'my-reviews' || page === 'dashboard')) setPage('home');
  }, [mode, page]);

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-100">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <div className="h-10 w-10 animate-spin rounded-full border-3 border-slate-200 border-t-blue-600" />
          <p className="text-sm">Loading…</p>
        </div>
      </div>
    );
  }

  // Not signed in → show login (with menu preview not accessible)
  if (!mode) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar current="home" onNavigate={() => {}} />
        <LoginPage />
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar current={page} onNavigate={setPage} />
      <main className="flex-1">
        {page === 'home' && <HomePage onReview={() => setPage('submit')} />}
        {page === 'submit' && mode === 'student' && <SubmitReviewPage />}
        {page === 'my-reviews' && mode === 'student' && <MyReviewsPage />}
        {page === 'dashboard' && mode === 'admin' && <DashboardPage />}
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
