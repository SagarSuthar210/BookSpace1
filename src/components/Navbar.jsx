import React, { useState } from 'react';
import { useLibrary } from '../context/LibraryContext';
import { CURRENT_STUDENT_PROFILES } from '../data/initialData';
import {
  BookOpen,
  User,
  ShieldCheck,
  Bell,
  RotateCcw,
  GraduationCap,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import NotificationCenter from './NotificationCenter';

export default function Navbar() {
  const {
    currentRole,
    switchRole,
    currentStudent,
    setCurrentStudent,
    notifications,
    resetToInitialData,
  } = useLibrary();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isStudentDropdownOpen, setIsStudentDropdownOpen] = useState(false);

  // Unread count for current role
  const unreadCount = notifications.filter((n) => {
    if (n.read) return false;
    if (currentRole === 'librarian') {
      return n.targetRole === 'librarian' || n.targetRole === 'all';
    } else {
      return (n.targetRole === 'student' && (!n.studentRoll || n.studentRoll === currentStudent.roll)) || n.targetRole === 'all';
    }
  }).length;

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo and Brand */}
            <div className="flex items-center gap-3.5">
              <div className="relative group">
                <div className="absolute -inset-1 rounded-xl bg-gradient-to-r from-blue-600 to-amber-500 opacity-40 blur group-hover:opacity-75 transition duration-300"></div>
                <div className="relative p-1 bg-slate-900 border border-slate-700/80 rounded-xl flex items-center justify-center">
                  <img
                    src="/piet-logo.png"
                    alt="PIET Jaipur Logo"
                    className="h-11 w-auto object-contain drop-shadow"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl sm:text-2xl font-black tracking-tight text-white font-['Outfit']">
                    Book<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-amber-400">Space</span>
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold tracking-wide bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    <Sparkles className="w-3 h-3 text-amber-400" /> PIET Jaipur
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-medium hidden md:block">
                  Poornima Institute of Engineering & Technology • Central Library
                </p>
              </div>
            </div>

            {/* Role Switcher Pill */}
            <div className="flex items-center gap-3">
              <div className="bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800/90 flex items-center shadow-inner">
                <button
                  onClick={() => switchRole('student')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                    currentRole === 'student'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>Student Section</span>
                </button>

                <button
                  onClick={() => switchRole('librarian')}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                    currentRole === 'librarian'
                      ? 'bg-gradient-to-r from-amber-600 to-rose-600 text-white shadow-lg shadow-amber-500/25'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Librarian Desk</span>
                </button>
              </div>

              {/* Student Switcher (When in student view) */}
              {currentRole === 'student' && (
                <div className="relative hidden lg:block">
                  <button
                    onClick={() => setIsStudentDropdownOpen(!isStudentDropdownOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900/80 border border-slate-800 hover:border-slate-700 text-slate-200 transition"
                  >
                    <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-[10px]">
                      {currentStudent.name[0]}
                    </div>
                    <div className="text-left">
                      <div className="text-xs font-semibold leading-none">{currentStudent.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{currentStudent.roll}</div>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {isStudentDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-64 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95">
                      <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Switch Student Profile
                      </div>
                      {CURRENT_STUDENT_PROFILES.map((st) => (
                        <button
                          key={st.roll}
                          onClick={() => {
                            setCurrentStudent(st);
                            setIsStudentDropdownOpen(false);
                          }}
                          className={`w-full text-left p-2 rounded-lg text-xs flex items-center justify-between transition ${
                            st.roll === currentStudent.roll
                              ? 'bg-blue-600/20 text-blue-300 font-semibold border border-blue-500/30'
                              : 'text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          <div>
                            <div className="font-medium">{st.name}</div>
                            <div className="text-[10px] text-slate-400">{st.roll} • {st.branch}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* In-App Notifications Button */}
              <button
                onClick={() => setIsNotifOpen(true)}
                className="relative p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition group shadow-sm"
                title="Open In-App Notifications"
              >
                <Bell className="w-5 h-5 text-slate-300 group-hover:text-blue-400 transition" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-extrabold text-white shadow-md animate-pulse">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Demo Reset */}
              <button
                onClick={resetToInitialData}
                className="hidden sm:flex p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition"
                title="Reset to Initial Demo Catalog & Loans"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Notification Drawer Component */}
      <NotificationCenter isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} />
    </>
  );
}
