import React, { useState } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import {
  Search,
  BookOpen,
  Filter,
  Calendar,
  AlertTriangle,
  Clock,
  Sparkles,
  CheckCircle,
  MapPin,
  BookmarkPlus,
  Info,
  ArrowRight,
  TrendingUp,
  Award
} from 'lucide-react';
import StatusBadge from '../Common/StatusBadge';
import FineBadge from '../Common/FineBadge';
import RequestModal from './RequestModal';
import { formatDate, getDaysRemaining, calculateFine, calculateOverdueDays } from '../../utils/dateUtils';

export default function StudentDashboard() {
  const { books, requests, currentStudent } = useLibrary();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState('all'); // 'all', 'available-only'
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [selectedBookForRequest, setSelectedBookForRequest] = useState(null);
  const [activeTab, setActiveTab] = useState('catalog'); // 'catalog' | 'my-loans'

  // Student's specific requests & loans
  const myRequests = requests.filter((r) => r.studentRoll === currentStudent.roll);
  const myActiveLoans = myRequests.filter((r) => r.status === 'issued');
  const myPendingRequests = myRequests.filter((r) => r.status === 'pending' || r.status === 'ready');
  const myOverdueLoans = myActiveLoans.filter((r) => calculateOverdueDays(r.dueDate) > 0);
  const totalFineOwed = myActiveLoans.reduce((acc, curr) => acc + calculateFine(curr.dueDate), 0);

  // Categories list
  const categories = ['All', 'Computer Science', 'Artificial Intelligence', 'Software Engineering', 'Information Technology', 'Electronics', 'Mechanical', 'Applied Sciences'];

  // Filter books
  const filteredBooks = books.filter((book) => {
    const matchesQuery =
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.isbn.includes(searchQuery) ||
      book.department.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' || book.category.toLowerCase() === selectedCategory.toLowerCase();

    const matchesAvailability =
      availabilityFilter === 'all' || (availabilityFilter === 'available-only' && book.availableCopies > 0);

    return matchesQuery && matchesCategory && matchesAvailability;
  });

  const handleOpenRequest = (book = null) => {
    setSelectedBookForRequest(book);
    setIsRequestModalOpen(true);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Student Welcome & Top Stats Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950/40 to-slate-900 border border-slate-800 p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 rounded-full bg-blue-600/10 blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/3 -mb-12 w-64 h-64 rounded-full bg-amber-500/10 blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              PIET Jaipur Student Library Portal
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight font-['Outfit']">
              Welcome, {currentStudent.name}!
            </h1>
            <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
              Find, borrow and manage your academic textbooks. Request books online, get notified when they are ready at the counter, and track return deadlines.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span className="font-mono bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700/60 text-slate-300">
                Roll: {currentStudent.roll}
              </span>
              <span className="bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700/60 text-slate-300">
                {currentStudent.branch} • {currentStudent.year}
              </span>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-lg">
              <div className="text-xs text-slate-400 font-medium">Active Borrowed</div>
              <div className="text-2xl font-black text-white mt-1">{myActiveLoans.length}</div>
              <div className="text-[11px] text-blue-400 mt-1 font-medium">In your possession</div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-lg">
              <div className="text-xs text-slate-400 font-medium">Pending Requests</div>
              <div className="text-2xl font-black text-amber-400 mt-1">{myPendingRequests.length}</div>
              <div className="text-[11px] text-slate-400 mt-1">Under preparation</div>
            </div>

            <div className={`col-span-2 sm:col-span-1 rounded-2xl p-4 shadow-lg border ${
              totalFineOwed > 0
                ? 'bg-rose-950/40 border-rose-800/50 text-rose-200'
                : 'bg-slate-900/80 border-slate-800 text-slate-100'
            }`}>
              <div className="text-xs font-medium text-slate-400">Total Accrued Fine</div>
              <div className={`text-2xl font-black mt-1 ${totalFineOwed > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                ${totalFineOwed.toFixed(0)}
              </div>
              <div className="text-[11px] mt-1 font-medium">
                {totalFineOwed > 0 ? `${myOverdueLoans.length} overdue ($1/day)` : 'No pending fines'}
              </div>
            </div>
          </div>
        </div>

          {/* Overdue Warning Banner if any */}
        {myOverdueLoans.length > 0 && (
          <div className="mt-6 p-4 rounded-2xl bg-rose-950/50 border border-rose-500/40 flex items-start gap-3 text-rose-200">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5 animate-bounce" />
            <div className="flex-1 text-xs sm:text-sm">
              <span className="font-bold text-white">Overdue Alert: </span>
              You have {myOverdueLoans.length} overdue book(s) past the return deadline. A fine of <strong>$1 per passing day</strong> is currently accruing. Please return them to the PIET Library counter promptly!
            </div>
            <button
              onClick={() => setActiveTab('my-loans')}
              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shrink-0 transition"
            >
              View Overdue Books
            </button>
          </div>
        )}
      </div>

      {/* Main Tab Navigation */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'catalog'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Available Books Catalog</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-white/20 text-white">
              {books.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('my-loans')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all relative ${
              activeTab === 'my-loans'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <BookmarkPlus className="w-4 h-4" />
            <span>My Loans & Requests</span>
            {myRequests.length > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-blue-400 font-bold border border-blue-500/30">
                {myRequests.length}
              </span>
            )}
            {myOverdueLoans.length > 0 && (
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 absolute -top-1 -right-1 animate-ping"></span>
            )}
          </button>
        </div>

        <button
          onClick={() => handleOpenRequest(null)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-sm shadow-lg shadow-amber-500/20 transition active:scale-95"
        >
          <BookOpen className="w-4 h-4" />
          <span>Request Specific Book</span>
        </button>
      </div>

      {/* TAB 1: AVAILABLE BOOKS CATALOG */}
      {activeTab === 'catalog' && (
        <div className="space-y-6">
          {/* Search and Filters Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 p-4 rounded-2xl">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title (e.g. Algorithms), author, ISBN, or subject..."
                className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-700/80 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Quick Filters */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                <button
                  onClick={() => setAvailabilityFilter('all')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition ${
                    availabilityFilter === 'all'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  All Books
                </button>
                <button
                  onClick={() => setAvailabilityFilter('available-only')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition ${
                    availabilityFilter === 'available-only'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  In Stock Only
                </button>
              </div>
            </div>
          </div>

          {/* Category Chips Scroll */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedCategory === cat
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40 shadow-sm'
                    : 'bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Book Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredBooks.map((book) => {
              const isAvailable = book.availableCopies > 0;
              return (
                <div
                  key={book.id}
                  className="group relative flex flex-col justify-between rounded-2xl bg-slate-900/70 border border-slate-800/80 p-5 hover:border-blue-500/50 hover:shadow-xl hover:shadow-blue-950/20 transition-all duration-300"
                >
                  <div>
                    {/* Book Spine Visual Preview */}
                    <div className={`h-36 rounded-xl bg-gradient-to-br ${book.coverGradient} p-4 flex flex-col justify-between shadow-inner relative overflow-hidden`}>
                      <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 w-28 h-28 rounded-full bg-white/10 blur-xl"></div>
                      <div className="flex items-center justify-between z-10">
                        <span className="text-[10px] font-mono tracking-wider font-bold uppercase text-white/80 bg-black/30 px-2 py-0.5 rounded backdrop-blur-sm">
                          {book.category}
                        </span>
                        <span className="text-[11px] font-bold text-amber-300 bg-black/40 px-2 py-0.5 rounded flex items-center gap-1 backdrop-blur-sm">
                          ★ {book.rating}
                        </span>
                      </div>
                      <div className="z-10">
                        <div className="text-[11px] text-white/70 font-mono">ISBN: {book.isbn.slice(-8)}</div>
                        <div className="text-xs font-medium text-white/90 line-clamp-1">{book.edition}</div>
                      </div>
                    </div>

                    {/* Book Metadata */}
                    <div className="mt-4 space-y-2">
                      <h3 className="text-base font-bold text-white group-hover:text-blue-300 transition-colors line-clamp-2 leading-snug">
                        {book.title}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-1 font-medium">
                        By {book.author}
                      </p>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {book.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1 text-slate-400">
                        <MapPin className="w-3.5 h-3.5 text-amber-400" />
                        {book.location}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded font-semibold text-[11px] ${
                          isAvailable
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                        }`}
                      >
                        {isAvailable ? `${book.availableCopies}/${book.totalCopies} Available` : 'Out of Stock'}
                      </span>
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="mt-5 pt-3 border-t border-slate-800/60">
                    <button
                      onClick={() => handleOpenRequest(book)}
                      disabled={!isAvailable}
                      className={`w-full py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${
                        isAvailable
                          ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-600/30 active:scale-[0.98]'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/60'
                      }`}
                    >
                      <BookmarkPlus className="w-4 h-4" />
                      {isAvailable ? 'Request This Book' : 'Currently Unavailable'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredBooks.length === 0 && (
            <div className="text-center py-16 bg-slate-900/40 rounded-3xl border border-slate-800">
              <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-300">No books found</h3>
              <p className="text-xs text-slate-500 mt-1">
                Try searching for different keywords or clear active filters.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MY LOANS & REQUESTS */}
      {activeTab === 'my-loans' && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <BookmarkPlus className="w-5 h-5 text-blue-400" />
              My Borrowed Books & Requests Tracking
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Track real-time status of your book requests, preparation by librarian, pickup notices, and return deadlines.
            </p>
          </div>

          {myRequests.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/40 rounded-3xl border border-slate-800">
              <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-300">No requests or loans yet</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Explore the catalog and request textbooks for your semester or exam preparation.
              </p>
              <button
                onClick={() => setActiveTab('catalog')}
                className="mt-4 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition"
              >
                Browse Books Catalog
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {myRequests.map((req) => {
                const overdueDays = calculateOverdueDays(req.dueDate, req.returnDate);
                const fine = calculateFine(req.dueDate, req.returnDate);
                const isOverdue = overdueDays > 0 && req.status === 'issued';
                const daysLeft = getDaysRemaining(req.dueDate);

                return (
                  <div
                    key={req.id}
                    className={`rounded-2xl border p-5 transition-all ${
                      isOverdue
                        ? 'bg-rose-950/20 border-rose-500/40 shadow-lg shadow-rose-950/20'
                        : req.status === 'ready'
                        ? 'bg-blue-950/30 border-blue-500/40 shadow-lg shadow-blue-950/20'
                        : 'bg-slate-900/80 border-slate-800'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      {/* Left: Book Details */}
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] text-blue-400 font-semibold bg-blue-950/60 px-2 py-0.5 rounded border border-blue-800/40">
                            {req.id}
                          </span>
                          <StatusBadge status={req.status} isOverdue={isOverdue} />
                        </div>
                        <h3 className="text-base font-bold text-white">
                          {req.bookTitle}
                        </h3>
                        <p className="text-xs text-slate-400">
                          By {req.bookAuthor}
                        </p>
                      </div>

                      {/* Middle: Deadlines & Return status */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 md:border-l md:border-slate-800 md:pl-5 text-xs">
                        <div>
                          <span className="text-slate-400 block text-[11px]">Requested On</span>
                          <span className="font-semibold text-slate-200">{formatDate(req.requestDate)}</span>
                        </div>

                        <div>
                          <span className="text-slate-400 block text-[11px]">Return Deadline</span>
                          <span className={`font-bold ${isOverdue ? 'text-rose-400' : 'text-blue-300'}`}>
                            {formatDate(req.dueDate)}
                          </span>
                        </div>

                        <div>
                          <span className="text-slate-400 block text-[11px]">Fine Status</span>
                          <FineBadge
                            dueDate={req.dueDate}
                            returnDate={req.returnDate}
                            finePaid={req.finePaid}
                            status={req.status}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Step Lifecycle Progress Bar */}
                    <div className="mt-5 pt-4 border-t border-slate-800/80">
                      <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                        {/* Step 1 */}
                        <div className={`p-2 rounded-xl border flex flex-col items-center gap-1 ${
                          req.status === 'pending' || req.status === 'ready' || req.status === 'issued' || req.status === 'returned'
                            ? 'bg-blue-600/10 border-blue-500/30 text-blue-300'
                            : 'bg-slate-900 border-slate-800 text-slate-500'
                        }`}>
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span className="font-semibold">1. Request Sent</span>
                        </div>

                        {/* Step 2 */}
                        <div className={`p-2 rounded-xl border flex flex-col items-center gap-1 ${
                          req.status === 'ready' || req.status === 'issued' || req.status === 'returned'
                            ? 'bg-blue-600/15 border-blue-500/40 text-blue-200'
                            : 'bg-slate-900/50 border-slate-800/80 text-slate-500'
                        }`}>
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span className="font-semibold">2. Ready at Counter</span>
                        </div>

                        {/* Step 3 */}
                        <div className={`p-2 rounded-xl border flex flex-col items-center gap-1 ${
                          req.status === 'issued' || req.status === 'returned'
                            ? 'bg-emerald-600/10 border-emerald-500/30 text-emerald-300'
                            : 'bg-slate-900/50 border-slate-800/80 text-slate-500'
                        }`}>
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span className="font-semibold">3. Collected / Loaned</span>
                        </div>

                        {/* Step 4 */}
                        <div className={`p-2 rounded-xl border flex flex-col items-center gap-1 ${
                          req.status === 'returned'
                            ? 'bg-slate-800 border-slate-700 text-slate-200'
                            : 'bg-slate-900/50 border-slate-800/80 text-slate-500'
                        }`}>
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span className="font-semibold">4. Returned</span>
                        </div>
                      </div>

                      {/* Ready for Pickup callout */}
                      {req.status === 'ready' && (
                        <div className="mt-3 p-3 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-between text-xs text-blue-200">
                          <span className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                            <strong>Librarian Update:</strong> Your book is packaged & waiting for you at PIET Central Library Counter. Please visit to collect it!
                          </span>
                        </div>
                      )}

                      {/* Overdue alert */}
                      {isOverdue && (
                        <div className="mt-3 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-between text-xs text-rose-200">
                          <span className="flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                            <strong>Overdue by {overdueDays} day(s)!</strong> A fine of ${fine} has accumulated ($1/day). Return the book promptly to halt further fines.
                          </span>
                        </div>
                      )}

                      {/* Active Loan Time Left */}
                      {req.status === 'issued' && !isOverdue && (
                        <div className="mt-3 flex items-center justify-between text-xs text-slate-400 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-blue-400" />
                            {daysLeft > 1 ? `${daysLeft} days remaining to return` : daysLeft === 1 ? 'Due tomorrow!' : 'Due today!'}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            Fine rule: $1/day starts after {formatDate(req.dueDate)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Book Request Modal */}
      <RequestModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        selectedBook={selectedBookForRequest}
      />
    </div>
  );
}
