import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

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

const bookFromRow = (row) => ({
  id: row.id,
  title: row.title,
  author: row.author,
  isbn: row.isbn,
  category: row.category,
  publisher: row.publisher || '',
  year: row.publication_year ?? new Date().getFullYear(),
  totalQuantity: row.total_quantity,
  availableQuantity: row.available_quantity,
});

const bookToRow = (book) => ({
  id: book.id,
  title: book.title,
  author: book.author,
  isbn: book.isbn,
  category: book.category,
  publisher: book.publisher || null,
  publication_year: Number(book.year),
  total_quantity: Number(book.totalQuantity),
  available_quantity: Number(book.availableQuantity),
});

const memberFromRow = (row) => ({
  id: row.id,
  fullName: row.full_name,
  email: row.email,
  phone: row.phone || '',
  department: row.department || '',
  registrationDate: row.registration_date,
});

const memberToRow = (member) => ({
  id: member.id,
  full_name: member.fullName,
  email: member.email,
  phone: member.phone || null,
  department: member.department || null,
  registration_date: member.registrationDate,
});

const recordFromRow = (row) => ({
  id: row.id,
  bookId: row.book_id,
  memberId: row.member_id,
  issueDate: row.issue_date,
  dueDate: row.due_date,
  returnDate: row.return_date,
  status: row.status,
});

const recordToRow = (record) => ({
  id: record.id,
  book_id: record.bookId,
  member_id: record.memberId,
  issue_date: record.issueDate,
  due_date: record.dueDate,
  return_date: record.returnDate,
  status: record.status,
});

const createId = (prefix) => {
  const suffix = globalThis.crypto?.randomUUID?.()
    || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return `${prefix}-${suffix}`;
};

const today = () => new Date().toISOString().split('T')[0];

export function LibraryProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem('librix_auth') === 'true');
  const [books, setBooks] = useState(() => JSON.parse(localStorage.getItem('librix_books')) || INITIAL_BOOKS);
  const [members, setMembers] = useState(() => JSON.parse(localStorage.getItem('librix_members')) || INITIAL_MEMBERS);
  const [borrowRecords, setBorrowRecords] = useState(() => JSON.parse(localStorage.getItem('librix_records')) || INITIAL_RECORDS);
  const [fineRate, setFineRate] = useState(5);
  const [syncError, setSyncError] = useState('');
  const [syncStatus, setSyncStatus] = useState(isSupabaseConfigured ? 'connecting' : 'local');
  const remoteEnabled = useRef(isSupabaseConfigured);
  const hasLocalChanges = useRef(false);
  const didStartRemoteLoad = useRef(false);

  useEffect(() => { localStorage.setItem('librix_books', JSON.stringify(books)); }, [books]);
  useEffect(() => { localStorage.setItem('librix_members', JSON.stringify(members)); }, [members]);
  useEffect(() => { localStorage.setItem('librix_records', JSON.stringify(borrowRecords)); }, [borrowRecords]);

  const fallbackToLocal = (operation, error) => {
    remoteEnabled.current = false;
    const detail = error instanceof Error ? error.message : error?.message || String(error);
    const message = `Supabase ${operation} failed (${detail}). Continuing with browser localStorage for this session.`;
    console.error(message, error);
    setSyncStatus('local');
    setSyncError(message);
  };

  useEffect(() => {
    if (!supabase || didStartRemoteLoad.current) return;
    didStartRemoteLoad.current = true;

    void (async () => {
      try {
        const [booksResult, membersResult, recordsResult] = await Promise.all([
          supabase.from('books').select('*').order('created_at', { ascending: false }),
          supabase.from('members').select('*').order('registration_date', { ascending: false }),
          supabase.from('borrow_records').select('*').order('issue_date', { ascending: false }),
        ]);
        const failedTables = [
          ['books', booksResult.error],
          ['members', membersResult.error],
          ['borrow_records', recordsResult.error],
        ].filter(([, error]) => error);

        if (failedTables.length) {
          const details = failedTables.map(([table, error]) => `${table}: ${error.message}`).join('; ');
          fallbackToLocal('initial data load', new Error(details));
          return;
        }

        if (hasLocalChanges.current) {
          fallbackToLocal('initial data load', new Error('Local edits occurred before the remote data load completed'));
          return;
        }

        setBooks(booksResult.data.map(bookFromRow));
        setMembers(membersResult.data.map(memberFromRow));
        setBorrowRecords(recordsResult.data.map(recordFromRow));
        setSyncStatus('supabase');
      } catch (error) {
        fallbackToLocal('initial data load', error);
      }
    })();
  }, []);

  const persistRemotely = async (operation, request) => {
    if (!supabase) return;

    try {
      await request(supabase);
      if (remoteEnabled.current) setSyncStatus('supabase');
    } catch (error) {
      fallbackToLocal(operation, error);
    }
  };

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

  const addBook = (book) => {
    const newBook = { ...book, id: createId('BK') };
    hasLocalChanges.current = true;
    setBooks((previous) => [newBook, ...previous]);
    void persistRemotely('book insert', async (client) => {
      const { error } = await client.from('books').insert(bookToRow(newBook));
      if (error) throw error;
    });
  };

  const updateBook = (updatedBook) => {
    hasLocalChanges.current = true;
    setBooks((previous) => previous.map((book) => (book.id === updatedBook.id ? updatedBook : book)));
    void persistRemotely('book update', async (client) => {
      const { data, error } = await client.from('books')
        .update(bookToRow(updatedBook))
        .eq('id', updatedBook.id)
        .select('id');
      if (error) throw error;
      if (!data?.length) throw new Error(`Book ${updatedBook.id} was not found in Supabase`);
    });
  };

  const deleteBook = (id) => {
    hasLocalChanges.current = true;
    setBooks((previous) => previous.filter((book) => book.id !== id));
    setBorrowRecords((previous) => previous.filter((record) => record.bookId !== id));
    void persistRemotely('book deletion', async (client) => {
      const { data, error } = await client.from('books').delete().eq('id', id).select('id');
      if (error) throw error;
      if (!data?.length) throw new Error(`Book ${id} was not found in Supabase`);
    });
  };

  const addMember = (member) => {
    const newMember = { ...member, id: createId('MEM'), registrationDate: today() };
    hasLocalChanges.current = true;
    setMembers((previous) => [newMember, ...previous]);
    void persistRemotely('member insert', async (client) => {
      const { error } = await client.from('members').insert(memberToRow(newMember));
      if (error) throw error;
    });
  };

  const updateMember = (updatedMember) => {
    hasLocalChanges.current = true;
    setMembers((previous) => previous.map((member) => (member.id === updatedMember.id ? updatedMember : member)));
    void persistRemotely('member update', async (client) => {
      const { data, error } = await client.from('members')
        .update(memberToRow(updatedMember))
        .eq('id', updatedMember.id)
        .select('id');
      if (error) throw error;
      if (!data?.length) throw new Error(`Member ${updatedMember.id} was not found in Supabase`);
    });
  };

  const deleteMember = (id) => {
    hasLocalChanges.current = true;
    setMembers((previous) => previous.filter((member) => member.id !== id));
    setBorrowRecords((previous) => previous.filter((record) => record.memberId !== id));
    void persistRemotely('member deletion', async (client) => {
      const { data, error } = await client.from('members').delete().eq('id', id).select('id');
      if (error) throw error;
      if (!data?.length) throw new Error(`Member ${id} was not found in Supabase`);
    });
  };

  const issueBook = ({ bookId, memberId, issueDate, dueDate }) => {
    const book = books.find((item) => item.id === bookId);
    if (!book || book.availableQuantity <= 0) return false;

    const updatedBook = { ...book, availableQuantity: book.availableQuantity - 1 };
    const record = {
      id: createId('BRW'),
      bookId,
      memberId,
      issueDate,
      dueDate,
      returnDate: null,
      status: 'Issued',
    };

    hasLocalChanges.current = true;
    setBooks((previous) => previous.map((item) => (item.id === bookId ? updatedBook : item)));
    setBorrowRecords((previous) => [record, ...previous]);
    void persistRemotely('book issue', async (client) => {
      const [updateResult, insertResult] = await Promise.all([
        client.from('books')
          .update({ available_quantity: updatedBook.availableQuantity })
          .eq('id', bookId)
          .eq('available_quantity', book.availableQuantity)
          .select('id'),
        client.from('borrow_records').insert(recordToRow(record)),
      ]);
      const updateError = updateResult.error
        || (!updateResult.data?.length ? new Error(`Book ${bookId} stock changed or was not found in Supabase`) : null);
      const insertError = insertResult.error;

      if (updateError || insertError) {
        const rollbackErrors = [];
        if (!updateError) {
          const { data, error } = await client.from('books')
            .update({ available_quantity: book.availableQuantity })
            .eq('id', bookId)
            .eq('available_quantity', updatedBook.availableQuantity)
            .select('id');
          if (error || !data?.length) rollbackErrors.push(error?.message || 'book stock changed');
        }
        if (!insertError) {
          const { error } = await client.from('borrow_records').delete().eq('id', record.id);
          if (error) rollbackErrors.push(error.message);
        }

        const errors = [updateError?.message, insertError?.message, ...rollbackErrors].filter(Boolean);
        throw new Error(errors.join('; '));
      }
    });
    return true;
  };

  const returnBook = (recordId) => {
    const record = borrowRecords.find((item) => item.id === recordId);
    if (!record || record.status === 'Returned') return;

    const book = books.find((item) => item.id === record.bookId);
    const updatedBook = book
      ? { ...book, availableQuantity: Math.min(book.totalQuantity, book.availableQuantity + 1) }
      : null;
    const returnDate = today();
    const updatedRecord = { ...record, status: 'Returned', returnDate };

    hasLocalChanges.current = true;
    setBorrowRecords((previous) => previous.map((item) => (item.id === recordId ? updatedRecord : item)));
    if (updatedBook) {
      setBooks((previous) => previous.map((item) => (item.id === book.id ? updatedBook : item)));
    }

    void persistRemotely('book return', async (client) => {
      const { data: returnedRows, error: returnError } = await client.from('borrow_records')
        .update({ status: 'Returned', return_date: returnDate })
        .eq('id', recordId)
        .eq('status', 'Issued')
        .select('id');
      if (returnError) throw returnError;
      if (!returnedRows?.length) throw new Error(`Borrow record ${recordId} was not found or is already returned in Supabase`);
      if (!updatedBook) return;

      const { data: updatedRows, error: updateError } = await client.from('books')
        .update({ available_quantity: updatedBook.availableQuantity })
        .eq('id', book.id)
        .eq('available_quantity', book.availableQuantity)
        .select('id');
      if (updateError || !updatedRows?.length) {
        const rollback = await client.from('borrow_records')
          .update({ status: 'Issued', return_date: null })
          .eq('id', recordId)
          .eq('status', 'Returned');
        if (rollback.error) {
          throw new Error(`Inventory update failed (${updateError?.message || 'book stock changed'}); return rollback failed (${rollback.error.message})`);
        }
        throw updateError || new Error(`Book ${book.id} stock changed or was not found in Supabase`);
      }
    });
  };

  return (
    <LibraryContext.Provider value={{
      isAuthenticated, login, logout,
      books, addBook, updateBook, deleteBook,
      members, addMember, updateMember, deleteMember,
      borrowRecords, issueBook, returnBook,
      fineRate, setFineRate,
      syncError, syncStatus,
    }}>
      {children}
    </LibraryContext.Provider>
  );
}

export const useLibrary = () => useContext(LibraryContext);
