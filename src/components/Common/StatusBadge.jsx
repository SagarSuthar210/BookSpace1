import React from 'react';
import { Clock, CheckCircle2, PackageCheck, AlertCircle, XCircle } from 'lucide-react';

export default function StatusBadge({ status, isOverdue = false }) {
  if (isOverdue && status === 'issued') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30 animate-pulse">
        <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
        Overdue
      </span>
    );
  }

  switch (status) {
    case 'pending':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/15 text-amber-300 border border-amber-500/30">
          <Clock className="w-3.5 h-3.5 text-amber-400" />
          Pending Librarian
        </span>
      );
    case 'ready':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/40">
          <PackageCheck className="w-3.5 h-3.5 text-blue-400" />
          Ready for Pickup
        </span>
      );
    case 'issued':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          Active Loan
        </span>
      );
    case 'returned':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-500/20 text-slate-300 border border-slate-600/40">
          <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
          Returned
        </span>
      );
    case 'rejected':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/15 text-red-400 border border-red-500/30">
          <XCircle className="w-3.5 h-3.5 text-red-400" />
          Declined
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-700/50 text-slate-300">
          {status}
        </span>
      );
  }
}
