import React from 'react';
import { LibraryProvider, useLibrary } from './context/LibraryContext';
import Navbar from './components/Navbar';
import StudentDashboard from './components/StudentPortal/StudentDashboard';
import LibrarianDashboard from './components/LibrarianPortal/LibrarianDashboard';
import Toast from './components/Common/Toast';
import { BookOpen, MapPin, Phone, Mail, ExternalLink, ShieldAlert } from 'lucide-react';

function AppContent() {
  const { currentRole } = useLibrary();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Navigation Bar with PIET branding & role switcher */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentRole === 'student' ? <StudentDashboard /> : <LibrarianDashboard />}
      </main>

      {/* Refined University Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/90 py-10 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-slate-800/60">
            {/* PIET Library Info */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <img
                  src="/piet-logo.png"
                  alt="PIET Logo"
                  className="h-10 w-auto object-contain"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
                <div>
                  <h4 className="font-bold text-white text-sm">PIET Central Library</h4>
                  <p className="text-[11px] text-slate-400">Poornima Institute of Engineering & Technology</p>
                </div>
              </div>
              <p className="text-slate-400 text-xs leading-relaxed">
                BookSpace is the advanced digital circulation portal for students and faculty of PIET Jaipur. Streamlining textbook requests, preparation queues, and loan tracking.
              </p>
            </div>

            {/* Campus & Contact */}
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-200 text-xs uppercase tracking-wider">Campus Details</h4>
              <p className="flex items-start gap-2 text-slate-400">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>ISI-2, RIICO Institutional Area, Goner Rd, Sitapura, Jaipur, Rajasthan 302022</span>
              </p>
              <p className="flex items-center gap-2 text-slate-400">
                <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                <span>library@piet.poornima.org</span>
              </p>
              <p className="flex items-center gap-2 text-slate-400">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>+91 141-2770790 • Ext: Library Desk (204)</span>
              </p>
            </div>

            {/* Circulation Policy */}
            <div className="space-y-2">
              <h4 className="font-semibold text-slate-200 text-xs uppercase tracking-wider">Circulation Policy</h4>
              <p className="text-slate-400 leading-relaxed text-xs">
                Standard student loan duration is up to 14 days. Borrowers are responsible for returning items in original condition.
              </p>
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px]">
                <strong className="text-amber-200">Overdue Rule:</strong> A penalty of $1.00 is charged per passing day beyond the return date. Payment is settled physically at the library counter.
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
            <div>
              © {new Date().getFullYear()} Poornima Institute of Engineering & Technology (PIET), Jaipur. All rights reserved.
            </div>
            <div className="flex items-center gap-4">
              <span>BookSpace LMS v1.0</span>
              <span>•</span>
              <span className="text-blue-400">PIET Central Knowledge Center</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating In-App Toast */}
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <LibraryProvider>
      <AppContent />
    </LibraryProvider>
  );
}
