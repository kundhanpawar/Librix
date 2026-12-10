import { useState } from 'react';
import { useLibrary } from '../context/LibraryContext';
import { Search, RotateCcw, CheckCircle2, Clock } from 'lucide-react';

export default function Returns() {
  const { books, members, borrowRecords, returnBook } = useLibrary();
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const activeLoans = borrowRecords
    .filter((r) => r.status === 'Issued')
    .map((record) => {
      const book = books.find((b) => b.id === record.bookId);
      const member = members.find((m) => m.id === record.memberId);
      const isOverdue = new Date(record.dueDate) < today;
      return { ...record, book, member, isOverdue };
    })
    .filter((item) => {
      const q = search.toLowerCase();
      return (
        item.id.toLowerCase().includes(q) ||
        item.book?.title.toLowerCase().includes(q) ||
        item.member?.fullName.toLowerCase().includes(q)
      );
    });

  const handleReturn = (recordId, bookTitle) => {
    returnBook(recordId);
    setToast(`"${bookTitle}" marked as returned and restocked.`);
    setTimeout(() => setToast(''), 3000);
  };

  return (
    <div className="w-full max-w-none p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Return Management</h1>
          <p className="text-sm text-slate-500">Process returned books and automatically update inventory.</p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search member, book, or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {toast && (
        <div className="flex items-center gap-2 p-4 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-sm font-medium">
          <CheckCircle2 className="w-5 h-5" /> {toast}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <th className="py-3.5 px-4">Record ID</th>
              <th className="py-3.5 px-4">Book</th>
              <th className="py-3.5 px-4">Member</th>
              <th className="py-3.5 px-4">Issue Date</th>
              <th className="py-3.5 px-4">Due Date</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {activeLoans.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-10 text-center text-slate-400">
                  No active issued books found.
                </td>
              </tr>
            ) : (
              activeLoans.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition">
                  <td className="py-3.5 px-4 font-mono text-xs text-slate-600">{item.id}</td>
                  <td className="py-3.5 px-4 font-semibold text-slate-900">{item.book?.title || 'Unknown Book'}</td>
                  <td className="py-3.5 px-4 text-slate-700">{item.member?.fullName || 'Unknown Member'}</td>
                  <td className="py-3.5 px-4 text-slate-600">{item.issueDate}</td>
                  <td className="py-3.5 px-4 text-slate-600">{item.dueDate}</td>
                  <td className="py-3.5 px-4">
                    {item.isOverdue ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                        <Clock className="w-3 h-3" /> Overdue
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                        Issued
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => handleReturn(item.id, item.book?.title)}
                      className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Return Book
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}