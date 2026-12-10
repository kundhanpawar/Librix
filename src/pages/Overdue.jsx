import { useLibrary } from '../context/LibraryContext';
import { AlertTriangle, IndianRupee, RotateCcw } from 'lucide-react';

export default function Overdue() {
  const { books, members, borrowRecords, returnBook, fineRate, setFineRate } = useLibrary();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const overdueItems = borrowRecords
    .filter((r) => r.status === 'Issued' && new Date(r.dueDate) < today)
    .map((record) => {
      const due = new Date(record.dueDate);
      const overdueDays = Math.max(1, Math.floor((today - due) / (1000 * 60 * 60 * 24)));
      const fine = overdueDays * fineRate;
      const book = books.find((b) => b.id === record.bookId);
      const member = members.find((m) => m.id === record.memberId);
      return { ...record, book, member, overdueDays, fine };
    });

  const totalFines = overdueItems.reduce((sum, item) => sum + item.fine, 0);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Overdue & Fine Management</h1>
          <p className="text-sm text-slate-500">Automatically tracks late returns and calculates daily fines.</p>
        </div>

        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2 shadow-sm">
          <span className="text-xs font-semibold text-slate-600">Fine Rate (₹ / day):</span>
          <input
            type="number"
            min="1"
            value={fineRate}
            onChange={(e) => setFineRate(Math.max(1, Number(e.target.value)))}
            className="w-16 text-center font-bold text-blue-600 border border-slate-300 rounded-lg py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-center gap-4">
          <div className="p-3 bg-red-100 text-red-600 rounded-xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-red-600 uppercase">Overdue Books</p>
            <p className="text-2xl font-bold text-slate-900">{overdueItems.length}</p>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-center gap-4">
          <div className="p-3 bg-amber-100 text-amber-600 rounded-xl">
            <IndianRupee className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-amber-700 uppercase">Total Pending Fines</p>
            <p className="text-2xl font-bold text-slate-900">₹{totalFines}</p>
          </div>
        </div>
      </div>

      {/* Overdue Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <th className="py-3.5 px-4">Member</th>
              <th className="py-3.5 px-4">Book</th>
              <th className="py-3.5 px-4">Due Date</th>
              <th className="py-3.5 px-4">Overdue Days</th>
              <th className="py-3.5 px-4">Fine Amount</th>
              <th className="py-3.5 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {overdueItems.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-10 text-center text-emerald-600 font-medium">
                  All clear! No overdue books right now.
                </td>
              </tr>
            ) : (
              overdueItems.map((item) => (
                <tr key={item.id} className="hover:bg-red-50/40 transition">
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-slate-900">{item.member?.fullName}</p>
                    <p className="text-xs text-slate-500">{item.member?.email}</p>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-800">{item.book?.title}</td>
                  <td className="py-3.5 px-4 text-red-600 font-medium">{item.dueDate}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">
                      {item.overdueDays} days
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">₹{item.fine}</td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => returnBook(item.id)}
                      className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Collect & Return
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