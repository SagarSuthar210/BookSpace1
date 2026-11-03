import React, { useState, useEffect } from 'react';
import { useLibrary } from '../../context/LibraryContext';
import { getDateNDaysAhead, formatDate } from '../../utils/dateUtils';
import confetti from 'canvas-confetti';
import {
  BookOpen,
  Calendar,
  Clock,
  AlertCircle,
  X,
  Send,
  Sparkles,
  MapPin,
  CheckCircle2
} from 'lucide-react';

export default function RequestModal({ isOpen, onClose, selectedBook = null }) {
  const { books, currentStudent, requestBook } = useLibrary();

  const [bookId, setBookId] = useState(selectedBook?.id || '');
  const [durationDays, setDurationDays] = useState(7);
  const [useCustomDate, setUseCustomDate] = useState(false);
  const [customReturnDate, setCustomReturnDate] = useState(getDateNDaysAhead(7));
  const [studentNotes, setStudentNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (selectedBook) {
      setBookId(selectedBook.id);
    } else if (books.length > 0 && !bookId) {
      const firstAvailable = books.find((b) => b.availableCopies > 0);
      if (firstAvailable) setBookId(firstAvailable.id);
    }
  }, [selectedBook, books]);

  useEffect(() => {
    if (!useCustomDate) {
      setCustomReturnDate(getDateNDaysAhead(durationDays));
    }
  }, [durationDays, useCustomDate]);

  if (!isOpen) return null;

  const currentSelectedBook = books.find((b) => b.id === bookId) || selectedBook;
  const isAvailable = currentSelectedBook ? currentSelectedBook.availableCopies > 0 : false;

  const handleDurationClick = (days) => {
    setDurationDays(days);
    setUseCustomDate(false);
    setCustomReturnDate(getDateNDaysAhead(days));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!currentSelectedBook) return;

    if (!isAvailable) {
      alert("This book is currently out of stock!");
      return;
    }

    setIsSubmitting(true);

    const result = requestBook({
      bookId: currentSelectedBook.id,
      durationDays: useCustomDate ? null : durationDays,
      customDueDate: customReturnDate,
      notes: studentNotes,
    });

    setIsSubmitting(false);

    if (result.success) {
      // Trigger confetti celebration
      try {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.6 }
        });
      } catch (err) {
        // confetti fallback
      }
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-blue-900/60 via-slate-900 to-indigo-900/40 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Book Request Form</h3>
              <p className="text-xs text-slate-300">PIET Central Library Dispatch Request</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Book Selection or Details */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Select Book from Catalog
            </label>
            <select
              value={bookId}
              onChange={(e) => setBookId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-blue-500"
            >
              {books.map((b) => (
                <option key={b.id} value={b.id} disabled={b.availableCopies <= 0}>
                  {b.title} — by {b.author} ({b.availableCopies > 0 ? `${b.availableCopies} available` : 'Out of stock'})
                </option>
              ))}
            </select>
          </div>

          {currentSelectedBook && (
            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/90 flex items-start gap-3.5">
              <div className="w-12 h-16 rounded-lg bg-gradient-to-br from-blue-700 to-slate-900 flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-md">
                PIET
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-white truncate">
                  {currentSelectedBook.title}
                </h4>
                <p className="text-xs text-slate-400 mt-0.5 truncate">
                  Author: {currentSelectedBook.author}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <span className="flex items-center gap-1 text-slate-400 bg-slate-800/60 px-2 py-0.5 rounded">
                    <MapPin className="w-3 h-3 text-amber-400" />
                    {currentSelectedBook.location}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded font-medium ${
                      isAvailable
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                    }`}
                  >
                    {isAvailable ? `${currentSelectedBook.availableCopies} Copies Available` : 'All Copies Borrowed'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Loan Duration Selection */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                Select Borrowing Duration
              </label>
              <button
                type="button"
                onClick={() => setUseCustomDate(!useCustomDate)}
                className="text-xs text-blue-400 hover:text-blue-300 underline font-medium"
              >
                {useCustomDate ? 'Pick preset duration' : 'Select custom date'}
              </button>
            </div>

            {!useCustomDate ? (
              <div className="grid grid-cols-4 gap-2">
                {[
                  { days: 3, label: '3 Days' },
                  { days: 7, label: '7 Days', tag: 'Standard' },
                  { days: 14, label: '14 Days' },
                  { days: 21, label: '21 Days' },
                ].map((item) => (
                  <button
                    key={item.days}
                    type="button"
                    onClick={() => handleDurationClick(item.days)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-semibold border flex flex-col items-center justify-center transition ${
                      durationDays === item.days && !useCustomDate
                        ? 'bg-blue-600 border-blue-500 text-white shadow-md shadow-blue-600/30 ring-2 ring-blue-400/50'
                        : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:bg-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.tag && (
                      <span className="text-[10px] opacity-75 font-normal">{item.tag}</span>
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  min={getDateNDaysAhead(1)}
                  max={getDateNDaysAhead(60)}
                  value={customReturnDate}
                  onChange={(e) => setCustomReturnDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            )}
          </div>

          {/* Expected Return Date & Fine Policy Box */}
          <div className="p-3.5 rounded-xl bg-blue-950/30 border border-blue-800/40 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                <Calendar className="w-4 h-4 text-blue-400" />
                Selected Return Deadline:
              </span>
              <span className="font-bold text-blue-300 text-sm">
                {formatDate(customReturnDate)}
              </span>
            </div>
            <div className="pt-2 border-t border-blue-800/30 flex items-start gap-2 text-slate-300">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-amber-300">PIET Fine Policy:</strong> Books must be returned on or before the return date. If overdue, a fine of <span className="text-amber-400 font-bold">$1.00 per passing day</span> will be charged. Fine settlement is handled directly at the PIET Library desk.
              </p>
            </div>
          </div>

          {/* Student Info Confirmation */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
            <div>
              <span className="text-slate-400">Requesting as: </span>
              <span className="font-semibold text-slate-200">{currentStudent.name}</span>
              <span className="text-slate-500 font-mono ml-1.5">({currentStudent.roll})</span>
            </div>
            <span className="text-[11px] text-blue-400 bg-blue-950/60 px-2 py-0.5 rounded border border-blue-900/40">
              {currentStudent.branch}
            </span>
          </div>

          {/* Optional Note */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Additional Note (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Needed for B.Tech project or semester exam prep"
              value={studentNotes}
              onChange={(e) => setStudentNotes(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={!isAvailable || isSubmitting}
              className={`w-full py-3 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-lg ${
                isAvailable && !isSubmitting
                  ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-500/25 active:scale-[0.99]'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
              }`}
            >
              <Send className="w-4 h-4" />
              {isSubmitting ? 'Sending Request...' : 'Send Request to Librarian'}
            </button>
            <p className="text-[11px] text-center text-slate-500 mt-2">
              The librarian will prepare the book and notify you when ready for physical collection at the library.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
