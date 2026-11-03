import React from 'react';
import { DollarSign, CheckCircle2, AlertTriangle } from 'lucide-react';
import { calculateFine, calculateOverdueDays } from '../../utils/dateUtils';

export default function FineBadge({ dueDate, returnDate = null, finePaid = false, status = 'issued', onTogglePay = null, interactive = false }) {
  const overdueDays = calculateOverdueDays(dueDate, returnDate);
  const fineAmount = calculateFine(dueDate, returnDate);

  if (fineAmount <= 0) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-slate-400 font-medium">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span>
        No Fine ($0)
      </span>
    );
  }

  return (
    <div className="inline-flex items-center gap-2">
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${
          finePaid
            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
            : 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm shadow-rose-950'
        }`}
      >
        {finePaid ? (
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
        ) : (
          <AlertTriangle className="w-3.5 h-3.5 text-rose-400 animate-bounce" />
        )}
        <span>${fineAmount.toFixed(0)}</span>
        <span className="opacity-75 font-normal">({overdueDays}d overdue @ $1/day)</span>
        <span className="text-[10px] uppercase font-bold tracking-wider ml-1 px-1.5 py-0.5 rounded bg-black/30">
          {finePaid ? 'Cleared' : 'Unpaid'}
        </span>
      </span>

      {interactive && onTogglePay && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onTogglePay();
          }}
          title={finePaid ? "Mark fine as unpaid" : "Mark fine as paid/cleared at desk"}
          className={`text-xs px-2 py-1 rounded border transition-all ${
            finePaid
              ? 'bg-slate-800 text-slate-400 border-slate-700 hover:text-rose-400'
              : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow'
          }`}
        >
          {finePaid ? 'Undo' : 'Mark Paid at Desk'}
        </button>
      )}
    </div>
  );
}
