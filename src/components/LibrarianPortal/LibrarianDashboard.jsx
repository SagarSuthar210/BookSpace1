import React, { useState } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import {
  ShieldCheck,
  BookOpen,
  Inbox,
  Clock,
  AlertTriangle,
  CheckCircle2,
  PackageCheck,
  Search,
  Plus,
  RefreshCw,
  Trash2,
  MapPin,
  Sparkles,
  DollarSign,
  FileText,
  UserCheck
} from 'lucide-react';
import StatusBadge from '../Common/StatusBadge';
import FineBadge from '../Common/FineBadge';
import AddBookModal from './AddBookModal';
import { formatDate, calculateOverdueDays, calculateFine } from '../../utils/dateUtils';

export default function LibrarianDashboard() {
  const {
    books,
    requests,
    prepareBook,
    issueBook,
    returnBook,
    rejectRequest,
    toggleFinePaid,
    updateBook,
    deleteBook,
  } = useLibrary();

  const [activeTab, setActiveTab] = useState('requests'); // 'requests' | 'loans' | 'inventory' | 'history'
  const [searchCatalog, setSearchCatalog] = useState('');
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [filterOverdueOnly, setFilterOverdueOnly] = useState(false);

  // Derived counts
  const pendingRequests = requests.filter((r) => r.status === 'pending');
  const readyRequests = requests.filter((r) => r.status === 'ready');
  const activeLoans = requests.filter((r) => r.status === 'issued');
  const returnedHistory = requests.filter((r) => r.status === 'returned');

  const overdueLoans = activeLoans.filter((r) => calculateOverdueDays(r.dueDate) > 0);
  const totalFinesAccrued = activeLoans.reduce((sum, r) => sum + calculateFine(r.dueDate), 0);
  const totalInventoryCopies = books.reduce((sum, b) => sum + b.totalCopies, 0);
  const totalAvailableCopies = books.reduce((sum, b) => sum + b.availableCopies, 0);

  // Filter active loans
  const displayedLoans = filterOverdueOnly ? overdueLoans : activeLoans;

  // Filter catalog
  const filteredCatalog = books.filter((b) =>
    b.title.toLowerCase().includes(searchCatalog.toLowerCase()) ||
    b.author.toLowerCase().includes(searchCatalog.toLowerCase()) ||
    b.isbn.includes(searchCatalog) ||
    b.location.toLowerCase().includes(searchCatalog.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Librarian Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-amber-950/20 to-slate-900 border border-slate-800 p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              PIET Library Administration & Dispatch Desk
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight font-['Outfit']">
              Librarian Circulation Management
            </h1>
            <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
              Process student book requests, prepare dispatch items for counter pickup, track active issues, and monitor automated overdue fines ($1/day).
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-lg">
              <div className="text-xs text-slate-400 font-medium">Pending Requests</div>
              <div className="text-2xl font-black text-amber-400 mt-1">
                {pendingRequests.length + readyRequests.length}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                {readyRequests.length} ready for pickup
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-lg">
              <div className="text-xs text-slate-400 font-medium">Active Loans</div>
              <div className="text-2xl font-black text-blue-400 mt-1">{activeLoans.length}</div>
              <div className="text-[11px] text-slate-400 mt-1">
                {totalAvailableCopies}/{totalInventoryCopies} books on shelves
              </div>
            </div>

            <div className={`col-span-2 sm:col-span-1 rounded-2xl p-4 shadow-lg border ${
              overdueLoans.length > 0
                ? 'bg-rose-950/40 border-rose-800/50 text-rose-200'
                : 'bg-slate-900/80 border-slate-800 text-slate-100'
            }`}>
              <div className="text-xs font-medium text-slate-400">Overdue Fines Accrued</div>
              <div className={`text-2xl font-black mt-1 ${overdueLoans.length > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                ${totalFinesAccrued.toFixed(0)}
              </div>
              <div className="text-[11px] mt-1 font-medium">
                {overdueLoans.length} student(s) overdue ($1/day)
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-3">
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setActiveTab('requests')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'requests'
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/25'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>Requests Queue</span>
            {(pendingRequests.length + readyRequests.length) > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-900 text-amber-300 font-extrabold border border-amber-500/40">
                {pendingRequests.length + readyRequests.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('loans')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all relative ${
              activeTab === 'loans'
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/25'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Active Loans & Fines</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
              {activeLoans.length}
            </span>
            {overdueLoans.length > 0 && (
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 absolute -top-1 -right-1 animate-ping"></span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('inventory')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'inventory'
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/25'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Catalog & Inventory</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
              {books.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'history'
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/25'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Return Logs</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
              {returnedHistory.length}
            </span>
          </button>
        </div>

        {activeTab === 'inventory' && (
          <button
            onClick={() => setIsAddBookOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Book</span>
          </button>
        )}
      </div>

      {/* TAB 1: REQUESTS QUEUE */}
      {activeTab === 'requests' && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Inbox className="w-5 h-5 text-amber-400" />
                Student Book Dispatch Queue
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Review student requests, mark books as prepared for physical pickup, or issue directly upon student arrival.
              </p>
            </div>
            <div className="text-xs font-semibold text-slate-400 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
              {pendingRequests.length} Pending • {readyRequests.length} Ready at Counter
            </div>
          </div>

          {pendingRequests.length === 0 && readyRequests.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/40 rounded-3xl border border-slate-800">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-300">All requests cleared!</h3>
              <p className="text-xs text-slate-500 mt-1">
                There are no pending student requests waiting for preparation right now.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {[...readyRequests, ...pendingRequests].map((req) => {
                const book = books.find((b) => b.id === req.bookId);

                return (
                  <div
                    key={req.id}
                    className={`p-5 rounded-2xl border transition-all ${
                      req.status === 'ready'
                        ? 'bg-blue-950/20 border-blue-500/40 shadow-lg shadow-blue-950/20'
                        : 'bg-slate-900/80 border-slate-800'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      {/* Left: Book & Student Info */}
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-amber-400 bg-amber-950/40 px-2.5 py-0.5 rounded border border-amber-800/40 font-bold">
                            {req.id}
                          </span>
                          <StatusBadge status={req.status} />
                          <span className="text-xs text-slate-400">
                            Requested {formatDate(req.requestDate)}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-lg font-bold text-white">{req.bookTitle}</h3>
                          <p className="text-xs text-slate-400">Author: {req.bookAuthor}</p>
                        </div>

                        {/* Student Badge Card */}
                        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                          <span className="flex items-center gap-1.5 text-slate-200 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
                            <UserCheck className="w-4 h-4 text-blue-400" />
                            <strong>{req.studentName}</strong>
                            <span className="font-mono text-slate-400">({req.studentRoll})</span>
                          </span>
                          <span className="text-slate-400 bg-slate-950 px-2.5 py-1.5 rounded-xl border border-slate-800">
                            {req.studentBranch} • {req.studentYear}
                          </span>
                          {book && (
                            <span className="flex items-center gap-1 text-amber-400 bg-amber-950/30 px-2.5 py-1.5 rounded-xl border border-amber-900/30">
                              <MapPin className="w-3.5 h-3.5" />
                              Location: {book.location}
                            </span>
                          )}
                        </div>

                        {req.librarianNotes && (
                          <p className="text-xs text-slate-400 bg-slate-950/50 p-2 rounded-lg border border-slate-800/80">
                            <strong>Librarian Note:</strong> {req.librarianNotes}
                          </p>
                        )}
                      </div>

                      {/* Right: Actions */}
                      <div className="flex flex-col sm:flex-row items-stretch lg:items-center gap-2.5 shrink-0 pt-2 lg:pt-0">
                        {req.status === 'pending' && (
                          <button
                            onClick={() => prepareBook(req.id)}
                            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 transition active:scale-95"
                          >
                            <PackageCheck className="w-4 h-4" />
                            <span>Prepare Book (Keep Ready)</span>
                          </button>
                        )}

                        <button
                          onClick={() => issueBook(req.id)}
                          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition active:scale-95"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Issue Book to Student (Handover)</span>
                        </button>

                        <button
                          onClick={() => {
                            const reason = prompt("Enter reason for rejection:", "Copies damaged / unavailable");
                            if (reason) rejectRequest(req.id, reason);
                          }}
                          className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-300 font-semibold text-xs border border-slate-700 hover:border-rose-800 transition"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ACTIVE LOANS & FINES */}
      {activeTab === 'loans' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 p-4 rounded-2xl">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-400" />
                Active Book Loans & Overdue Fine Tracking
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Track borrowed books in students' possession. Overdue loans auto-calculate fines at <strong>$1/day</strong>.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setFilterOverdueOnly(!filterOverdueOnly)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  filterOverdueOnly
                    ? 'bg-rose-600 border-rose-500 text-white shadow-md'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {filterOverdueOnly ? `Showing Overdue Only (${overdueLoans.length})` : `Show Overdue Only (${overdueLoans.length})`}
              </button>
            </div>
          </div>

          {displayedLoans.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/40 rounded-3xl border border-slate-800">
              <CheckCircle2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-300">
                {filterOverdueOnly ? 'No overdue loans found!' : 'No active loans currently.'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {filterOverdueOnly ? 'All students are currently within their return deadlines.' : 'Books issued to students will be tracked here.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {displayedLoans.map((req) => {
                const overdueDays = calculateOverdueDays(req.dueDate);
                const fine = calculateFine(req.dueDate);
                const isOverdue = overdueDays > 0;

                return (
                  <div
                    key={req.id}
                    className={`p-5 rounded-2xl border transition-all ${
                      isOverdue
                        ? 'bg-rose-950/25 border-rose-500/50 shadow-xl shadow-rose-950/20'
                        : 'bg-slate-900/80 border-slate-800'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                      {/* Details */}
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-blue-400 bg-blue-950/50 px-2 py-0.5 rounded border border-blue-800/40 font-semibold">
                            {req.id}
                          </span>
                          <StatusBadge status={req.status} isOverdue={isOverdue} />
                          {isOverdue && (
                            <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-500 text-white animate-pulse">
                              ${fine} FINE ACCRUED
                            </span>
                          )}
                        </div>

                        <div>
                          <h3 className="text-base font-bold text-white">{req.bookTitle}</h3>
                          <p className="text-xs text-slate-400">By {req.bookAuthor}</p>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                          <div>
                            <span className="text-slate-400 block text-[11px]">Student Borrower</span>
                            <span className="font-bold text-slate-200">{req.studentName}</span>
                            <span className="text-[10px] text-slate-400 font-mono block">{req.studentRoll}</span>
                          </div>

                          <div>
                            <span className="text-slate-400 block text-[11px]">Issue Date</span>
                            <span className="font-semibold text-slate-200">{formatDate(req.issueDate)}</span>
                          </div>

                          <div>
                            <span className="text-slate-400 block text-[11px]">Return Due Date</span>
                            <span className={`font-bold ${isOverdue ? 'text-rose-400' : 'text-blue-300'}`}>
                              {formatDate(req.dueDate)}
                            </span>
                          </div>

                          <div>
                            <span className="text-slate-400 block text-[11px]">Overdue Calculation</span>
                            <FineBadge
                              dueDate={req.dueDate}
                              returnDate={req.returnDate}
                              finePaid={req.finePaid}
                              status={req.status}
                              onTogglePay={() => toggleFinePaid(req.id)}
                              interactive={true}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0">
                        <button
                          onClick={() => {
                            const note = prompt("Optional return condition notes (e.g. Returned in good condition):", "Good condition");
                            returnBook(req.id, note || '');
                          }}
                          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition active:scale-95"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Mark as Returned</span>
                        </button>

                        <button
                          onClick={() => toggleFinePaid(req.id)}
                          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition"
                        >
                          {req.finePaid ? 'Reset Fine to Unpaid' : 'Settle Fine at Desk ($)'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: INVENTORY & CATALOG */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 p-4 rounded-2xl">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchCatalog}
                onChange={(e) => setSearchCatalog(e.target.value)}
                placeholder="Search catalog by title, author, rack, or ISBN..."
                className="w-full pl-11 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>
            <div className="text-xs font-semibold text-slate-300">
              Total Titles: <span className="text-amber-400 font-bold">{books.length}</span> • Physical Copies: <span className="text-blue-400 font-bold">{totalInventoryCopies}</span>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
                  <tr>
                    <th className="p-4">Book Details</th>
                    <th className="p-4">Category / Dept</th>
                    <th className="p-4">Location</th>
                    <th className="p-4">Available Copies</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-300">
                  {filteredCatalog.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-800/40 transition">
                      <td className="p-4">
                        <div className="font-bold text-white text-sm">{b.title}</div>
                        <div className="text-slate-400 text-xs">By {b.author}</div>
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">ISBN: {b.isbn}</div>
                      </td>
                      <td className="p-4">
                        <span className="font-medium text-slate-200">{b.category}</span>
                        <div className="text-[11px] text-slate-400">{b.department}</div>
                      </td>
                      <td className="p-4">
                        <span className="flex items-center gap-1 text-amber-400 font-medium">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          {b.location}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateBook(b.id, { availableCopies: Math.max(0, b.availableCopies - 1) })}
                            className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold flex items-center justify-center"
                            title="Decrease available count"
                          >
                            -
                          </button>
                          <span className={`font-bold px-2 py-0.5 rounded ${
                            b.availableCopies > 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                          }`}>
                            {b.availableCopies} / {b.totalCopies}
                          </span>
                          <button
                            onClick={() => updateBook(b.id, {
                              availableCopies: b.availableCopies + 1,
                              totalCopies: Math.max(b.totalCopies, b.availableCopies + 1)
                            })}
                            className="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold flex items-center justify-center"
                            title="Increase available count"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => {
                            if (confirm(`Delete '${b.title}' from catalog?`)) {
                              deleteBook(b.id);
                            }
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition"
                          title="Delete book"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: RETURN AUDIT LOGS */}
      {activeTab === 'history' && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-amber-400" />
              Completed Return Logs & Archive
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Historical record of all returned books and resolved transactions.
            </p>
          </div>

          {returnedHistory.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/40 rounded-3xl border border-slate-800">
              <FileText className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-300">No return logs yet</h3>
              <p className="text-xs text-slate-500 mt-1">
                When active loans are marked as returned, they will be archived here.
              </p>
            </div>
          ) : (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
                    <tr>
                      <th className="p-4">Loan ID</th>
                      <th className="p-4">Book Title</th>
                      <th className="p-4">Student</th>
                      <th className="p-4">Return Date</th>
                      <th className="p-4">Final Fine</th>
                      <th className="p-4">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-slate-300">
                    {returnedHistory.map((r) => {
                      const fine = calculateFine(r.dueDate, r.returnDate);
                      return (
                        <tr key={r.id} className="hover:bg-slate-800/40 transition">
                          <td className="p-4 font-mono font-bold text-blue-400">{r.id}</td>
                          <td className="p-4 font-semibold text-white">{r.bookTitle}</td>
                          <td className="p-4">
                            <span className="font-medium text-slate-200">{r.studentName}</span>
                            <div className="text-[10px] text-slate-400 font-mono">{r.studentRoll}</div>
                          </td>
                          <td className="p-4 text-slate-300">{formatDate(r.returnDate)}</td>
                          <td className="p-4">
                            <FineBadge
                              dueDate={r.dueDate}
                              returnDate={r.returnDate}
                              finePaid={r.finePaid}
                              status={r.status}
                              onTogglePay={() => toggleFinePaid(r.id)}
                              interactive={true}
                            />
                          </td>
                          <td className="p-4 text-slate-400 text-xs">{r.librarianNotes || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Book Modal */}
      <AddBookModal isOpen={isAddBookOpen} onClose={() => setIsAddBookOpen(false)} />
    </div>
  );
}
