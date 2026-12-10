import { useState, useMemo } from 'react';
import { useLibrary } from '../context/LibraryContext';
import { BookPlus, CheckCircle2, AlertCircle, Sparkles, Calendar, User, BookOpen } from 'lucide-react';

export default function BorrowBooks() {
  const { books, members, borrowRecords, issueBook } = useLibrary();

  const today = new Date().toISOString().split('T')[0];
  const defaultDue = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [memberId, setMemberId] = useState('');
  const [bookId, setBookId] = useState('');
  const [issueDate, setIssueDate] = useState(today);
  const [dueDate, setDueDate] = useState(defaultDue);
  const [message, setMessage] = useState(null);

  const availableBooks = useMemo(
    () => books.filter((b) => b.availableQuantity > 0),
    [books]
  );

  // Smart recommendations based on selected member's borrowing history
  const recommendations = useMemo(() => {
    if (!memberId) return availableBooks.slice(0, 3);
    const memberHistory = borrowRecords.filter((r) => r.memberId === memberId);
    const borrowedBookIds = new Set(memberHistory.map((r) => r.bookId));
    const favCategories = new Set(
      memberHistory
        .map((r) => books.find((b) => b.id === r.bookId)?.category)
        .filter(Boolean)
    );

    const matched = availableBooks.filter(
      (b) => !borrowedBookIds.has(b.id) && favCategories.has(b.category)
    );
    return (matched.length > 0 ? matched : availableBooks).slice(0, 3);
  }, [memberId, books, borrowRecords, availableBooks]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!memberId || !bookId) {
      setMessage({ type: 'error', text: 'Please select both a member and an available book.' });
      return;
    }
    if (new Date(dueDate) <= new Date(issueDate)) {
      setMessage({ type: 'error', text: 'Due date must be after the issue date.' });
      return;
    }

    const success = issueBook({ bookId, memberId, issueDate, dueDate });
    if (success) {
      setMessage({ type: 'success', text: 'Book issued successfully! Inventory updated.' });
      setBookId('');
    } else {
      setMessage({ type: 'error', text: 'Could not issue book. Check stock availability.' });
    }
  };

  return (
    <div className="w-full max-w-none p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Issue a Book</h1>
        <p className="text-sm text-slate-500">Assign an available book to a registered library member.</p>
      </div>

      {message && (
        <div
          className={`flex items-center gap-2 p-4 rounded-xl text-sm font-medium ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Issue Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-5">
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
              <User className="w-4 h-4 text-blue-600" /> Select Member
            </label>
            <select
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">-- Choose a registered member --</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.fullName} ({m.id} • {m.department})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
              <BookOpen className="w-4 h-4 text-blue-600" /> Select Available Book
            </label>
            <select
              value={bookId}
              onChange={(e) => setBookId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">-- Choose an available book --</option>
              {availableBooks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} by {b.author} ({b.availableQuantity} left)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                <Calendar className="w-4 h-4 text-blue-600" /> Issue Date
              </label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                <Calendar className="w-4 h-4 text-blue-600" /> Return Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition cursor-pointer"
          >
            <BookPlus className="w-5 h-5" /> Confirm Book Issue
          </button>
        </form>

        {/* Smart Recommendations */}
        <div className="bg-slate-900 text-white rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-blue-400 font-semibold text-sm">
            <Sparkles className="w-4 h-4" /> Smart Recommendations
          </div>
          <p className="text-xs text-slate-400">
            {memberId
              ? 'Suggested books based on this member’s reading history.'
              : 'Select a member to personalize recommendations.'}
          </p>
          <div className="space-y-3">
            {recommendations.map((book) => (
              <div
                key={book.id}
                onClick={() => setBookId(book.id)}
                className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 cursor-pointer transition"
              >
                <p className="font-semibold text-sm text-white">{book.title}</p>
                <p className="text-xs text-slate-400">{book.author} • {book.category}</p>
                <span className="inline-block mt-2 text-[11px] font-medium px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300">
                  {book.availableQuantity} available — Click to select
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}