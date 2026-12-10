import { Link } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';
import {
  BookOpen, Users, BookMarked, AlertTriangle, Plus, BookPlus, RotateCcw
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const { books, members, borrowRecords } = useLibrary();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const totalBooks = books.reduce((sum, b) => sum + b.totalQuantity, 0);
  const issuedCount = borrowRecords.filter((r) => r.status === 'Issued').length;
  const overdueCount = borrowRecords.filter(
    (r) => r.status === 'Issued' && new Date(r.dueDate) < today
  ).length;

  const monthlyData = [
    { month: 'Jul', loans: 12 },
    { month: 'Aug', loans: 19 },
    { month: 'Sep', loans: 15 },
    { month: 'Oct', loans: 24 },
    { month: 'Nov', loans: 21 },
    { month: 'Dec', loans: borrowRecords.length + 14 },
  ];

  const recentActivity = borrowRecords.slice(0, 5).map((r) => ({
    ...r,
    bookTitle: books.find((b) => b.id === r.bookId)?.title || r.bookId,
    memberName: members.find((m) => m.id === r.memberId)?.fullName || r.memberId,
  }));

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-sm text-slate-500">Live overview of LIBRIX catalog, members, and circulation.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/borrow" className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition">
            <BookPlus className="w-4 h-4" /> Issue Book
          </Link>
          <Link to="/returns" className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition">
            <RotateCcw className="w-4 h-4" /> Process Return
          </Link>
          <Link to="/books" className="inline-flex items-center gap-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold px-3.5 py-2 rounded-xl transition">
            <Plus className="w-4 h-4" /> Add Book
          </Link>
        </div>
      </div>

      {/* Overdue Alert Banner */}
      {overdueCount > 0 && (
        <div className="flex items-center justify-between p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm">
          <div className="flex items-center gap-2.5 font-medium">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
            <span>
              <strong>{overdueCount} book(s)</strong> are currently overdue and accruing late fines.
            </span>
          </div>
          <Link to="/overdue" className="text-xs font-bold underline hover:text-red-950 shrink-0">
            View Overdue →
          </Link>
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-50 text-blue-600"><BookOpen className="w-6 h-6" /></div>
          <div>
            <p className="text-xs font-medium text-slate-500">Total Books</p>
            <p className="text-2xl font-bold text-slate-900">{totalBooks}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600"><Users className="w-6 h-6" /></div>
          <div>
            <p className="text-xs font-medium text-slate-500">Registered Members</p>
            <p className="text-2xl font-bold text-slate-900">{members.length}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600"><BookMarked className="w-6 h-6" /></div>
          <div>
            <p className="text-xs font-medium text-slate-500">Currently Issued</p>
            <p className="text-2xl font-bold text-slate-900">{issuedCount}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-red-50 text-red-600"><AlertTriangle className="w-6 h-6" /></div>
          <div>
            <p className="text-xs font-medium text-slate-500">Overdue Books</p>
            <p className="text-2xl font-bold text-red-600">{overdueCount}</p>
          </div>
        </div>
      </div>

      {/* Chart + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-4">Monthly Borrowing Trend</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip />
                <Bar dataKey="loans" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900">Recent Borrowing Activity</h2>
          <div className="space-y-3">
            {recentActivity.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-xs border-b border-slate-100 pb-2.5 last:border-0">
                <div>
                  <p className="font-semibold text-slate-900">{item.bookTitle}</p>
                  <p className="text-slate-500">{item.memberName} • Due {item.dueDate}</p>
                </div>
                <span className={`px-2 py-0.5 rounded-full font-semibold ${
                  item.status === 'Returned' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                }`}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}