import { useState, useMemo } from 'react';
import { useLibrary } from '../context/LibraryContext';
import {
  UserPlus, Search, Edit2, Trash2, Eye, X, Mail, Phone, Building2, BookOpen
} from 'lucide-react';

const EMPTY_FORM = {
  fullName: '',
  email: '',
  phone: '',
  department: 'Computer Science',
};

const DEPARTMENTS = [
  'AI & Data Science',
  'Computer Science',
  'Electronics',
  'Mechanical',
  'Civil',
  'Management',
  'Faculty',
];

export default function Members() {
  const { members, books, borrowRecords, addMember, updateMember, deleteMember } = useLibrary();

  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [selectedMember, setSelectedMember] = useState(null);

  const filteredMembers = useMemo(() => {
    const q = search.toLowerCase();
    return members.filter(
      (m) =>
        m.fullName.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q)
    );
  }, [members, search]);

  const getMemberRecords = (memberId) =>
    borrowRecords
      .filter((r) => r.memberId === memberId)
      .map((r) => ({ ...r, book: books.find((b) => b.id === r.bookId) }));

  const openAddModal = () => {
    setEditingMember(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (member) => {
    setEditingMember(member);
    setForm({ ...member });
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingMember) {
      updateMember(form);
    } else {
      addMember(form);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (member) => {
    if (window.confirm(`Remove member "${member.fullName}" (${member.id})?`)) {
      deleteMember(member.id);
      if (selectedMember?.id === member.id) setSelectedMember(null);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Member Management</h1>
          <p className="text-sm text-slate-500">Register library members and track their borrowing history.</p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer"
        >
          <UserPlus className="w-4 h-4" /> Register Member
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          placeholder="Search by name, email, department, or ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Members Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <th className="py-3.5 px-4">Member</th>
              <th className="py-3.5 px-4">Contact</th>
              <th className="py-3.5 px-4">Department</th>
              <th className="py-3.5 px-4">Registered</th>
              <th className="py-3.5 px-4">Active Loans</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredMembers.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-10 text-center text-slate-400">
                  No members found.
                </td>
              </tr>
            ) : (
              filteredMembers.map((member) => {
                const activeCount = borrowRecords.filter(
                  (r) => r.memberId === member.id && r.status === 'Issued'
                ).length;

                return (
                  <tr key={member.id} className="hover:bg-slate-50 transition">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-slate-900">{member.fullName}</p>
                      <p className="text-xs font-mono text-slate-500">{member.id}</p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      <p className="text-xs">{member.email}</p>
                      <p className="text-xs text-slate-400">{member.phone}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                        {member.department}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{member.registrationDate}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          activeCount > 0 ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {activeCount} Borrowed
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedMember(member)}
                          title="View Profile & History"
                          className="p-2 rounded-lg text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(member)}
                          title="Edit Member"
                          className="p-2 rounded-lg text-slate-600 hover:bg-amber-50 hover:text-amber-600 transition cursor-pointer"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(member)}
                          title="Delete Member"
                          className="p-2 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Member Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {editingMember ? 'Edit Member' : 'Register New Member'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                <select
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                >
                  {editingMember ? 'Save Changes' : 'Register'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Member Profile & Borrowing History Modal */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 space-y-5 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{selectedMember.fullName}</h2>
                <p className="text-xs font-mono text-slate-500">{selectedMember.id} • Joined {selectedMember.registrationDate}</p>
              </div>
              <button onClick={() => setSelectedMember(null)} className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
              <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl">
                <Mail className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="truncate">{selectedMember.email}</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl">
                <Phone className="w-4 h-4 text-blue-600 shrink-0" />
                <span>{selectedMember.phone}</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-xl">
                <Building2 className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="truncate">{selectedMember.department}</span>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600" /> Borrowing History
              </h3>
              <div className="space-y-2">
                {getMemberRecords(selectedMember.id).length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center bg-slate-50 rounded-xl">
                    No borrowing records yet.
                  </p>
                ) : (
                  getMemberRecords(selectedMember.id).map((rec) => (
                    <div key={rec.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-200 text-xs">
                      <div>
                        <p className="font-semibold text-slate-900">{rec.book?.title || rec.bookId}</p>
                        <p className="text-slate-500">Issued: {rec.issueDate} • Due: {rec.dueDate}</p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full font-semibold ${
                          rec.status === 'Returned'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {rec.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
