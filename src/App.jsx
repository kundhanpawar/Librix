import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LibraryProvider, useLibrary } from './context/LibraryContext';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Books from './pages/Books';
import Members from './pages/Members';
import BorrowBooks from './pages/BorrowBooks';
import Returns from './pages/Returns';
import Overdue from './pages/Overdue';
import Reports from './pages/Reports';

function AppRoutes() {
  const { isAuthenticated, syncError } = useLibrary();

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="flex min-h-screen w-full bg-slate-50">
      <Sidebar />
      <main className="min-w-0 flex-1 overflow-y-auto">
        {syncError && (
          <div
            role="alert"
            className="mx-6 mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
          >
            {syncError}
          </div>
        )}
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/books" element={<Books />} />
          <Route path="/members" element={<Members />} />
          <Route path="/borrow" element={<BorrowBooks />} />
          <Route path="/returns" element={<Returns />} />
          <Route path="/overdue" element={<Overdue />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <LibraryProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </LibraryProvider>
  );
}