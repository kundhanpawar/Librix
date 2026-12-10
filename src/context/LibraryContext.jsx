import { createContext, useContext, useState, useEffect } from 'react';

const LibraryContext = createContext();

const INITIAL_BOOKS = [
  { id: 'BK-101', title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0132350884', category: 'Computer Science', publisher: 'Prentice Hall', year: 2008, totalQuantity: 5, availableQuantity: 3 },
  { id: 'BK-102', title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', isbn: '978-1449373320', category: 'Computer Science', publisher: "O'Reilly Media", year: 2017, totalQuantity: 4, availableQuantity: 2 },
  { id: 'BK-103', title: 'Atomic Habits', author: 'James Clear', isbn: '978-0735211292', category: 'Self-Help', publisher: 'Avery', year: 2018, totalQuantity: 6, availableQuantity: 5 },
  { id: 'BK-104', title: 'Deep Learning', author: 'Ian Goodfellow', isbn: '978-0262035613', category: 'AI & Data Science', publisher: 'MIT Press', year: 2016, totalQuantity: 3, availableQuantity: 2 },
  { id: 'BK-105', title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '978-0062316097', category: 'History', publisher: 'Harper', year: 2015, totalQuantity: 4, availableQuantity: 4 },
];

const INITIAL_MEMBERS = [
  { id: 'MEM-001', fullName: 'Aarav Sharma', email: 'aarav@reva.edu.in', phone: '9876543210', department: 'AI & Data Science', registrationDate: '2026-08-12' },
  { id: 'MEM-002', fullName: 'Priya Nair', email: 'priya@reva.edu.in', phone: '9876543211', department: 'Computer Science', registrationDate: '2026-09-01' },
  { id: 'MEM-003', fullName: 'Rohan Verma', email: 'rohan@reva.edu.in', phone: '9876543212', department: 'Electronics', registrationDate: '2026-10-05' },
];

const INITIAL_RECORDS = [
  { id: 'BRW-001', bookId: 'BK-101', memberId: 'MEM-001', issueDate: '2026-11-15', dueDate: '2026-11-29', returnDate: null, status: 'Issued' },
  { id: 'BRW-002', bookId: 'BK-102', memberId: 'MEM-002', issueDate: '2026-12-01', dueDate: '2026-12-15', returnDate: null, status: 'Issued' },
  { id: 'BRW-003', bookId: 'BK-104', memberId: 'MEM-003', issueDate: '2026-11-10', dueDate: '2026-11-24', returnDate: null, status: 'Issued' },
];

export function LibraryProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem('librix_auth') === 'true');
  const [books, setBooks] = useState(() => JSON.parse(localStorage.getItem('librix_books')) || INITIAL_BOOKS);
  const [members, setMembers] = useState(() => JSON.parse(localStorage.getItem('librix_members')) || INITIAL_MEMBERS);
  const [borrowRecords, setBorrowRecords] = useState(() => JSON.parse(localStorage.getItem('librix_records')) || INITIAL_RECORDS);
  const [fineRate, setFineRate] = useState(5); // ₹5 per overdue day

  useEffect(() => { localStorage.setItem('librix_books', JSON.stringify(books)); }, [books]);
  useEffect(() => { localStorage.setItem('librix_members', JSON.stringify(members)); }, [members]);
  useEffect(() => { localStorage.setItem('librix_records', JSON.stringify(borrowRecords)); }, [borrowRecords]);

  const login = (email, password) => {
    if (email === 'admin@librix.edu' && password === 'librix123') {
      setIsAuthenticated(true);
      localStorage.setItem('librix_auth', 'true');
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('librix_auth');
  };

  // Book CRUD
  const addBook = (book) => setBooks((prev) => [{ ...book, id: `BK-${Date.now().toString().slice(-4)}` }, ...prev]);
  const updateBook = (updated) => setBooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
  const deleteBook = (id) => setBooks((prev) => prev.filter((b) => b.id !== id));

  // Member CRUD
  const addMember = (member) => setMembers((prev) => [{ ...member, id: `MEM-${Date.now().toString().slice(-4)}`, registrationDate: new Date().toISOString().split('T')[0] }, ...prev]);
  const updateMember = (updated) => setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
  const deleteMember = (id) => setMembers((prev) => prev.filter((m) => m.id !== id));

  // Issue & Return
  const issueBook = ({ bookId, memberId, issueDate, dueDate }) => {
    const book = books.find((b) => b.id === bookId);
    if (!book || book.availableQuantity <= 0) return false;

    setBooks((prev) => prev.map((b) => (b.id === bookId ? { ...b, availableQuantity: b.availableQuantity - 1 } : b)));
    setBorrowRecords((prev) => [{ id: `BRW-${Date.now().toString().slice(-4)}`, bookId, memberId, issueDate, dueDate, returnDate: null, status: 'Issued' }, ...prev]);
    return true;
  };

  const returnBook = (recordId) => {
    const record = borrowRecords.find((r) => r.id === recordId);
    if (!record || record.status === 'Returned') return;

    setBorrowRecords((prev) => prev.map((r) => (r.id === recordId ? { ...r, status: 'Returned', returnDate: new Date().toISOString().split('T')[0] } : r)));
    setBooks((prev) => prev.map((b) => (b.id === record.bookId ? { ...b, availableQuantity: Math.min(b.totalQuantity, b.availableQuantity + 1) } : b)));
  };

  return (
    <LibraryContext.Provider value={{
      isAuthenticated, login, logout,
      books, addBook, updateBook, deleteBook,
      members, addMember, updateMember, deleteMember,
      borrowRecords, issueBook, returnBook,
      fineRate, setFineRate,
    }}>
      {children}
    </LibraryContext.Provider>
  );
}

export const useLibrary = () => useContext(LibraryContext);