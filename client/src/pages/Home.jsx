import { useState, useEffect } from 'react';
import { BookOpen, LogOut, Trash2, Plus, X, Search } from 'lucide-react';

export default function LibraryApp() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [books, setBooks] = useState([]);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [currentBookId, setCurrentBookId] = useState(null);
  const [borrowDays, setBorrowDays] = useState('14');
  
  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentPhone, setStudentPhone] = useState('');

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      fetchBooks();
    }
  }, [isLoggedIn]);

  useEffect(() => {
    filterAndSearchBooks();
  }, [books, searchQuery, filterStatus]);

  const checkAuth = async () => {
    try {
      const res = await fetch(`${API_URL}/me`, {
        credentials: 'include'
      });
      if (res.ok) {
        const user = await res.json();
        setCurrentUser(user);
        setIsLoggedIn(true);
      }
    } catch (err) {
      console.error('Auth check failed:', err);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');

    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, password })
      });

      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        setIsLoggedIn(true);
        setUsername('');
        setPassword('');
      } else {
        const error = await res.json();
        setLoginError(error.error || 'Login failed');
      }
    } catch (err) {
      setLoginError('Connection error');
      console.error('Login error:', err);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/logout`, {
        method: 'POST',
        credentials: 'include'
      });
      setIsLoggedIn(false);
      setCurrentUser(null);
      setBooks([]);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const fetchBooks = async () => {
    try {
      const res = await fetch(`${API_URL}/books`, {
        credentials: 'include'
      });
      if (res.ok) {
        const data = await res.json();
        setBooks(data);
      }
    } catch (err) {
      console.error('Error fetching books:', err);
    }
  };

  const filterAndSearchBooks = () => {
    let result = books;

    if (filterStatus === 'available') {
      result = result.filter(b => b.available);
    } else if (filterStatus === 'borrowed') {
      result = result.filter(b => !b.available);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(b =>
        b.title.toLowerCase().includes(query) ||
        b.author.toLowerCase().includes(query)
      );
    }

    setFilteredBooks(result);
  };

  const addBook = async () => {
    if (!title.trim() || !author.trim()) return;

    try {
      const res = await fetch(`${API_URL}/books`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ title, author })
      });
      const newBook = await res.json();
      setBooks([...books, newBook]);
      setTitle('');
      setAuthor('');
    } catch (err) {
      console.error('Error adding book:', err);
    }
  };

  const borrowBook = async () => {
    if (!studentName.trim() || !studentId.trim() || !studentEmail.trim() || !studentPhone.trim()) {
      alert('Please fill in all fields');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/books/${currentBookId}/borrow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          student_name: studentName,
          student_id: studentId,
          student_email: studentEmail,
          student_phone: studentPhone,
          days: parseInt(borrowDays)
        })
      });
      const updatedBook = await res.json();
      setBooks(books.map(b => b.id === currentBookId ? updatedBook : b));
      closeModal();
    } catch (err) {
      console.error('Error borrowing book:', err);
    }
  };

  const returnBook = async (bookId) => {
    try {
      const res = await fetch(`${API_URL}/books/${bookId}/return`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });
      const updatedBook = await res.json();
      setBooks(books.map(b => b.id === bookId ? updatedBook : b));
    } catch (err) {
      console.error('Error returning book:', err);
    }
  };

  const deleteBook = async (bookId) => {
    try {
      await fetch(`${API_URL}/books/${bookId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      setBooks(books.filter(b => b.id !== bookId));
    } catch (err) {
      console.error('Error deleting book:', err);
    }
  };

  const openModal = (bookId) => {
    setCurrentBookId(bookId);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setStudentName('');
    setStudentId('');
    setStudentEmail('');
    setStudentPhone('');
    setBorrowDays('14');
    setCurrentBookId(null);
  };

  // Login Page
  if (!isLoggedIn) {
    return (
      <div className="w-screen min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Login Card */}
          <form className="bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 rounded-3xl shadow-2xl p-8 border border-blue-400/30 backdrop-blur-sm">
            <div className="flex justify-center mb-8">
              <div className="p-4 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl shadow-2xl">
                <BookOpen className="w-10 h-10 text-white" />
              </div>
            </div>

            <h1 className="text-4xl font-black text-center bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent mb-2">
              Library
            </h1>
            <p className="text-center text-blue-300 text-lg mb-8 font-semibold">Management System</p>

            {loginError && (
              <div className="bg-red-600/20 border border-red-500/50 rounded-xl p-4 mb-6 text-red-300 text-sm font-semibold">
                ⚠️ {loginError}
              </div>
            )}

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-cyan-300 font-bold mb-2">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="w-full px-4 py-3 rounded-xl bg-white/10 text-white placeholder-white/50 border border-blue-400/30 focus:outline-none focus:ring-2 focus:ring-cyan-300 font-semibold"
                />
              </div>

              <div>
                <label className="block text-cyan-300 font-bold mb-2">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-4 py-3 rounded-xl bg-white/10 text-white placeholder-white/50 border border-blue-400/30 focus:outline-none focus:ring-2 focus:ring-cyan-300 font-semibold"
                />
              </div>
            </div>

            <button
              onClick={handleLogin}
              className="my-4 w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-6 py-3 rounded-xl font-bold hover:from-cyan-400 hover:to-blue-400 transition shadow-lg transform hover:scale-105"
            >
              Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Main App
  return (
    <div className="w-screen min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 p-8">
      <div className="w-full max-w-7xl mx-auto">
        {/* Header with Logout */}
        <div className="flex justify-between items-center mb-12">
          <div>
            <div className="flex items-center gap-4 mb-6">
              <div className="p-4 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl shadow-2xl animate-bounce">
                <BookOpen className="w-10 h-10 text-white" />
              </div>
              <div>
                <h1 className="text-5xl font-black bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Library Management
                </h1>
                <p className="text-blue-300 text-lg mt-2">Welcome, {currentUser?.username}!</p>
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-700 text-white px-6 py-3 rounded-xl font-bold hover:from-red-500 hover:to-red-600 transition shadow-lg"
          >
            <LogOut className="w-5 h-5" /> Logout
          </button>
        </div>

        {/* Add Book Section */}
        <div className="bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 rounded-2xl shadow-2xl p-8 backdrop-blur-sm border border-cyan-400/30 mb-8">
          <h2 className="text-2xl font-bold text-white mb-5 flex items-center gap-2">
            <Plus className="w-6 h-6" /> Add New Book
          </h2>
          <div className="flex gap-4 flex-wrap">
            <input
              type="text"
              placeholder="Book Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="flex-1 min-w-48 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-300 bg-white/10 text-white placeholder-white/50 font-semibold border border-white/20"
            />
            <input
              type="text"
              placeholder="Author"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="flex-1 min-w-48 px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-300 bg-white/10 text-white placeholder-white/50 font-semibold border border-white/20"
            />
            <button
              onClick={addBook}
              className="text-white flex items-center gap-2 bg-cyan-400 text-slate-950 px-8 py-3 rounded-xl hover:bg-cyan-300 transition font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <Plus className="w-6 h-6" /> Add
            </button>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="bg-gradient-to-r from-blue-600/40 to-purple-600/40 rounded-2xl p-6 mb-8 backdrop-blur-md border border-blue-400/30">
          <div className="flex gap-4 flex-wrap items-center">
            <div className="flex-1 min-w-64 relative">
              <Search className="absolute left-4 top-3.5 w-5 h-5 text-cyan-300" />
              <input
                type="text"
                placeholder="Search by title or author..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl bg-white/10 text-white placeholder-white/50 font-semibold border border-white/20 focus:outline-none focus:ring-2 focus:ring-cyan-300"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setFilterStatus('all')}
                className={`text-white px-6 py-3 rounded-xl font-bold transition ${filterStatus === 'all' ? 'bg-cyan-400 text-slate-950' : 'bg-white/10 text-white border border-white/20 hover:bg-white/20'}`}
              >
                All
              </button>
              <button
                onClick={() => setFilterStatus('available')}
                className={`px-6 py-3 rounded-xl font-bold transition ${filterStatus === 'available' ? 'bg-green-500 text-white' : 'bg-white/10 text-white border border-white/20 hover:bg-white/20'}`}
              >
                Available
              </button>
              <button
                onClick={() => setFilterStatus('borrowed')}
                className={`px-6 py-3 rounded-xl font-bold transition ${filterStatus === 'borrowed' ? 'bg-orange-500 text-white' : 'bg-white/10 text-white border border-white/20 hover:bg-white/20'}`}
              >
                Borrowed
              </button>
            </div>
          </div>
        </div>

        {/* Books Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredBooks.map((book) => (
            <div
              key={book.id}
              className="bg-gradient-to-br from-blue-500/20 via-purple-500/10 to-cyan-500/20 rounded-2xl shadow-2xl p-7 hover:shadow-3xl transition transform hover:scale-105 duration-300 min-h-96 flex flex-col border border-blue-400/20 backdrop-blur-sm"
            >
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-cyan-300 mb-2 line-clamp-2">{book.title}</h3>
                <p className="text-blue-200 text-lg font-semibold mb-6">✍️ {book.author}</p>

                <div className="mb-6">
                  {book.available ? (
                    <div className="inline-block bg-gradient-to-r from-green-400 to-emerald-400 text-slate-950 px-4 py-2 rounded-full text-lg font-bold shadow-lg">
                      Available
                    </div>
                  ) : (
                    <div className="bg-gradient-to-br from-blue-500/30 to-purple-500/30 rounded-xl p-4 border border-blue-300/30 backdrop-blur-sm">
                      <div className="inline-block bg-gradient-to-r from-orange-500 to-red-500 text-white px-3 py-1 rounded-full text-sm font-bold mb-3">
                        Borrowed
                      </div>
                      <p className="text-cyan-300 font-bold text-sm mb-2">👤 {book.borrowed_by}</p>
                      <p className="text-blue-200 font-bold text-sm">📅 Due: {book.due_date}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3 flex-wrap">
                {book.available ? (
                  <button
                    onClick={() => openModal(book.id)}
                    className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-4 py-3 rounded-xl text-sm font-bold hover:from-cyan-400 hover:to-blue-400 transition shadow-lg transform hover:scale-105"
                  >
                    Borrow
                  </button>
                ) : (
                  <button
                    onClick={() => returnBook(book.id)}
                    className="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-3 rounded-xl text-sm font-bold hover:from-green-400 hover:to-emerald-400 transition shadow-lg transform hover:scale-105"
                  >
                    Return
                  </button>
                )}
                <button
                  onClick={() => deleteBook(book.id)}
                  className="bg-gradient-to-r from-red-600 to-red-700 text-white p-3 rounded-xl hover:from-red-500 hover:to-red-600 transition shadow-lg transform hover:scale-105"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredBooks.length === 0 && (
          <div className="text-center py-20">
            <p className="text-4xl mb-4">📚</p>
            <p className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              No books found!
            </p>
            <p className="text-blue-300 text-lg mt-2">Try adjusting your search or filters</p>
          </div>
        )}
      </div>

      {/* Borrow Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 rounded-3xl shadow-2xl p-8 w-full max-w-md border border-blue-400/30">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Borrow Book
              </h2>
              <button
                onClick={closeModal}
                className="bg-red-600/20 hover:bg-red-600/40 p-2 rounded-full transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-cyan-300 font-bold mb-2">Student Name</label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Enter student name"
                  className="w-full px-4 py-3 rounded-xl bg-white/10 text-white placeholder-white/50 border border-blue-400/30 focus:outline-none focus:ring-2 focus:ring-cyan-300 font-semibold"
                />
              </div>

              <div>
                <label className="block text-cyan-300 font-bold mb-2">Student ID</label>
                <input
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="Enter student ID"
                  className="w-full px-4 py-3 rounded-xl bg-white/10 text-white placeholder-white/50 border border-blue-400/30 focus:outline-none focus:ring-2 focus:ring-cyan-300 font-semibold"
                />
              </div>

              <div>
                <label className="block text-cyan-300 font-bold mb-2">Email</label>
                <input
                  type="email"
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  placeholder="Enter email"
                  className="w-full px-4 py-3 rounded-xl bg-white/10 text-white placeholder-white/50 border border-blue-400/30 focus:outline-none focus:ring-2 focus:ring-cyan-300 font-semibold"
                />
              </div>

              <div>
                <label className="block text-cyan-300 font-bold mb-2">Phone Number</label>
                <input
                  type="tel"
                  value={studentPhone}
                  onChange={(e) => setStudentPhone(e.target.value)}
                  placeholder="Enter phone number"
                  className="w-full px-4 py-3 rounded-xl bg-white/10 text-white placeholder-white/50 border border-blue-400/30 focus:outline-none focus:ring-2 focus:ring-cyan-300 font-semibold"
                />
              </div>

              <div>
                <label className="block text-cyan-300 font-bold mb-2">Duration (Days)</label>
                <select
                  value={borrowDays}
                  onChange={(e) => setBorrowDays(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 text-white border border-blue-400/30 focus:outline-none focus:ring-2 focus:ring-cyan-300 font-bold"
                >
                  <option value="7" className='text-black'>7 days</option>
                  <option value="14" className='text-black'>14 days</option>
                  <option value="21" className='text-black'>21 days</option>
                  <option value="30" className='text-black'>30 days</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={borrowBook}
                className="flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-6 py-3 rounded-xl font-bold hover:from-cyan-400 hover:to-blue-400 transition shadow-lg"
              >
                Confirm
              </button>
              <button
                onClick={closeModal}
                className="flex-1 bg-gradient-to-r from-slate-700 to-slate-800 text-white px-6 py-3 rounded-xl font-bold hover:from-slate-600 hover:to-slate-700 transition shadow-lg"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}