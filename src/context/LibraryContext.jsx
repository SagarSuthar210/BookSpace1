import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  INITIAL_BOOKS,
  INITIAL_REQUESTS,
  INITIAL_NOTIFICATIONS,
  CURRENT_STUDENT_PROFILES
} from '../data/initialData';
import { calculateFine, calculateOverdueDays } from '../utils/dateUtils';

const LibraryContext = createContext();

const STORAGE_KEYS = {
  BOOKS: 'bookspace_books_v1',
  REQUESTS: 'bookspace_requests_v1',
  NOTIFICATIONS: 'bookspace_notifs_v1',
  ROLE: 'bookspace_role_v1',
  STUDENT: 'bookspace_student_v1',
};

export function LibraryProvider({ children }) {
  // 1. Roles & Active Profile
  const [currentRole, setCurrentRole] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.ROLE) || 'student';
  });

  const [currentStudent, setCurrentStudent] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.STUDENT);
    return saved ? JSON.parse(saved) : CURRENT_STUDENT_PROFILES[0];
  });

  // 2. Books Catalog
  const [books, setBooks] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BOOKS);
    return saved ? JSON.parse(saved) : INITIAL_BOOKS;
  });

  // 3. Requests & Loans
  const [requests, setRequests] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.REQUESTS);
    return saved ? JSON.parse(saved) : INITIAL_REQUESTS;
  });

  // 4. In-App Notifications
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  // 5. Toast System
  const [toast, setToast] = useState(null);

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ROLE, currentRole);
  }, [currentRole]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.STUDENT, JSON.stringify(currentStudent));
  }, [currentStudent]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BOOKS, JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(requests));
  }, [requests]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }, [notifications]);

  // Toast Helper
  const showToast = (message, type = 'info') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Switch Active User / Role
  const switchRole = (role) => {
    setCurrentRole(role);
    showToast(`Switched view to ${role === 'student' ? 'Student Portal' : 'Librarian Desk'}`, 'info');
  };

  // Add Notification Helper
  const pushNotification = ({ targetRole, studentRoll, title, message, type = 'info', relatedRequestId = null }) => {
    const newNotif = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      targetRole,
      studentRoll: studentRoll || null,
      title,
      message,
      type,
      timestamp: new Date().toISOString(),
      read: false,
      relatedRequestId
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  // Student: Request a Book
  const requestBook = ({ bookId, durationDays = 7, customDueDate = null, notes = '' }) => {
    const book = books.find((b) => b.id === bookId);
    if (!book) {
      showToast('Book not found in PIET catalog', 'danger');
      return { success: false, message: 'Book not found' };
    }

    if (book.availableCopies <= 0) {
      showToast(`'${book.title}' is currently out of stock.`, 'danger');
      return { success: false, message: 'Book out of stock' };
    }

    // Determine due date
    let dueDateIso;
    if (customDueDate) {
      const d = new Date(customDueDate);
      d.setHours(23, 59, 59, 999);
      dueDateIso = d.toISOString();
    } else {
      const d = new Date();
      d.setDate(d.getDate() + parseInt(durationDays, 10));
      d.setHours(23, 59, 59, 999);
      dueDateIso = d.toISOString();
    }

    const requestId = `REQ-PIET-${Math.floor(1000 + Math.random() * 9000)}`;

    const newRequest = {
      id: requestId,
      bookId: book.id,
      bookTitle: book.title,
      bookAuthor: book.author,
      studentName: currentStudent.name,
      studentRoll: currentStudent.roll,
      studentEmail: currentStudent.email,
      studentBranch: currentStudent.branch,
      studentYear: currentStudent.year,
      requestDate: new Date().toISOString(),
      issueDate: null,
      dueDate: dueDateIso,
      returnDate: null,
      status: 'pending', // Pending librarian action
      finePerDay: 1.0,
      finePaid: false,
      librarianNotes: notes || '',
    };

    // Decrement available copies immediately to hold reservation
    setBooks((prev) =>
      prev.map((b) =>
        b.id === bookId ? { ...b, availableCopies: Math.max(0, b.availableCopies - 1) } : b
      )
    );

    // Save request
    setRequests((prev) => [newRequest, ...prev]);

    // Push Notification to Librarian
    pushNotification({
      targetRole: 'librarian',
      studentRoll: currentStudent.roll,
      title: 'New Book Request Received',
      message: `${currentStudent.name} (${currentStudent.roll}) requested '${book.title}' for return by ${new Date(dueDateIso).toLocaleDateString()}.`,
      type: 'info',
      relatedRequestId: requestId,
    });

    // Push Notification to Student
    pushNotification({
      targetRole: 'student',
      studentRoll: currentStudent.roll,
      title: 'Request Sent to Librarian',
      message: `Your request for '${book.title}' has been submitted. The librarian will prepare it for pickup at the PIET counter.`,
      type: 'success',
      relatedRequestId: requestId,
    });

    showToast(`Request sent to librarian for '${book.title}'!`, 'success');
    return { success: true, requestId };
  };

  // Librarian: Mark book as Prepared / Ready for Pickup
  const prepareBook = (requestId, notes = '') => {
    const req = requests.find((r) => r.id === requestId);
    if (!req) return;

    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'ready',
              librarianNotes: notes || r.librarianNotes || 'Prepared and kept at PIET issue counter.',
            }
          : r
      )
    );

    // Notification to Student
    pushNotification({
      targetRole: 'student',
      studentRoll: req.studentRoll,
      title: 'Book Ready for Pickup! 📖',
      message: `Your requested book '${req.bookTitle}' is prepared and placed at the PIET Library counter. Please bring your College ID to collect it.`,
      type: 'success',
      relatedRequestId: requestId,
    });

    showToast(`Marked '${req.bookTitle}' as ready for student pickup`, 'success');
  };

  // Librarian: Mark book as Issued (Student collected it from library)
  const issueBook = (requestId) => {
    const req = requests.find((r) => r.id === requestId);
    if (!req) return;

    const issueIso = new Date().toISOString();

    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'issued',
              issueDate: issueIso,
            }
          : r
      )
    );

    // Notification to Student
    pushNotification({
      targetRole: 'student',
      studentRoll: req.studentRoll,
      title: 'Book Loan Activated',
      message: `'${req.bookTitle}' has been handed over to you. Return deadline is ${new Date(req.dueDate).toLocaleDateString()}. Standard overdue fine is $1 per passing day.`,
      type: 'info',
      relatedRequestId: requestId,
    });

    showToast(`Book '${req.bookTitle}' marked as issued to ${req.studentName}`, 'success');
  };

  // Librarian: Mark book as Returned
  const returnBook = (requestId, notes = '') => {
    const req = requests.find((r) => r.id === requestId);
    if (!req) return;

    const returnIso = new Date().toISOString();
    const overdueFine = calculateFine(req.dueDate, returnIso);

    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'returned',
              returnDate: returnIso,
              librarianNotes: notes ? `${r.librarianNotes ? r.librarianNotes + ' | ' : ''}${notes}` : r.librarianNotes,
            }
          : r
      )
    );

    // Restock book copy
    setBooks((prev) =>
      prev.map((b) =>
        b.id === req.bookId ? { ...b, availableCopies: Math.min(b.totalCopies, b.availableCopies + 1) } : b
      )
    );

    // Notification to Student
    pushNotification({
      targetRole: 'student',
      studentRoll: req.studentRoll,
      title: 'Book Return Acknowledged ✓',
      message: `'${req.bookTitle}' has been returned to PIET Library. ${
        overdueFine > 0
          ? `Accrued overdue fine: $${overdueFine}. Please settle with library staff.`
          : 'Thank you for returning on time!'
      }`,
      type: overdueFine > 0 ? 'warning' : 'success',
      relatedRequestId: requestId,
    });

    showToast(`'${req.bookTitle}' returned successfully. Inventory updated.`, 'success');
  };

  // Librarian: Reject / Cancel request
  const rejectRequest = (requestId, reason = 'Unavailable') => {
    const req = requests.find((r) => r.id === requestId);
    if (!req) return;

    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'rejected',
              librarianNotes: reason,
            }
          : r
      )
    );

    // Restore book count if it was pending/ready
    if (req.status === 'pending' || req.status === 'ready') {
      setBooks((prev) =>
        prev.map((b) =>
          b.id === req.bookId ? { ...b, availableCopies: Math.min(b.totalCopies, b.availableCopies + 1) } : b
        )
      );
    }

    pushNotification({
      targetRole: 'student',
      studentRoll: req.studentRoll,
      title: 'Book Request Update',
      message: `Your request for '${req.bookTitle}' could not be fulfilled: ${reason}`,
      type: 'danger',
      relatedRequestId: requestId,
    });

    showToast(`Request for '${req.bookTitle}' was rejected`, 'info');
  };

  // Toggle Fine Paid Status
  const toggleFinePaid = (requestId) => {
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id === requestId) {
          const updated = !r.finePaid;
          showToast(`Fine status updated to: ${updated ? 'Settled / Paid' : 'Pending'}`, 'info');
          return { ...r, finePaid: updated };
        }
        return r;
      })
    );
  };

  // Librarian: Add New Book
  const addNewBook = (bookData) => {
    const newBook = {
      ...bookData,
      id: `bk-${Date.now().toString().slice(-4)}`,
      totalCopies: parseInt(bookData.totalCopies, 10) || 1,
      availableCopies: parseInt(bookData.availableCopies, 10) || parseInt(bookData.totalCopies, 10) || 1,
      coverGradient: bookData.coverGradient || 'from-blue-600 via-indigo-700 to-slate-900',
      rating: bookData.rating || 4.8,
    };

    setBooks((prev) => [newBook, ...prev]);
    showToast(`New book '${newBook.title}' added to PIET catalog!`, 'success');

    // Notify librarian & students
    pushNotification({
      targetRole: 'student',
      studentRoll: null,
      title: 'New Book Added to PIET Library',
      message: `'${newBook.title}' by ${newBook.author} is now available in the library (${newBook.location}).`,
      type: 'info',
    });
  };

  // Librarian: Update Book
  const updateBook = (bookId, updatedFields) => {
    setBooks((prev) =>
      prev.map((b) => (b.id === bookId ? { ...b, ...updatedFields } : b))
    );
    showToast('Book details updated', 'success');
  };

  // Librarian: Delete Book
  const deleteBook = (bookId) => {
    const b = books.find((x) => x.id === bookId);
    setBooks((prev) => prev.filter((x) => x.id !== bookId));
    showToast(`Removed '${b?.title || 'Book'}' from catalog`, 'info');
  };

  // Notifications
  const markNotificationAsRead = (notifId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsAsRead = (role) => {
    setNotifications((prev) =>
      prev.map((n) => {
        if (role === 'all' || n.targetRole === role || (role === 'student' && n.studentRoll === currentStudent.roll)) {
          return { ...n, read: true };
        }
        return n;
      })
    );
    showToast('All notifications marked as read', 'info');
  };

  const clearNotifications = (role) => {
    setNotifications((prev) =>
      prev.filter((n) => {
        if (role === 'librarian' && n.targetRole === 'librarian') return false;
        if (role === 'student' && (n.targetRole === 'student' && n.studentRoll === currentStudent.roll)) return false;
        return true;
      })
    );
    showToast('Notifications cleared', 'info');
  };

  // Reset to default initial seed data
  const resetToInitialData = () => {
    localStorage.removeItem(STORAGE_KEYS.BOOKS);
    localStorage.removeItem(STORAGE_KEYS.REQUESTS);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    localStorage.removeItem(STORAGE_KEYS.STUDENT);
    localStorage.removeItem(STORAGE_KEYS.ROLE);
    setBooks(INITIAL_BOOKS);
    setRequests(INITIAL_REQUESTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setCurrentStudent(CURRENT_STUDENT_PROFILES[0]);
    setCurrentRole('student');
    showToast('System reset to PIET Library initial demo state', 'info');
  };

  return (
    <LibraryContext.Provider
      value={{
        books,
        requests,
        notifications,
        currentRole,
        currentStudent,
        toast,
        switchRole,
        setCurrentStudent,
        requestBook,
        prepareBook,
        issueBook,
        returnBook,
        rejectRequest,
        toggleFinePaid,
        addNewBook,
        updateBook,
        deleteBook,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        clearNotifications,
        resetToInitialData,
        showToast,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary() {
  const context = useContext(LibraryContext);
  if (!context) {
    throw new Error('useLibrary must be used within a LibraryProvider');
  }
  return context;
}
