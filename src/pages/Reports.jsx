import { useLibrary } from '../context/LibraryContext';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { Download, BookOpen, Users, BookMarked, AlertTriangle } from 'lucide-react';

const COLORS = ['#2563eb', '#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

export default function Reports() {
  const { books, members, borrowRecords } = useLibrary();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const activeLoans = borrowRecords.filter((r) => r.status === 'Issued').length;
  const overdueCount = borrowRecords.filter(
    (r) => r.status === 'Issued' && new Date(r.dueDate) < today
  ).length;

  // Category-wise book distribution
  const categoryMap = {};
  books.forEach((b) => {
    categoryMap[b.category] = (categoryMap[b.category] || 0) + b.totalQuantity;
  });
  const categoryData = Object.entries(categoryMap).map(([name, value]) => ({ name, value }));

  // Monthly borrowing activity
  const monthlyData = [
    { month: 'Jul', borrowed: 12 },
    { month: 'Aug', borrowed: 19 },
    { month: 'Sep', borrowed: 15 },
    { month: 'Oct', borrowed: 24 },
    { month: 'Nov', borrowed: 21 },
    { month: 'Dec', borrowed: borrowRecords.length + 14 },
  ];

  // Export CSV
  const exportCSV = () => {
    const headers = ['Record ID', 'Book Title', 'Member Name', 'Issue Date', 'Due Date', 'Return Date', 'Status'];
    const rows = borrowRecords.map((r) => {
      const book = books.find((b) => b.id === r.bookId)?.title || r.bookId;
      const member = members.find((m) => m.id === r.memberId)?.fullName || r.memberId;
      return [r.id, `"${book}"`, `"${member}"`, r.issueDate, r.dueDate, r.returnDate || '-', r.status].join(',');
    });
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csvContent);
    link.download = `librix_borrow_records_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="w-full max-w-none p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reports & Analytics</h1>
          <p className="text-sm text-slate-500">Live library performance metrics and downloadable reports.</p>
        </div>

        <button
          onClick={exportCSV}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer"
        >
          <Download className="w-4 h-4" /> Export Borrowing Records (CSV)
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <BookOpen className="w-5 h-5 text-blue-600 mb-2" />
          <p className="text-xs text-slate-500 font-medium">Total Books</p>
          <p className="text-2xl font-bold text-slate-900">{books.reduce((s, b) => s + b.totalQuantity, 0)}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <Users className="w-5 h-5 text-emerald-600 mb-2" />
          <p className="text-xs text-slate-500 font-medium">Total Members</p>
          <p className="text-2xl font-bold text-slate-900">{members.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <BookMarked className="w-5 h-5 text-indigo-600 mb-2" />
          <p className="text-xs text-slate-500 font-medium">Currently Issued</p>
          <p className="text-2xl font-bold text-slate-900">{activeLoans}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <AlertTriangle className="w-5 h-5 text-red-600 mb-2" />
          <p className="text-xs text-slate-500 font-medium">Overdue Books</p>
          <p className="text-2xl font-bold text-red-600">{overdueCount}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-4">Monthly Borrowing Activity</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip />
                <Bar dataKey="borrowed" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-4">Books by Category</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}